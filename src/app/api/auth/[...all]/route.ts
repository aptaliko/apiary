import { toNextJsHandler } from 'better-auth/next-js';
import { auth } from '@/lib/auth';

// Sign-in and sign-out are the only auth routes that the app uses. Sign-up is disabled in auth.ts.
export const { GET, POST } = toNextJsHandler(auth);
