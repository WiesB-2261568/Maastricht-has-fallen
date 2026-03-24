import { sql } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';

export const load: PageServerLoad = async () => {
  const rankings = await db.execute(sql`
    SELECT
      t.id AS team_id,
      t.name AS team_name,
      COALESCE(SUM(o.points), 0)::int AS total_points,
      COUNT(i.id)::int AS completed_count
    FROM team t
    LEFT JOIN inzending i ON i.team_id = t.id AND i.status = 'approved'
    LEFT JOIN opdracht o ON o.id = i.opdracht_id
    GROUP BY t.id, t.name
    ORDER BY total_points DESC, completed_count DESC, t.name ASC
  `);

  return {
    rankings: rankings as unknown as {
      team_id: number;
      team_name: string;
      total_points: number;
      completed_count: number;
    }[]
  };
};
