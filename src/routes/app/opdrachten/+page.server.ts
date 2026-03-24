import { fail } from '@sveltejs/kit';
import { and, asc, eq, ne, sql } from 'drizzle-orm';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { fileTypeFromBuffer } from 'file-type';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { inzending, opdracht, teamMember } from '$lib/server/db/schema';

export const load: PageServerLoad = async ({ parent }) => {
  const { team } = await parent();

  const opdrachten = await db
    .select()
    .from(opdracht)
    .where(eq(opdracht.active, true))
    .orderBy(asc(opdracht.zone), asc(opdracht.createdAt));

  const submissions = team
    ? await db.select().from(inzending).where(eq(inzending.teamId, team.id))
    : [];

  // Calculate team total points from approved submissions
  let teamPoints = 0;
  if (team) {
    const result = await db.execute(sql`
      SELECT COALESCE(SUM(o.points), 0)::int AS total_points
      FROM inzending i
      JOIN opdracht o ON o.id = i.opdracht_id
      WHERE i.team_id = ${team.id} AND i.status = 'approved'
    `);
    teamPoints = (result as unknown as { total_points: number }[])[0]?.total_points ?? 0;
  }

  return { opdrachten, submissions, teamPoints };
};

export const actions: Actions = {
  submit: async ({ locals, request }) => {
    if (!locals.user) return fail(401, { error: 'Niet ingelogd.' });

    const membership = await db.query.teamMember.findFirst({
      where: eq(teamMember.userId, locals.user.id)
    });

    if (!membership) {
      return fail(400, { error: 'Je bent niet in een team.' });
    }

    const formData = await request.formData();
    const opdrachtIdRaw = formData.get('opdrachtId') as string;
    const photo = formData.get('photo') as File | null;
    const latStr = (formData.get('latitude') as string) ?? '';
    const lngStr = (formData.get('longitude') as string) ?? '';
    const note = ((formData.get('note') as string) ?? '').trim();

    const opdrachtId = parseInt(opdrachtIdRaw, 10);
    if (isNaN(opdrachtId)) {
      return fail(400, { opdrachtId: null, error: 'Ongeldige opdracht.' });
    }

    if (!photo || photo.size === 0) {
      return fail(400, { opdrachtId, error: 'Een foto is verplicht.' });
    }

    const maxSize = 10 * 1024 * 1024; // 10 MB
    if (photo.size > maxSize) {
      return fail(400, { opdrachtId, error: 'De foto mag maximaal 10 MB zijn.' });
    }

    // Read the buffer once and inspect the actual magic bytes — not the client-supplied MIME type
    const buffer = Buffer.from(await photo.arrayBuffer());
    const detected = await fileTypeFromBuffer(buffer);

    const allowedMimes: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/heic': 'heic',
      'image/heif': 'heif',
    };

    if (!detected || !(detected.mime in allowedMimes)) {
      return fail(400, { opdrachtId, error: 'Alleen echte afbeeldingen zijn toegestaan (JPG, PNG, WEBP, HEIC).' });
    }

    // Use the extension derived from the detected type — never trust the filename
    const safeExt = allowedMimes[detected.mime];

    // Check for existing non-rejected submission
    const existing = await db.query.inzending.findFirst({
      where: and(
        eq(inzending.opdrachtId, opdrachtId),
        eq(inzending.teamId, membership.teamId),
        ne(inzending.status, 'rejected')
      )
    });

    if (existing) {
      return fail(400, { opdrachtId, error: 'Jullie team heeft deze opdracht al ingediend.' });
    }

    // Save photo to private uploads/ directory (outside static/)
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${safeExt}`;
    const uploadsDir = join(process.cwd(), 'uploads');
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(join(uploadsDir, filename), buffer);

    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);

    await db.insert(inzending).values({
      opdrachtId,
      teamId: membership.teamId,
      submittedBy: locals.user.id,
      photoPath: filename,
      latitude: isNaN(lat) ? null : lat,
      longitude: isNaN(lng) ? null : lng,
      note: note || null
    });

    return { success: true, opdrachtId };
  }
};
