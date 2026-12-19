import { RequestCookies } from 'next/dist/compiled/@edge-runtime/cookies';
import { clientHeaders, parseSetCookie, toCookieHeader } from './session';

describe('clientHeaders', () => {
  const browser = new Headers({
    'user-agent': 'Mozilla/5.0 (Macintosh)',
    'x-forwarded-for': '203.0.113.7, 10.0.0.1',
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("forwards the browser's User-Agent and IP with the internal secret", () => {
    vi.stubEnv('INTERNAL_API_SECRET', 'shh');
    expect(clientHeaders(browser)).toEqual({
      'User-Agent': 'Mozilla/5.0 (Macintosh)',
      'X-Forwarded-For': '203.0.113.7',
      'X-Internal-Secret': 'shh',
    });
  });

  it('falls back to x-real-ip', () => {
    vi.stubEnv('INTERNAL_API_SECRET', 'shh');
    expect(clientHeaders(new Headers({ 'x-real-ip': '198.51.100.2' }))).toEqual({
      'X-Forwarded-For': '198.51.100.2',
      'X-Internal-Secret': 'shh',
    });
  });

  it('leaves the IP out without the secret, since the backend would ignore it', () => {
    vi.stubEnv('INTERNAL_API_SECRET', '');
    expect(clientHeaders(browser)).toEqual({ 'User-Agent': 'Mozilla/5.0 (Macintosh)' });
  });
});

describe('toCookieHeader', () => {
  it('forwards the access cookie as the backend set it, not percent-encoded', () => {
    // What the backend sends on login, and how the browser then holds it on our domain
    const { value } = parseSetCookie('access_token="Bearer abc.def"; HttpOnly; Path=/');
    const cookies = new RequestCookies(
      new Headers({ cookie: `access_token=${encodeURIComponent(value)}; theme=dark` }),
    );

    expect(cookies.toString()).toBe('access_token=%22Bearer%20abc.def%22; theme=dark');
    expect(toCookieHeader(cookies.getAll())).toBe('access_token="Bearer abc.def"; theme=dark');
  });
});
