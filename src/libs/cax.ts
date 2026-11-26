import { GET_STARTED_ROUTE } from '@/route-names';
import { TLoginResponse } from '@/validations/auth.validation';
import { toastApiError } from '@utils/api.utils';
import toastError from '@utils/toastError';
import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios';

interface Options {
  baseURL?: string;
  noAuth?: boolean;
}

type RetryableRequestConfig = AxiosRequestConfig & { _retry?: boolean };

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

// Helper to decode JWT payload
function decodeJWTPayload(token: string): { exp: number } | null {
  try {
    const payloadB64 = token.split('.')[1];
    const payloadJson = atob(payloadB64);
    return JSON.parse(payloadJson);
  } catch (error) {
    toastError(error as undefined);
    return null;
  }
}

// Helper to check if token is expired
function isTokenExpired(token: string | null): boolean {
  if (!token) return true;
  const payload = decodeJWTPayload(token);
  if (!payload || !payload.exp) return true;
  const currentTime = Math.floor(Date.now() / 1000);
  return payload.exp < currentTime;
}

// Helper to redirect to login
function redirectToLogin() {
  localStorage.removeItem(__APP__.tokenKey);
  localStorage.removeItem(__APP__.refreshTokenKey);
  if (window.location.pathname !== GET_STARTED_ROUTE) {
    // Imported on demand: the router imports pages that import this module,
    // and a static import makes that cycle load the Redux store half-built.
    import('@/router').then(({ default: router }) =>
      router.navigate(GET_STARTED_ROUTE, { replace: true }),
    );
  }
}

const processQueue = (
  error: AxiosError | null,
  token: string | null = null,
) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Helper to dispatch setLogin action
export const updateAuthTokens = (access: string, refresh: string) => {
  if (globalSetLogin) {
    globalSetLogin({ access, refresh, active_role: '' });
  }
};

// Store setLogin globally
let globalSetLogin: ((payload: TLoginResponse) => void) | null = null;

export const setGlobalSetLogin = (
  setLogin: (payload: TLoginResponse) => void,
) => {
  globalSetLogin = setLogin;
};

const cax = (access?: string | null, options?: Options): AxiosInstance => {
  const isNoAuth = options?.noAuth === true;

  const instance = axios.create({
    baseURL: options?.baseURL ?? __ENV__.VITE_API_URL,
  });

  // Request Interceptor
  instance.interceptors.request.use((config) => {
    if (isNoAuth) return config;

    // A retry after a token refresh already carries the new access token;
    // overwriting it with `access` (captured when this instance was created,
    // so now stale) would make the retry fail with 401 again.
    if ((config as RetryableRequestConfig)._retry) return config;

    const token = access ?? localStorage.getItem(__APP__.tokenKey);

    // Check if access token is expired before sending request
    if (
      token &&
      token !== 'undefined' &&
      token !== 'null' &&
      isTokenExpired(token)
    ) {
      // If token is expired, attempt to refresh or redirect
      const refreshToken = localStorage.getItem(__APP__.refreshTokenKey);
      if (!refreshToken || isTokenExpired(refreshToken)) {
        redirectToLogin();
        throw new Error('Access and refresh tokens expired');
      }
    }

    if (token && token !== 'undefined' && token !== 'null') {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Response Interceptor
  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as RetryableRequestConfig;

      // Handle 401 errors for token refresh
      if (
        error.response?.status === 401 &&
        !originalRequest._retry &&
        !isNoAuth
      ) {
        if (isRefreshing) {
          // Queue requests while refreshing
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalRequest._retry = true;
              if (token && originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              return instance(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        const refreshToken = localStorage.getItem(__APP__.refreshTokenKey);

        if (!refreshToken || isTokenExpired(refreshToken)) {
          isRefreshing = false;
          processQueue(error);
          redirectToLogin();
          return Promise.reject(error);
        }

        try {
          // Make refresh token request
          const response = await axios.post(
            `${__ENV__.VITE_API_URL}/auth/refresh/`,
            { refresh: refreshToken },
          );

          const accessToken = response.data.data.access;
          // const newRefreshToken = response.data.data.access || refreshToken;

          // Update tokens in localStorage
          localStorage.setItem(__APP__.tokenKey, accessToken);
          localStorage.setItem(__APP__.refreshTokenKey, refreshToken);

          // Update store
          updateAuthTokens(accessToken, refreshToken);

          // Update original request headers
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          }

          // Resolve queued requests
          processQueue(null, accessToken);
          isRefreshing = false;

          // Retry original request
          return instance(originalRequest);
        } catch (refreshError) {
          localStorage.removeItem(__APP__.tokenKey);
          localStorage.removeItem(__APP__.refreshTokenKey);
          processQueue(refreshError as AxiosError);
          isRefreshing = false;
          toastApiError(refreshError);
          redirectToLogin();
          return Promise.reject(refreshError);
        }
      }

      // Handle non-401 errors
      if (!error?.response?.data || error.response?.status === 500) {
        return Promise.reject({
          response: {
            data: {
              error: 'Server Error',
            },
          },
        });
      }

      return Promise.reject(error);
    },
  );

  return instance;
};

export default cax;
