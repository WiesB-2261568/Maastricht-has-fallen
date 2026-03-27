import { fail, redirect } from '@sveltejs/kit';
import { eq, asc, desc } from 'drizzle-orm';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { opdracht } from '$lib/server/db/schema';
import { isAdmin } from '$lib/server/admin';

export const load: PageServerLoad = async () => {
  const opdrachten = await db
    .select()
    .from(opdracht)
    .orderBy(asc(opdracht.zone), desc(opdracht.createdAt));

  return { opdrachten };
};

export const actions: Actions = {
  create: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { error: 'Niet ingelogd' });
    if (!isAdmin(locals.user.email)) return fail(403, { error: 'Geen toegang' });

    const formData = await request.formData();
    const title = (formData.get('title') as string | null) ?? '';
    const description = (formData.get('description') as string | null) ?? '';
    const pointsRaw = (formData.get('points') as string | null) ?? '';
    const zoneRaw = (formData.get('zone') as string | null) ?? '';

    const errors: Record<string, string> = {};

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 2 || trimmedTitle.length > 100) {
      errors.title = 'Titel moet tussen 2 en 100 tekens zijn';
    }

    const trimmedDescription = description.trim();
    if (trimmedDescription.length < 10 || trimmedDescription.length > 500) {
      errors.description = 'Beschrijving moet tussen 10 en 500 tekens zijn';
    }

    const points = parseInt(pointsRaw, 10);
    if (isNaN(points) || points < 1 || points > 1000) {
      errors.points = 'Punten moeten tussen 1 en 1000 zijn';
    }

    const zone = parseInt(zoneRaw, 10);
    if (isNaN(zone) || zone < 0 || zone > 6) {
      errors.zone = 'Zone moet tussen 0 en 6 zijn';
    }

    if (Object.keys(errors).length > 0) {
      return fail(400, {
        errors,
        values: { title, description, points: pointsRaw, zone: zoneRaw }
      });
    }

    await db.insert(opdracht).values({
      title: trimmedTitle,
      description: trimmedDescription,
      points,
      zone,
      createdBy: locals.user.id
    });

    redirect(303, '/admin/opdrachten');
  },

  update: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { error: 'Niet ingelogd' });
    if (!isAdmin(locals.user.email)) return fail(403, { error: 'Geen toegang' });

    const formData = await request.formData();
    const idRaw = (formData.get('id') as string | null) ?? '';
    const title = (formData.get('title') as string | null) ?? '';
    const description = (formData.get('description') as string | null) ?? '';
    const pointsRaw = (formData.get('points') as string | null) ?? '';
    const zoneRaw = (formData.get('zone') as string | null) ?? '';

    const id = parseInt(idRaw, 10);
    if (isNaN(id)) return fail(400, { error: 'Ongeldig ID' });

    const errors: Record<string, string> = {};

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 2 || trimmedTitle.length > 100) {
      errors.title = 'Titel moet tussen 2 en 100 tekens zijn';
    }

    const trimmedDescription = description.trim();
    if (trimmedDescription.length < 10 || trimmedDescription.length > 500) {
      errors.description = 'Beschrijving moet tussen 10 en 500 tekens zijn';
    }

    const points = parseInt(pointsRaw, 10);
    if (isNaN(points) || points < 1 || points > 1000) {
      errors.points = 'Punten moeten tussen 1 en 1000 zijn';
    }

    const zone = parseInt(zoneRaw, 10);
    if (isNaN(zone) || zone < 0 || zone > 6) {
      errors.zone = 'Zone moet tussen 0 en 6 zijn';
    }

    if (Object.keys(errors).length > 0) {
      return fail(400, {
        errors,
        values: { id: idRaw, title, description, points: pointsRaw, zone: zoneRaw }
      });
    }

    await db
      .update(opdracht)
      .set({
        title: trimmedTitle,
        description: trimmedDescription,
        points,
        zone
      })
      .where(eq(opdracht.id, id));

    redirect(303, '/admin/opdrachten');
  },

  delete: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { error: 'Niet ingelogd' });
    if (!isAdmin(locals.user.email)) return fail(403, { error: 'Geen toegang' });

    const formData = await request.formData();
    const idRaw = (formData.get('id') as string | null) ?? '';
    const id = parseInt(idRaw, 10);

    if (isNaN(id)) {
      return fail(400, { error: 'Ongeldig ID' });
    }

    await db.delete(opdracht).where(eq(opdracht.id, id));

    redirect(303, '/admin/opdrachten');
  },

  toggle: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { error: 'Niet ingelogd' });
    if (!isAdmin(locals.user.email)) return fail(403, { error: 'Geen toegang' });

    const formData = await request.formData();
    const idRaw = (formData.get('id') as string | null) ?? '';
    const activeRaw = formData.get('active') as string | null;

    const id = parseInt(idRaw, 10);
    if (isNaN(id)) {
      return fail(400, { error: 'Ongeldig ID' });
    }

    const currentActive = activeRaw === 'true';

    await db
      .update(opdracht)
      .set({ active: !currentActive })
      .where(eq(opdracht.id, id));

    return { success: true };
  }
};
