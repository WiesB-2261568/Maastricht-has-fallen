import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { Actions } from './$types';
import { db } from '$lib/server/db';
import { team, teamMember } from '$lib/server/db/schema';

function generateJoinCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export const actions: Actions = {
  create: async ({ locals, request }) => {
    const data = await request.formData();
    const name = (data.get('name') as string)?.trim();

    if (!name || name.length < 2) {
      return fail(400, { action: 'create', error: 'Teamnaam moet minimaal 2 tekens zijn.' });
    }
    if (name.length > 32) {
      return fail(400, { action: 'create', error: 'Teamnaam mag maximaal 32 tekens zijn.' });
    }

    // Generate a unique code (retry on collision)
    let code = generateJoinCode();
    let attempts = 0;
    while (attempts < 5) {
      const existing = await db.query.team.findFirst({ where: eq(team.code, code) });
      if (!existing) break;
      code = generateJoinCode();
      attempts++;
    }

    const result = await db
      .insert(team)
      .values({ name, code, createdBy: locals.user!.id });

    const insertId = result[0].insertId;
    const [newTeam] = await db
      .select()
      .from(team)
      .where(eq(team.id, insertId));

    await db.insert(teamMember).values({
      teamId: newTeam.id,
      userId: locals.user!.id,
      role: 'leader'
    });

    redirect(302, '/app/opdrachten');
  },

  join: async ({ locals, request }) => {
    const data = await request.formData();
    const code = (data.get('code') as string)?.trim().toUpperCase();

    if (!code || code.length === 0) {
      return fail(400, { action: 'join', error: 'Voer een teamcode in.' });
    }

    const existingTeam = await db.query.team.findFirst({
      where: eq(team.code, code)
    });

    if (!existingTeam) {
      return fail(404, { action: 'join', error: 'Geen team gevonden met deze code. Controleer de code en probeer opnieuw.' });
    }

    // Check if already a member
    const alreadyMember = await db.query.teamMember.findFirst({
      where: eq(teamMember.userId, locals.user!.id)
    });

    if (alreadyMember) {
      redirect(302, '/app/opdrachten');
    }

    await db.insert(teamMember).values({
      teamId: existingTeam.id,
      userId: locals.user!.id,
      role: 'member'
    });

    redirect(302, '/app/opdrachten');
  }
};
