import { fail } from '@sveltejs/kit';
import { and, asc, eq, ne, sql } from 'drizzle-orm';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { fileTypeFromBuffer } from 'file-type';
import sharp from 'sharp';
import ffmpeg from 'fluent-ffmpeg';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { inzending, inzendingPhoto, opdracht, teamMember } from '$lib/server/db/schema';

// Helper om video compressie naar een Promise om te zetten
function compressVideo(inputPath: string, outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .size('1080x?') // Resize naar 720p breedte, behoud aspect ratio
      .videoCodec('libx264')
      .addOptions(['-crf 23', '-preset faster']) // Goede balans tussen kwaliteit en bestandsgrootte
      .on('end', () => resolve())
      .on('error', (err) => reject(err))
      .save(outputPath);
  });
}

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

    // Check bestaande inzending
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

    const uploadsDir = join(process.cwd(), 'uploads');
    await mkdir(uploadsDir, { recursive: true });

    const photoFilenames: string[] = [];

    // --- FOTO COMPRESSIE MET SHARP ---
    if (photos && photos.length > 0 && photos[0].size > 0) {
      for (const photo of photos) {
        const buffer = Buffer.from(await photo.arrayBuffer());
        const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.webp`;

        // Comprimeer naar WebP, max 1600px breedte/hoogte
        const compressedBuffer = await sharp(buffer)
          .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 80 })
          .toBuffer();

        await writeFile(join(uploadsDir, filename), compressedBuffer);
        photoFilenames.push(filename);
      }
    }

    // --- VIDEO COMPRESSIE MET FFMPEG ---
    let videoFilename: string | null = null;
    if (video && video.size > 0) {
      const tempFilename = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const tempPath = join(uploadsDir, tempFilename);
      videoFilename = `${Date.now()}-${Math.random().toString(36).slice(2)}.mp4`;
      const finalPath = join(uploadsDir, videoFilename);

      try {
        const videoBuffer = Buffer.from(await video.arrayBuffer());
        await writeFile(tempPath, videoBuffer);
        await compressVideo(tempPath, finalPath);
        await unlink(tempPath); // Verwijder originele zware upload
      } catch (err) {
        console.error("Video compression error:", err);
        return fail(500, { opdrachtId, error: 'Video verwerking mislukt.' });
      }
    }

    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);

    const [newInzending] = await db.insert(inzending).values({
      opdrachtId,
      teamId: membership.teamId,
      submittedBy: locals.user.id,
      photoPath: photoFilenames[0] || null,
      videoPath: videoFilename,
      latitude: isNaN(lat) ? null : lat,
      longitude: isNaN(lng) ? null : lng,
      note: note || null
    }).returning();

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
