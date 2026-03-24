import { fail, redirect } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db';
import { team, teamMember } from '$lib/server/db/schema';

export const load: PageServerLoad = async ({ parent }) => {
  const { team } = await parent();

  if (!team) {
    redirect(302, '/app/onboarding');
  }

  const members = await db.query.teamMember.findMany({
    where: eq(teamMember.teamId, team.id),
    with: { user: true }
  });

  return { members };
};

export const actions: Actions = {
  leave: async ({ locals }) => {
    if (!locals.user) {
      return fail(401, { action: 'leave', error: 'Je bent niet ingelogd.' });
    }

    const membership = await db.query.teamMember.findFirst({
      where: eq(teamMember.userId, locals.user.id)
    });

    if (!membership) {
      return fail(400, { action: 'leave', error: 'Je bent niet in een team.' });
    }

    if (membership.role === 'leader') {
      return fail(400, {
        action: 'leave',
        error: 'Als leider kan je het team niet verlaten. Verwijder het team of draag het leiderschap over.'
      });
    }

    await db
      .delete(teamMember)
      .where(
        and(eq(teamMember.teamId, membership.teamId), eq(teamMember.userId, locals.user.id))
      );

    redirect(302, '/app/onboarding');
  },

  removeMember: async ({ locals, request }) => {
    if (!locals.user) {
      return fail(401, { action: 'removeMember', error: 'Je bent niet ingelogd.' });
    }

    const data = await request.formData();
    const userId = data.get('userId') as string;

    if (!userId) {
      return fail(400, { action: 'removeMember', error: 'Geen gebruiker opgegeven.' });
    }

    const leaderMembership = await db.query.teamMember.findFirst({
      where: eq(teamMember.userId, locals.user.id)
    });

    if (!leaderMembership || leaderMembership.role !== 'leader') {
      return fail(403, { action: 'removeMember', error: 'Alleen de leider kan leden verwijderen.' });
    }

    if (userId === locals.user.id) {
      return fail(400, { action: 'removeMember', error: 'Je kan jezelf niet verwijderen.' });
    }

    await db
      .delete(teamMember)
      .where(
        and(eq(teamMember.teamId, leaderMembership.teamId), eq(teamMember.userId, userId))
      );

    return { success: true };
  },

  deleteTeam: async ({ locals }) => {
    if (!locals.user) {
      return fail(401, { action: 'deleteTeam', error: 'Je bent niet ingelogd.' });
    }

    const leaderMembership = await db.query.teamMember.findFirst({
      where: eq(teamMember.userId, locals.user.id)
    });

    if (!leaderMembership || leaderMembership.role !== 'leader') {
      return fail(403, {
        action: 'deleteTeam',
        error: 'Alleen de leider kan het team verwijderen.'
      });
    }

    // Cascades to team_member via ON DELETE CASCADE
    await db.delete(team).where(eq(team.id, leaderMembership.teamId));

    redirect(302, '/app/onboarding');
  }
};
