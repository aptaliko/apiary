// The app's one log format: one JSON object per line, field names from the Elastic Common
// Schema (ECS). Written with the console: info and debug to stdout, warn and error to stderr.
//
// Rules that the function signatures enforce or that callers must keep (see
// docs/codebase/CONVENTIONS.md, "Logging"):
// - The message is fixed text. Variables go in fields, never in the message.
// - Fields are primitives. An object is dropped, so a whole DTO or payload cannot be logged.
// - A field whose name names a credential or a personal identifier is dropped. This is a safety
//   net. Callers must not pass such values in the first place.
// - Levels: error for a failure someone must act on; warn for a handled anomaly or a refused
//   request; info for a business event or a boundary line; debug for diagnostics (off unless asked).
// - LOG_LEVEL sets the lowest level written: debug, info, warn, error or silent. The default is
//   info, and silent under the test runner, so tests stay quiet unless they ask for output.

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
export type LogField = string | number | boolean | null;
export type LogFields = Record<string, LogField | undefined>;

const RANK: Record<LogLevel | 'silent', number> = { debug: 10, info: 20, warn: 30, error: 40, silent: 50 };
const SERVICE_NAME = 'apiary';

// Lower-case fragments. A field whose name contains one of them is never written.
const DENIED_FRAGMENTS = [
  'pass',
  'token',
  'otp',
  'secret',
  'cookie',
  'authorization',
  'pin',
  'cvv',
  'cvc',
  'pan',
  'iban',
  'email',
  'phone',
  'msisdn',
];

function env(): Record<string, string | undefined> {
  // Read at call time, so a test can change LOG_LEVEL. The browser has no process object.
  return typeof process === 'undefined' ? {} : process.env;
}

// The lowest level written. An unknown LOG_LEVEL is ignored.
export function thresholdFromEnv(): LogLevel | 'silent' {
  const raw = env().LOG_LEVEL?.trim().toLowerCase();
  if (raw === 'debug' || raw === 'info' || raw === 'warn' || raw === 'error' || raw === 'silent') return raw;
  return env().NODE_ENV === 'test' ? 'silent' : 'info';
}

// Keeps only the fields that may be written: primitives under names that are not denied.
export function safeFields(fields: LogFields = {}): Record<string, LogField> {
  const kept: Record<string, LogField> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue;
    if (DENIED_FRAGMENTS.some((fragment) => key.toLowerCase().includes(fragment))) continue;
    if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      kept[key] = value;
    }
  }
  return kept;
}

// One line of output. The base fields are written last, so a field cannot replace them.
export function formatLine(level: LogLevel, message: string, fields: LogFields = {}, now = new Date()): string {
  return JSON.stringify({
    ...safeFields(fields),
    '@timestamp': now.toISOString(),
    'log.level': level.toUpperCase(),
    'service.name': SERVICE_NAME,
    message,
  });
}

function write(level: LogLevel, message: string, fields?: LogFields): void {
  if (RANK[level] < RANK[thresholdFromEnv()]) return;
  const line = formatLine(level, message, fields);
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

export const logger = {
  debug: (message: string, fields?: LogFields) => write('debug', message, fields),
  info: (message: string, fields?: LogFields) => write('info', message, fields),
  warn: (message: string, fields?: LogFields) => write('warn', message, fields),
  error: (message: string, fields?: LogFields) => write('error', message, fields),
};

// Describes an error without its message. A message can carry an address or another personal
// value (a database error names the value that broke a unique key), so it is never logged. The
// type, the code and the first stack frames are enough to find the place.
export function errorFields(err: unknown): LogFields {
  const type = err instanceof Error ? err.name : 'UnknownError';
  const code = (err as { code?: unknown } | null)?.code;
  const frames =
    err instanceof Error && err.stack
      ? err.stack
          .split('\n')
          .slice(1)
          .map((line) => line.trim())
          .filter((line) => line.startsWith('at '))
          .slice(0, 5)
          .join(' | ')
      : undefined;
  return {
    'error.type': type,
    'error.code': typeof code === 'string' ? code : undefined,
    'error.frames': frames,
  };
}
