import { json } from '@sveltejs/kit';
import { sql } from 'drizzle-orm';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';

export const GET: RequestHandler = async ({ locals }) => {
  if (!locals.user) {
    return json({ error: 'Niet ingelogd' }, { status: 401 });
  }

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

  return json({
    rankings: rankings as unknown as Record<string, unknown>[],
    updatedAt: new Date().toISOString()
  });
};
