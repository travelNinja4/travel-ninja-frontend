/**
 * Server-only HTTP client for the backend API. Replaces the old axios apiClient + /api/proxy route.
 *
 * - The backend URL (API_BASE_URL) never reaches the browser.
 * - The browser's cookies are forwarded to the backend, so the backend's auth cookies keep working.
 * - So are its User-Agent and IP (see `clientHeaders`), which the backend records for Active sessions.
 * - `persistCookies: true` copies the backend's Set-Cookie headers onto our own domain. Next.js only allows
 *   setting cookies in Server Actions and Route Handlers, so use it only from there.
 * - Set `DEBUG_API=true` to log every call with its bodies, secrets redacted (see `apiLogger.ts`).
 * - Expired sessions are refreshed by the proxy before the request reaches here, not by this client:
 *   the backend rotates refresh tokens, and a refresh during a page render couldn't save the new ones.
 */

import 'server-only';
import { cookies, headers } from 'next/headers';
import { isApiLoggingEnabled, logApiCall } from './apiLogger';
import { clientHeaders, parseSetCookie, toCookieHeader } from './session';

const API_BASE_URL = process.env.API_BASE_URL;

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface RequestOptions {
  /** Sent as JSON, or as multipart/form-data when it's a FormData (file uploads) */
  body?: unknown;
  persistCookies?: boolean;
  /** Next.js fetch cache options, e.g. `{ revalidate: 86400 }` for static reference data. */
  next?: NextFetchRequestConfig;
  cache?: RequestCache;
}

/**
 * Error thrown for any non-2xx backend response. `messages` is always a list of user-facing strings.
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    public messages: string[],
  ) {
    super(messages.join(', '));
    this.name = 'ApiError';
  }
}

type ErrorBody = { detail?: unknown; message?: unknown } | undefined;

// The `{ field, reason, message }` list of a 409 TOUR_EDIT_NOT_ALLOWED, one per refused change
const fieldMessages = (error: unknown): string[] => {
  const fields = (error as { details?: { fields?: unknown } } | undefined)?.details?.fields;
  if (!Array.isArray(fields)) return [];
  return fields
    .map((field) => (field as { message?: unknown })?.message)
    .filter((message): message is string => typeof message === 'string' && message !== '');
};

// Extracts user-facing messages from the backend error body: { detail: string },
// { detail: { message } } (e.g. 400 INVALID_STATE), { message } or { detail: [{ msg }] } (422).
// A refused tour edit lists each field's message instead (`details.fields`, at either level).
const toMessages = (data: unknown, fallback: string): string[] => {
  const body = data as ErrorBody;
  const fields = [...fieldMessages(body?.detail), ...fieldMessages(body)];
  if (fields.length) return fields;

  const nested = body?.detail as ErrorBody;
  const detail =
    (typeof nested === 'object' && !Array.isArray(nested) && nested?.message) ||
    body?.detail ||
    body?.message ||
    data;

  if (typeof detail === 'string' && detail) return [detail];
  if (Array.isArray(detail)) {
    const messages = detail.map((d) => (typeof d === 'string' ? d : d?.msg)).filter(Boolean);
    if (messages.length) return messages;
  }
  return [fallback];
};

const parseBody = async (res: Response) => {
  const text = await res.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

async function send(
  path: string,
  method: HttpMethod,
  cookieHeader: string,
  forwarded: Record<string, string>,
  options: RequestOptions,
) {
  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL is not set');
  }

  // fetch sets the multipart Content-Type itself, with the boundary
  const isForm = options.body instanceof FormData;

  return fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...(!isForm && { 'Content-Type': 'application/json' }),
      ...forwarded,
      ...(cookieHeader && { Cookie: cookieHeader }),
    },
    body: isForm
      ? (options.body as FormData)
      : options.body === undefined
        ? undefined
        : JSON.stringify(options.body),
    cache: options.cache ?? (options.next ? undefined : 'no-store'),
    next: options.next,
  });
}

async function request<T>(
  path: string,
  method: HttpMethod,
  options: RequestOptions = {},
): Promise<T> {
  const [cookieStore, incoming] = await Promise.all([cookies(), headers()]);
  const logging = isApiLoggingEnabled();
  const started = performance.now();
  const log = { method, path, requestBody: options.body };

  let res: Response;
  try {
    res = await send(
      path,
      method,
      toCookieHeader(cookieStore.getAll()),
      clientHeaders(incoming),
      options,
    );
  } catch (error) {
    if (logging) logApiCall({ ...log, durationMs: performance.now() - started, error });
    throw error;
  }

  if (options.persistCookies) {
    res.headers
      .getSetCookie()
      .map(parseSetCookie)
      .forEach((c) => cookieStore.set(c.name, c.value, c.options));
  }

  const data = await parseBody(res);

  if (logging) {
    logApiCall({
      ...log,
      durationMs: performance.now() - started,
      status: res.status,
      responseBody: data,
    });
  }

  if (!res.ok) {
    throw new ApiError(res.status, toMessages(data, res.statusText || 'Something went wrong'));
  }

  return data as T;
}

export const http = {
  get<T>(path: string, options?: Omit<RequestOptions, 'body'>) {
    return request<T>(path, 'GET', options);
  },

  post<T>(path: string, body: unknown, options?: Omit<RequestOptions, 'body'>) {
    return request<T>(path, 'POST', { ...options, body });
  },

  put<T>(path: string, body: unknown, options?: Omit<RequestOptions, 'body'>) {
    return request<T>(path, 'PUT', { ...options, body });
  },

  patch<T>(path: string, body: unknown, options?: Omit<RequestOptions, 'body'>) {
    return request<T>(path, 'PATCH', { ...options, body });
  },

  delete<T>(path: string, options?: Omit<RequestOptions, 'body'>) {
    return request<T>(path, 'DELETE', options);
  },
};
