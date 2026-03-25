import { sql, eq, and, desc, asc } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { team, inzending, opdracht } from '$lib/server/db/schema';

export const load: PageServerLoad = async () => {
  // 1. Sla de berekeningen op in variabelen
  const calcTotalPoints = sql<number>`COALESCE(SUM(${opdracht.points}), 0)`.mapWith(Number);
  const calcCompletedCount = sql<number>`COUNT(${inzending.id})`.mapWith(Number);

  const rankings = await db
    .select({
      team_id: team.id,
      team_name: team.name,
      total_points: calcTotalPoints, // Gebruik variabele in select
      completed_count: calcCompletedCount // Gebruik variabele in select
    })
    .from(team)
    .leftJoin(
      inzending,
      and(
        eq(inzending.teamId, team.id),
        eq(inzending.status, 'approved')
      )
    )
    .leftJoin(opdracht, eq(opdracht.id, inzending.opdrachtId))
    .groupBy(team.id, team.name)
    .orderBy(
      desc(calcTotalPoints), // 2. Sorteer direct op de berekening zelf
      desc(calcCompletedCount),
      asc(team.name)
    );

  return {
    rankings
  };
};
