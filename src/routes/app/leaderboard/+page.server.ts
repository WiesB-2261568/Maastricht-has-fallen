import { sql } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';

export const load: PageServerLoad = async () => {
  // Haal alle teams op
  const teamsResult = await db.execute(sql`SELECT id, name FROM team`);

  // Haal de gescoorde punten op per team, gegroepeerd per zone (inclusief zone 0)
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

  const rankingsByZone: Record<number, {
    team_id: number;
    team_name: string;
    total_points: number;
    completed_count: number;
  }[]> = {};

  // Genereer het klassement voor zones 1 t/m 6
  for (let z = 1; z <= 6; z++) {
    const zoneRankings = teamsResult.map((t: any) => {
      // Zoek punten voor de huidige zone
      const zoneScore = scoresResult.find((s: any) => s.team_id === t.id && s.zone === z);
      // Zoek punten voor zone 0 (die tellen we overal bij op)
      const globalScore = scoresResult.find((s: any) => s.team_id === t.id && s.zone === 0);

      const zonePoints = zoneScore ? Number(zoneScore.total_points) : 0;
      const globalPoints = globalScore ? Number(globalScore.total_points) : 0;

      const zoneCount = zoneScore ? Number(zoneScore.completed_count) : 0;
      const globalCount = globalScore ? Number(globalScore.completed_count) : 0;

      return {
        team_id: t.id as number,
        team_name: t.name as string,
        // Tel zone-specifieke en algemene punten/opdrachten bij elkaar op
        total_points: zonePoints + globalPoints,
        completed_count: zoneCount + globalCount
      };
    });

    // Sorteer: meeste punten eerst, dan op aantal voltooide opdrachten, dan alfabetisch
    zoneRankings.sort((a, b) => {
      if (b.total_points !== a.total_points) return b.total_points - a.total_points;
      if (b.completed_count !== a.completed_count) return b.completed_count - a.completed_count;
      return a.team_name.localeCompare(b.team_name);
    });

    rankingsByZone[z] = zoneRankings;
  }

  return {
    rankingsByZone
  };
};
