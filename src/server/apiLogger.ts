/**
 * Logs each backend call made by `http.ts` (method, path, status, duration, request and response
 * bodies) to the server's terminal, or to the host's logs (Render) in production. Off unless
 * `DEBUG_API=true` is set in the environment, e.g. in `.env.local`.
 *
 * Values that must not end up in logs are replaced with `[redacted]`: passwords, OTP codes,
 * tokens, cookies, PAN and GSTIN, wherever they are nested. Cookies and other headers are never
 * logged, uploaded files appear only as their name, type and size, and long bodies are cut short.
 */

import 'server-only';

const REDACTED = '[redacted]';
const MAX_BODY_LENGTH = 2000;

/** Keys whose values are hidden, anywhere in a request or response body */
const SECRET_KEY = /password|otp|token|secret|cookie|authorization|^pan$|gstin/i;

/** A long opaque path segment, e.g. the reset-password token in /auth/validate/{token} */
const OPAQUE_SEGMENT = /\/[\w.-]{24,}(?=\/|\?|$)/g;

export const isApiLoggingEnabled = () => process.env.DEBUG_API === 'true';

/** A copy of `value` with secret fields replaced and files summarised; safe to log */
export function redact(value: unknown): unknown {
  if (value instanceof File) {
    return `[File ${value.name}, ${value.type || 'unknown type'}, ${value.size} bytes]`;
  }
  if (value instanceof FormData) {
    const fields: Record<string, unknown[]> = {};
    value.forEach((entry, key) => {
      (fields[key] ??= []).push(SECRET_KEY.test(key) ? REDACTED : redact(entry));
    });
    return Object.fromEntries(
      Object.entries(fields).map(([key, entries]) => [
        key,
        entries.length > 1 ? entries : entries[0],
      ]),
    );
  }
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        SECRET_KEY.test(key) ? REDACTED : redact(entry),
      ]),
    );
  }
  return value;
}

/** `path` with long opaque segments (tokens) hidden */
export const redactPath = (path: string) => path.replace(OPAQUE_SEGMENT, `/${REDACTED}`);

const format = (body: unknown) => {
  if (body === undefined) return '(empty)';
  const text = JSON.stringify(redact(body), null, 2) ?? String(body);
  return text.length > MAX_BODY_LENGTH
    ? `${text.slice(0, MAX_BODY_LENGTH)}… (${text.length - MAX_BODY_LENGTH} more characters)`
    : text;
};

type ApiLog = {
  method: string;
  path: string;
  /** Milliseconds from sending the request to reading the response */
  durationMs: number;
  requestBody: unknown;
} & (
  | { status: number; responseBody: unknown }
  /** The request never got a response: network error, DNS, timeout */
  | { error: unknown }
);

/** Writes one call to the log: errors and non-2xx responses as errors, the rest as info */
export function logApiCall(log: ApiLog) {
  const head = `[api] ${log.method} ${redactPath(log.path)}`;
  const time = `${Math.round(log.durationMs)}ms`;
  const request = `  request: ${format(log.requestBody)}`;

  /* eslint-disable no-console -- server-side debug logging, only with DEBUG_API=true */
  if ('error' in log) {
    console.error(`${head} → failed in ${time}\n${request}\n  error:`, log.error);
    return;
  }
  const ok = log.status >= 200 && log.status < 300;
  (ok ? console.info : console.error)(
    `${head} → ${log.status} in ${time}\n${request}\n  response: ${format(log.responseBody)}`,
  );
  /* eslint-enable no-console */
}
