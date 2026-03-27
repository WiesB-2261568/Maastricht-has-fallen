import { fail } from '@sveltejs/kit';
import { desc, eq } from 'drizzle-orm';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { inzending } from '$lib/server/db/schema';
import { isAdmin } from '$lib/server/admin';

export const load: PageServerLoad = async () => {
  const inzendingen = await db.query.inzending.findMany({
    orderBy: [desc(inzending.submittedAt)],
    with: {
      opdracht: true,
      team: true,
      submitter: true,
      photos: true
    }
  });

  return { inzendingen };
};

export const actions: Actions = {
  approve: async ({ locals, request }) => {
    if (!locals.user) return fail(401, { error: 'Niet ingelogd.' });
    if (!isAdmin(locals.user.email)) return fail(403, { error: 'Geen toegang.' });

    const formData = await request.formData();
    const id = parseInt(formData.get('id') as string, 10);

    if (isNaN(id)) return fail(400, { error: 'Ongeldig ID.' });

    await db.update(inzending).set({ status: 'approved' }).where(eq(inzending.id, id));

    return { success: true };
  },

  reject: async ({ locals, request }) => {
    if (!locals.user) return fail(401, { error: 'Niet ingelogd.' });
    if (!isAdmin(locals.user.email)) return fail(403, { error: 'Geen toegang.' });

    const formData = await request.formData();
    const id = parseInt(formData.get('id') as string, 10);

    if (isNaN(id)) return fail(400, { error: 'Ongeldig ID.' });

    await db.update(inzending).set({ status: 'rejected' }).where(eq(inzending.id, id));

    return { success: true };
  }
};
