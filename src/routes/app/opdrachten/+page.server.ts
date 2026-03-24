import { asc, eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { opdracht } from '$lib/server/db/schema';

export const load: PageServerLoad = async () => {
  const opdrachten = await db
    .select()
    .from(opdracht)
    .where(eq(opdracht.active, true))
    .orderBy(asc(opdracht.zone), asc(opdracht.createdAt));

  return { opdrachten };
};
