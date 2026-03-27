import { error } from '@sveltejs/kit';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { RequestHandler } from './$types';

const MIME_MAP: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  avi: 'video/x-msvideo',
  webm: 'video/webm'
};

export const GET: RequestHandler = async ({ params, locals }) => {
  if (!locals.user) {
    error(401, 'Niet ingelogd');
  }

  const { filename } = params;

  // Prevent path traversal attacks
  if (!filename || filename.includes('/') || filename.includes('\\') || filename.includes('..')) {
    error(400, 'Ongeldig bestand');
  }

  // Only allow filenames that match our generated pattern (alphanumeric, dash, dot)
  if (!/^[\w.-]+$/.test(filename)) {
    error(400, 'Ongeldig bestand');
  }

  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  const contentType = MIME_MAP[ext];

  if (!contentType) {
    error(400, 'Bestandstype niet toegestaan');
  }

  const filePath = join(process.cwd(), 'uploads', filename);

  try {
    const data = await readFile(filePath);

    return new Response(data, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'private, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
        'Content-Disposition': 'inline'
      }
    });
  } catch {
    error(404, 'Bestand niet gevonden');
  }
};
