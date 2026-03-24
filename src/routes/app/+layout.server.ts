import { redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { LayoutServerLoad } from './$types';
import { db } from '$lib/server/db';
import { teamMember } from '$lib/server/db/schema';
import { isAdmin } from '$lib/server/admin';

export const load: LayoutServerLoad = async ({ locals, url }) => {
  if (!locals.user) {
    redirect(302, '/auth/login');
  }

  const membership = await db.query.teamMember.findFirst({
    where: eq(teamMember.userId, locals.user.id),
    with: { team: true }
  });

  const isOnboarding = url.pathname === '/app/onboarding';

  if (!membership && !isOnboarding) {
    redirect(302, '/app/onboarding');
  }

  if (membership && isOnboarding) {
    redirect(302, '/app/opdrachten');
  }

  return {
    user: locals.user,
    team: membership?.team ?? null,
    role: membership?.role ?? null,
    isAdmin: isAdmin(locals.user.email)
  };
};
