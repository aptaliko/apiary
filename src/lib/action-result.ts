// What every server action returns. On success, `data` is the result. On failure, `message` is
// the Greek text to show, and `field` names the form field to fix, when there is one.
export type ActionResult<T> = { ok: true; data: T } | { ok: false; message: string; field?: string };

export function succeed<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail(message: string, field?: string): ActionResult<never> {
  return field === undefined ? { ok: false, message } : { ok: false, message, field };
}
