import { auth } from '$lib/server/auth';
import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
  const session = await auth.api.getSession({
    headers: event.request.headers
  });

  if (session) {
    event.locals.user = session.user;
    event.locals.session = session.session;
  }

  const response = await resolve(event);
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  return response;
};
