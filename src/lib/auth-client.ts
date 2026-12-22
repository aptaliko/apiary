'use client';

import { createAuthClient } from 'better-auth/react';

// Browser-side Better Auth client. Calls go to /api/auth/* on this origin.
export const authClient = createAuthClient();
