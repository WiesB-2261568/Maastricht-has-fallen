import { fail } from '@sveltejs/kit';
import { and, asc, eq, ne } from 'drizzle-orm';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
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

  return { opdrachten, submissions };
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

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
    if (!allowedTypes.includes(photo.type.toLowerCase())) {
      return fail(400, { opdrachtId, error: 'Alleen afbeeldingen zijn toegestaan (JPG, PNG, WEBP, HEIC).' });
    }

    const maxSize = 10 * 1024 * 1024; // 10 MB
    if (photo.size > maxSize) {
      return fail(400, { opdrachtId, error: 'De foto mag maximaal 10 MB zijn.' });
    }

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

    // Save photo
    const ext = photo.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const uploadsDir = join(process.cwd(), 'static', 'uploads');
    await mkdir(uploadsDir, { recursive: true });
    const buffer = await photo.arrayBuffer();
    await writeFile(join(uploadsDir, filename), Buffer.from(buffer));

    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);

    await db.insert(inzending).values({
      opdrachtId,
      teamId: membership.teamId,
      submittedBy: locals.user.id,
      photoPath: `/uploads/${filename}`,
      latitude: isNaN(lat) ? null : lat,
      longitude: isNaN(lng) ? null : lng,
      note: note || null
    });

    return { success: true, opdrachtId };
  }
};
