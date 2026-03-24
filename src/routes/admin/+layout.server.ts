import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { isAdmin } from '$lib/server/admin';

export const load: LayoutServerLoad = ({ locals }) => {
  if (!locals.user) {
    redirect(302, '/auth/login');
  }

  if (!isAdmin(locals.user.email)) {
    redirect(302, '/');
  }

  return {
    user: locals.user
  };
};
