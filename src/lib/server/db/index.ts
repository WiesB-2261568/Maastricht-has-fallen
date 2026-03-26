import { drizzle } from 'drizzle-orm/mysql2';
import type { MySql2Database } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema';
import { env } from '$env/dynamic/private';

let drizzleInstance: MySql2Database<typeof schema> | undefined;

function getDb(): MySql2Database<typeof schema> {
	const url = env.DATABASE_URL;
	if (!url) throw new Error('DATABASE_URL is not set');

	if (!drizzleInstance) {
		drizzleInstance = drizzle(mysql.createPool(url), { schema, mode: 'default' });
	}

	return drizzleInstance;
}

export const db = new Proxy({} as MySql2Database<typeof schema>, {
	get(_, prop) {
		return Reflect.get(getDb(), prop) as unknown;
	}
});
