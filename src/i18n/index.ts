import { el } from './el';

export type MessageKey = keyof typeof el;
export type MessageVars = Record<string, string | number>;

// Returns the Greek message for a key, with {name} placeholders filled from
// vars. A placeholder with no supplied value is left as written, so a missing
// variable shows up visibly instead of silently disappearing.
export function t(key: MessageKey, vars?: MessageVars): string {
  const template: string = el[key];
  if (!vars) return template;
  return template.replace(/\{([A-Za-z_]+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

export { el };
