// Counts attempts per key (here, a client address) in a sliding minute, in this process's memory.
// It guards the password-change page, which checks the current password without a session. The
// sign-in form has its own limit in Better Auth; this one is the same size.

const WINDOW_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

const attempts = new Map<string, number[]>();

// True when this attempt is allowed. Every call counts, allowed or not, so a flood stays refused.
export function takeAttempt(key: string, now: number = Date.now()): boolean {
  const recent = (attempts.get(key) ?? []).filter((at) => now - at < WINDOW_MS);
  const allowed = recent.length < MAX_ATTEMPTS;
  recent.push(now);
  attempts.set(key, recent);
  return allowed;
}
