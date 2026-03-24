import { auth } from '$lib/server/auth';
import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
  try {
    return await auth.handler(event.request);
  } catch {
    redirect(302, '/auth/login?error=forbidden');
  }
};

export const POST: RequestHandler = async (event) => {
  try {
    return await auth.handler(event.request);
  } catch {
    redirect(302, '/auth/login?error=forbidden');
  }
};
