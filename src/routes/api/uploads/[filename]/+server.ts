import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getUpload } from '$lib/server/storage';

const MIME_MAP: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif'
};

export const GET: RequestHandler = async ({ params, locals, platform }) => {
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

  const file = await getUpload(platform, filename);

  if (!file) {
    error(404, 'Bestand niet gevonden');
  }

  return new Response(file.body, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': 'inline'
    }
  });
};
