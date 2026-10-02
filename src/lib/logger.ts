/**
 * Structured server-side logger (JSON lines in production, readable in dev).
 *
 * Every field passes through `redact`, so passwords, tokens, cookies, session
 * secrets and connection strings never reach the log even if a caller passes
 * them by mistake. Use `logger.security` for auth/permission events.
 */
type Level = "debug" | "info" | "warn" | "error" | "security";

type Fields = Record<string, unknown>;

const SENSITIVE_KEY = /pass(word)?|token|secret|cookie|authorization|session|mongodb_uri|api[_-]?key|credential/i;
const SENSITIVE_VALUE = /(mongodb(\+srv)?:\/\/[^\s"']+)|(fitid_admin_session=[^;\s"']+)|(Bearer\s+[A-Za-z0-9._\-]+)/g;

export function redact(value: unknown, depth = 0): unknown {
  if (depth > 6) return "[depth]";
  if (typeof value === "string") return value.replace(SENSITIVE_VALUE, "[redacted]").slice(0, 2000);
  if (value instanceof Error) return { name: value.name, message: redact(value.message), stack: process.env.NODE_ENV === "production" ? undefined : value.stack };
  if (Array.isArray(value)) return value.slice(0, 50).map((v) => redact(v, depth + 1));
  if (value && typeof value === "object") {
    const out: Fields = {};
    for (const [key, v] of Object.entries(value as Fields)) {
      out[key] = SENSITIVE_KEY.test(key) ? "[redacted]" : redact(v, depth + 1);
    }
    return out;
  }
  return value;
}

function emit(level: Level, event: string, fields?: Fields) {
  const record = { time: new Date().toISOString(), level, event, ...(fields ? (redact(fields) as Fields) : {}) };
  const line = process.env.NODE_ENV === "production" ? JSON.stringify(record) : `[${level}] ${event} ${fields ? JSON.stringify(redact(fields)) : ""}`;
  if (level === "error" || level === "security") console.error(line);
  else if (level === "warn") console.warn(line);
  else if (level === "debug") {
    if (process.env.NODE_ENV !== "production") console.debug(line);
  } else console.info(line);
}

export const logger = {
  debug: (event: string, fields?: Fields) => emit("debug", event, fields),
  info: (event: string, fields?: Fields) => emit("info", event, fields),
  warn: (event: string, fields?: Fields) => emit("warn", event, fields),
  error: (event: string, fields?: Fields) => emit("error", event, fields),
  /** Auth failures, lockouts, permission denials, CSRF rejections. */
  security: (event: string, fields?: Fields) => emit("security", event, fields),
};
