import { isApiLoggingEnabled, logApiCall, redact, redactPath } from './apiLogger';

vi.mock('server-only', () => ({}));

describe('redact', () => {
  it('hides secrets at any depth and keeps everything else', () => {
    expect(
      redact({
        email: 'asha@wanderly.in',
        password: 'Secret@123',
        confirmPassword: 'Secret@123',
        otpCode: '123456',
        pan: 'ABCDE1234F',
        panName: 'WANDERLY TRAVELS',
        gstin: '29ABCDE1234F1ZW',
        data: { accessToken: 'a', refresh_token: 'b', users: [{ id: 1, password: 'x' }] },
      }),
    ).toEqual({
      email: 'asha@wanderly.in',
      password: '[redacted]',
      confirmPassword: '[redacted]',
      otpCode: '[redacted]',
      pan: '[redacted]',
      panName: 'WANDERLY TRAVELS',
      gstin: '[redacted]',
      data: {
        accessToken: '[redacted]',
        refresh_token: '[redacted]',
        users: [{ id: 1, password: '[redacted]' }],
      },
    });
  });

  it('passes plain values through', () => {
    expect(redact('Not Found')).toBe('Not Found');
    expect(redact(undefined)).toBeUndefined();
  });

  it('summarises uploaded files instead of logging their bytes', () => {
    const form = new FormData();
    form.append('kind', 'gallery');
    form.append('files', new File(['abc'], 'a.jpg', { type: 'image/jpeg' }));
    form.append('files', new File(['de'], 'b.png', { type: 'image/png' }));

    expect(redact(form)).toEqual({
      kind: 'gallery',
      files: ['[File a.jpg, image/jpeg, 3 bytes]', '[File b.png, image/png, 2 bytes]'],
    });
  });
});

describe('redactPath', () => {
  it('hides long opaque segments such as reset tokens, but not ids or names', () => {
    expect(redactPath('/auth/validate/eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9')).toBe(
      '/auth/validate/[redacted]',
    );
    expect(redactPath('/agency/tours/42')).toBe('/agency/tours/42');
    expect(redactPath('/api/india/states/12/districts')).toBe('/api/india/states/12/districts');
  });
});

describe('isApiLoggingEnabled', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('is on only when DEBUG_API is "true"', () => {
    vi.stubEnv('DEBUG_API', 'true');
    expect(isApiLoggingEnabled()).toBe(true);
    vi.stubEnv('DEBUG_API', '1');
    expect(isApiLoggingEnabled()).toBe(false);
    vi.stubEnv('DEBUG_API', '');
    expect(isApiLoggingEnabled()).toBe(false);
  });
});

describe('logApiCall', () => {
  const info = vi.spyOn(console, 'info').mockImplementation(() => {});
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});

  beforeEach(() => vi.clearAllMocks());

  it('logs a successful call as info with both bodies, secrets redacted', () => {
    logApiCall({
      method: 'POST',
      path: '/auth/login/',
      durationMs: 123.4,
      requestBody: { email: 'a@b.in', password: 'Secret@123' },
      status: 200,
      responseBody: { success: true },
    });

    const line = info.mock.calls[0][0] as string;
    expect(line).toContain('[api] POST /auth/login/ → 200 in 123ms');
    expect(line).toContain('"email": "a@b.in"');
    expect(line).toContain('"password": "[redacted]"');
    expect(line).not.toContain('Secret@123');
    expect(line).toContain('"success": true');
    expect(error).not.toHaveBeenCalled();
  });

  it('logs a non-2xx response as an error', () => {
    logApiCall({
      method: 'POST',
      path: '/auth/register',
      durationMs: 50,
      requestBody: undefined,
      status: 400,
      responseBody: { detail: { message: 'Select a valid state' } },
    });

    const line = error.mock.calls[0][0] as string;
    expect(line).toContain('→ 400 in 50ms');
    expect(line).toContain('request: (empty)');
    expect(line).toContain('Select a valid state');
  });

  it('logs a request that never got a response, with the error', () => {
    const failure = new TypeError('fetch failed');
    logApiCall({
      method: 'GET',
      path: '/api/india/states',
      durationMs: 9,
      requestBody: undefined,
      error: failure,
    });

    expect(error).toHaveBeenCalledWith(
      expect.stringContaining('GET /api/india/states → failed in 9ms'),
      failure,
    );
  });

  it('cuts long bodies short', () => {
    logApiCall({
      method: 'GET',
      path: '/agency/tours',
      durationMs: 1,
      requestBody: undefined,
      status: 200,
      responseBody: { notes: 'x'.repeat(5000) },
    });

    const line = info.mock.calls[0][0] as string;
    expect(line).toMatch(/… \(\d+ more characters\)/);
    expect(line.length).toBeLessThan(2300);
  });
});
