import cax from '@libs/cax';
import axios, {
  AxiosError,
  type AxiosAdapter,
  type InternalAxiosRequestConfig,
} from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/router', () => ({ default: { navigate: vi.fn() } }));
vi.mock('@utils/api.utils', () => ({ toastApiError: vi.fn() }));

const b64 = (value: object) => btoa(JSON.stringify(value)).replace(/=+$/, '');
const makeJwt = (name: string) =>
  `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({
    exp: Math.floor(Date.now() / 1000) + 3600,
    name,
  })}.sig`;

const STALE_ACCESS = makeJwt('stale-access');
const FRESH_ACCESS = makeJwt('fresh-access');
const REFRESH = makeJwt('refresh');

// Fake server: only the fresh access token is accepted.
const seenAuthHeaders: string[] = [];
const adapter: AxiosAdapter = (config: InternalAxiosRequestConfig) => {
  const auth = String(config.headers?.Authorization ?? '');
  seenAuthHeaders.push(auth);
  const response = {
    data: { ok: auth === `Bearer ${FRESH_ACCESS}` },
    status: auth === `Bearer ${FRESH_ACCESS}` ? 200 : 401,
    statusText: '',
    headers: {},
    config,
  };
  if (response.status === 200) return Promise.resolve(response);
  return Promise.reject(
    new AxiosError('Unauthorized', '401', config, null, response),
  );
};

describe('cax token refresh', () => {
  let refreshPost: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    seenAuthHeaders.length = 0;
    localStorage.setItem(__APP__.tokenKey, STALE_ACCESS);
    localStorage.setItem(__APP__.refreshTokenKey, REFRESH);
    refreshPost = vi
      .spyOn(axios, 'post')
      .mockResolvedValue({ data: { data: { access: FRESH_ACCESS } } });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('retries a 401 with the refreshed access token, not the stale one', async () => {
    const instance = cax(STALE_ACCESS);
    instance.defaults.adapter = adapter;

    const res = await instance.get('/profiles/info/');

    expect(res.status).toBe(200);
    expect(refreshPost).toHaveBeenCalledTimes(1);
    expect(seenAuthHeaders).toEqual([
      `Bearer ${STALE_ACCESS}`,
      `Bearer ${FRESH_ACCESS}`,
    ]);
    expect(localStorage.getItem(__APP__.tokenKey)).toBe(FRESH_ACCESS);
  });

  it('retries requests queued during a refresh with the new token and refreshes once', async () => {
    const instance = cax(STALE_ACCESS);
    instance.defaults.adapter = adapter;

    const results = await Promise.all([
      instance.get('/profiles/info/'),
      instance.get('/profiles/irc/'),
      instance.get('/countries/'),
    ]);

    expect(results.map((r) => r.status)).toEqual([200, 200, 200]);
    expect(refreshPost).toHaveBeenCalledTimes(1);
    // 3 rejected originals, then 3 successful retries with the fresh token.
    expect(
      seenAuthHeaders.filter((h) => h === `Bearer ${FRESH_ACCESS}`),
    ).toHaveLength(3);
  });
});
