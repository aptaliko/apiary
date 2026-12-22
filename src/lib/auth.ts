import { hash, verify } from '@node-rs/argon2';
import { betterAuth } from 'better-auth';
import { createAuthMiddleware, isAPIError } from 'better-auth/api';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { randomUUID } from 'node:crypto';
import { db } from '@/db/client';
import * as schema from '@/db/schema';
import { trustedProxies } from '@/lib/client-ip';
import { logger } from '@/lib/logger';

const DAY = 60 * 60 * 24;

// Better Auth for sessions only. There is one account, the owner, created by the seed
// command: sign-up is off, and there is no mail, password reset or two-factor sign-in.
export const auth = betterAuth({
  appName: 'Μελίσσια',
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: schema.users,
      session: schema.sessions,
      account: schema.accounts,
      verification: schema.verifications,
    },
  }),

  advanced: {
    // Every id is a UUID, so references to users(id) are uniform.
    database: { generateId: () => randomUUID() },
    // Behind the reverse proxy the client address arrives in x-forwarded-for. The proxies in
    // TRUSTED_PROXIES are skipped from the right, so a client cannot choose the address its
    // sign-in attempts are counted against (src/lib/client-ip.ts).
    ipAddress: { ipAddressHeaders: ['x-forwarded-for'], trustedProxies: trustedProxies() },
  },

  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    // argon2id, the library's default algorithm.
    password: {
      hash: (password) => hash(password),
      verify: ({ hash: stored, password }) => verify(stored, password),
    },
  },

  session: {
    // Thirty days, refreshed once a day of use.
    expiresIn: 30 * DAY,
    updateAge: DAY,
  },

  // Verification identifiers are stored only as a hash (Better Auth's hashed mode).
  verification: { storeIdentifier: 'hashed' },

  rateLimit: {
    enabled: true,
    storage: 'memory',
    window: 60,
    max: 100,
    customRules: {
      // Sign-in: five attempts per minute from one address.
      '/sign-in/email': { window: 60, max: 5 },
    },
  },

  // Sign-in outcomes, by reason code only. The address and the password are never written.
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== '/sign-in/email') return;
      const returned = ctx.context.returned;
      if (isAPIError(returned)) {
        logger.warn('sign-in refused', {
          'auth.reason': returned.body?.code ?? 'UNKNOWN',
          'http.response.status_code': returned.statusCode,
        });
      }
    }),
  },
});

export type Auth = typeof auth;
