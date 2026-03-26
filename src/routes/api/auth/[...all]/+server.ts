import { auth } from '$lib/server/auth';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => auth.handler(event.request);
export const POST: RequestHandler = async (event) => auth.handler(event.request);
