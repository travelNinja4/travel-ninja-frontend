/**
 * Session cookie helpers shared by the HTTP client (server actions) and the proxy (page requests).
 *
 * The backend rotates the refresh token on every refresh and treats a second use of an old token as
 * theft, revoking the whole login. So a refresh must only happen where the new cookies can be saved
 * (the proxy), and concurrent refreshes with the same token must share one backend call.
 */

import { AUTH_COOKIES } from '@/constants/strings';

type CookieOptions = {
  path?: string;
  expires?: Date;
  maxAge?: number;
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: 'lax' | 'strict' | 'none';
};

export type ParsedCookie = { name: string; value: string; options: CookieOptions };

// Parses a single Set-Cookie header into the shape cookies().set() expects. The Domain attribute is
// dropped on purpose so the cookie is stored for our own domain instead of the backend's.
export const parseSetCookie = (header: string): ParsedCookie => {
  const [pair, ...attributes] = header.split(';');
  const separator = pair.indexOf('=');
  const name = pair.slice(0, separator).trim();
  const value = decodeURIComponent(pair.slice(separator + 1).trim());
  const options: CookieOptions = {};

  attributes.forEach((attribute) => {
    const [rawKey, ...rest] = attribute.split('=');
    const key = rawKey.trim().toLowerCase();
    const attrValue = rest.join('=').trim();

    if (key === 'path') options.path = attrValue;
    if (key === 'expires') options.expires = new Date(attrValue);
    if (key === 'max-age') options.maxAge = Number(attrValue);
    if (key === 'httponly') options.httpOnly = true;
    if (key === 'secure') options.secure = true;
    if (key === 'samesite') options.sameSite = attrValue.toLowerCase() as CookieOptions['sameSite'];
  });

  return { name, value, options };
};

/**
 * Builds a Cookie header for the backend with the values exactly as the backend set them.
 *
 * Next.js's `cookies().toString()` percent-encodes values, which the backend doesn't decode: its
 * access cookie is `"Bearer <jwt>"`, so it would receive `%22Bearer%20<jwt>%22` and reject it as an
 * invalid token.
 */
export const toCookieHeader = (cookies: { name: string; value: string }[]) =>
  cookies.map(({ name, value }) => `${name}=${value}`).join('; ');

/**
 * Headers that tell the backend about the browser behind a request, since every backend call comes
 * from this server: its User-Agent (the device name in Active sessions) and its IP (the location).
 *
 * The backend ignores X-Forwarded-For unless X-Internal-Secret matches its own secret, so the IP is
 * only sent when INTERNAL_API_SECRET is set. The IP is the first X-Forwarded-For entry, which the
 * hosting platform's edge sets; locally there is none and the backend falls back to our server's IP.
 */
export const clientHeaders = (incoming: Headers): Record<string, string> => {
  const forwarded: Record<string, string> = {};

  const userAgent = incoming.get('user-agent');
  if (userAgent) forwarded['User-Agent'] = userAgent;

  const secret = process.env.INTERNAL_API_SECRET;
  const ip = incoming.get('x-forwarded-for')?.split(',')[0].trim() || incoming.get('x-real-ip');
  if (secret && ip) {
    forwarded['X-Forwarded-For'] = ip;
    forwarded['X-Internal-Secret'] = secret;
  }

  return forwarded;
};

// Long enough for requests the browser sent with the old token (parallel navigations, prefetches) to
// get the new cookies instead of reusing it
const SHARED_RESULT_MS = 10_000;

const refreshes = new Map<string, Promise<ParsedCookie[] | null>>();

async function requestRefresh(refreshToken: string, incoming: Headers) {
  try {
    const res = await fetch(`${process.env.API_BASE_URL}/auth/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `${AUTH_COOKIES.REFRESH_TOKEN}=${refreshToken}`,
        // The refresh updates the session's last activity, IP and location
        ...clientHeaders(incoming),
      },
      body: '{}',
      cache: 'no-store',
    });
    return res.ok ? res.headers.getSetCookie().map(parseSetCookie) : null;
  } catch {
    return null;
  }
}

/**
 * Trades the refresh token for new access + refresh cookies (same remember-me mode as the login).
 * Returns null when the login is over: token missing, expired, revoked or reused.
 * `incoming` is the browser request's headers, for its User-Agent and IP.
 */
export function refreshSession(refreshToken: string, incoming: Headers) {
  let refresh = refreshes.get(refreshToken);
  if (!refresh) {
    refresh = requestRefresh(refreshToken, incoming);
    refreshes.set(refreshToken, refresh);
    setTimeout(() => refreshes.delete(refreshToken), SHARED_RESULT_MS);
  }
  return refresh;
}
