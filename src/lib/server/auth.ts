import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { env } from '$env/dynamic/private';
import { getRequestEvent } from '$app/server';
import { db } from '$lib/server/db';
import { APIError } from 'better-auth/api';

export const auth = betterAuth({
  baseURL: env.ORIGIN,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: 'mysql' }),
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID as string,
      clientSecret: env.GOOGLE_CLIENT_SECRET as string
    }
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (env.RESTRICT_EMAIL_DOMAIN !== 'false' && !user.email.endsWith('@scoutinglommel.be')) {
            throw new APIError('FORBIDDEN', {
              message: 'Alleen @scoutinglommel.be accounts hebben toegang tot dit platform.'
            });
          }
          return { data: user };
        }
      }
    }
  },
  plugins: [sveltekitCookies(getRequestEvent)] // make sure this is the last plugin in the array
});
