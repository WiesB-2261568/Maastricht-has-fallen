import { fail } from '@sveltejs/kit';
import { and, asc, eq, ne, sql } from 'drizzle-orm';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { fileTypeFromBuffer } from 'file-type';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { inzending, inzendingPhoto, opdracht, teamMember } from '$lib/server/db/schema';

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
    const photos = formData.getAll('photo') as File[];
    const video = formData.get('video') as File | null;
    const latStr = (formData.get('latitude') as string) ?? '';
    const lngStr = (formData.get('longitude') as string) ?? '';
    const note = ((formData.get('note') as string) ?? '').trim();

    const opdrachtId = parseInt(opdrachtIdRaw, 10);
    if (isNaN(opdrachtId)) {
      return fail(400, { opdrachtId: null, error: 'Ongeldige opdracht.' });
    }

    if ((!photos || photos.length === 0 || photos[0].size === 0) && (!video || video.size === 0)) {
      return fail(400, { opdrachtId, error: 'Minimaal één foto of video is verplicht.' });
    }

    if (photos.length > 10) {
      return fail(400, { opdrachtId, error: 'Je kunt maximaal 10 foto\'s uploaden.' });
    }

    const maxPhotoSize = 50 * 1024 * 1024; // 50 MB per photo
    const maxVideoSize = 500 * 1024 * 1024; // 500 MB for video
    const allowedImageMimes: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/heic': 'heic',
      'image/heif': 'heif',
    };
    const allowedVideoMimes: Record<string, string> = {
      'video/mp4': 'mp4',
      'video/quicktime': 'mov',
      'video/x-msvideo': 'avi',
      'video/webm': 'webm',
    };

    // Validate and process all photos
    const processedPhotos: { buffer: Buffer; ext: string }[] = [];
    if (photos && photos.length > 0 && photos[0].size > 0) {
      for (const photo of photos) {
        if (photo.size > maxPhotoSize) {
          return fail(400, { opdrachtId, error: 'Elke foto mag maximaal 50 MB zijn.' });
        }

        const buffer = Buffer.from(await photo.arrayBuffer());
        const detected = await fileTypeFromBuffer(buffer);

        if (!detected || !(detected.mime in allowedImageMimes)) {
          return fail(400, { opdrachtId, error: 'Alleen echte afbeeldingen zijn toegestaan (JPG, PNG, WEBP, HEIC).' });
        }

        processedPhotos.push({ buffer, ext: allowedImageMimes[detected.mime] });
      }
    }

    // Validate and process video
    let processedVideo: { buffer: Buffer; ext: string } | null = null;
    if (video && video.size > 0) {
      if (video.size > maxVideoSize) {
        return fail(400, { opdrachtId, error: 'De video mag maximaal 500 MB zijn.' });
      }

      const buffer = Buffer.from(await video.arrayBuffer());
      const detected = await fileTypeFromBuffer(buffer);

      if (!detected || !(detected.mime in allowedVideoMimes)) {
        return fail(400, { opdrachtId, error: 'Alleen echte video\'s zijn toegestaan (MP4, MOV, AVI, WEBM).' });
      }

      processedVideo = { buffer, ext: allowedVideoMimes[detected.mime] };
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

    // Save photos and video to private uploads/ directory (outside static/)
    const uploadsDir = join(process.cwd(), 'uploads');
    await mkdir(uploadsDir, { recursive: true });

    const photoFilenames: string[] = [];
    for (const { buffer, ext } of processedPhotos) {
      const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      await writeFile(join(uploadsDir, filename), buffer);
      photoFilenames.push(filename);
    }

    let videoFilename: string | null = null;
    if (processedVideo) {
      videoFilename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${processedVideo.ext}`;
      await writeFile(join(uploadsDir, videoFilename), processedVideo.buffer);
    }

    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);

    // Insert submission with first photo as primary (for backward compatibility)
    const [newInzending] = await db.insert(inzending).values({
      opdrachtId,
      teamId: membership.teamId,
      submittedBy: locals.user.id,
      photoPath: photoFilenames[0] || null, // First photo as primary or null if only video
      videoPath: videoFilename,
      latitude: isNaN(lat) ? null : lat,
      longitude: isNaN(lng) ? null : lng,
      note: note || null
    }).returning();

    // Insert all photos into inzending_photo table
    if (photoFilenames.length > 0) {
      await db.insert(inzendingPhoto).values(
        photoFilenames.map((filename, index) => ({
          inzendingId: newInzending.id,
          photoPath: filename,
          order: index
        }))
      );
    }

    return { success: true, opdrachtId };
  }
};
