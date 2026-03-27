import { json } from '@sveltejs/kit';
import { sql } from 'drizzle-orm';
import { db } from '$lib/server/db';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
  const teamsResult = await db.execute(sql`SELECT id, name FROM team`);

  const scoresResult = await db.execute(sql`
		SELECT
			t.id AS team_id,
			o.zone,
			COALESCE(SUM(o.points), 0)::int AS total_points,
			COUNT(i.id)::int AS completed_count
		FROM team t
		JOIN inzending i ON i.team_id = t.id AND i.status = 'approved'
		JOIN opdracht o ON o.id = i.opdracht_id
		GROUP BY t.id, o.zone
	`);

  const rankingsByZone: Record<number, any[]> = {};

  for (let z = 1; z <= 6; z++) {
    const zoneRankings = teamsResult.map((t: any) => {
      const zoneScore = scoresResult.find((s: any) => s.team_id === t.id && s.zone === z);
      const globalScore = scoresResult.find((s: any) => s.team_id === t.id && s.zone === 0);

      const zonePoints = zoneScore ? Number(zoneScore.total_points) : 0;
      const globalPoints = globalScore ? Number(globalScore.total_points) : 0;

      const zoneCount = zoneScore ? Number(zoneScore.completed_count) : 0;
      const globalCount = globalScore ? Number(globalScore.completed_count) : 0;

      return {
        team_id: t.id as number,
        team_name: t.name as string,
        total_points: zonePoints + globalPoints,
        completed_count: zoneCount + globalCount
      };
    });

    zoneRankings.sort((a, b) => {
      if (b.total_points !== a.total_points) return b.total_points - a.total_points;
      if (b.completed_count !== a.completed_count) return b.completed_count - a.completed_count;
      return a.team_name.localeCompare(b.team_name);
    });

    rankingsByZone[z] = zoneRankings;
  }

  return json({
    rankingsByZone,
    updatedAt: new Date().toISOString()
  });
};
