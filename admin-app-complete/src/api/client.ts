import axios, { AxiosError, type AxiosResponse } from 'axios';

// ─── Rate limit state ────────────────────────────────────────────────────────
interface RateLimitState {
  limit: number | null;
  remaining: number | null;
  retryAfter: number | null;
}
export const rateLimitState: RateLimitState = {
  limit: null,
  remaining: null,
  retryAfter: null,
};

// ─── Client ──────────────────────────────────────────────────────────────────
const client = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 15_000,
});

// ─── Request interceptor ─────────────────────────────────────────────────────
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Response interceptor ────────────────────────────────────────────────────
function parseRateLimitHeaders(res: AxiosResponse) {
  const limit = res.headers['x-ratelimit-limit'];
  const remaining = res.headers['x-ratelimit-remaining'];
  const retryAfter = res.headers['retry-after'];
  if (limit !== undefined) rateLimitState.limit = parseInt(limit);
  if (remaining !== undefined) rateLimitState.remaining = parseInt(remaining);
  if (retryAfter !== undefined) rateLimitState.retryAfter = parseInt(retryAfter);
  else rateLimitState.retryAfter = null;
}

client.interceptors.response.use(
  (res) => {
    parseRateLimitHeaders(res);
    return res;
  },
  (err: AxiosError) => {
    // Parse rate limit headers from error responses too
    if (err.response) parseRateLimitHeaders(err.response);

    const status = err.response?.status;

    // Log deprecation warnings from the API versioning middleware
    const deprecation = err.response?.headers['deprecation'];
    const sunset = err.response?.headers['sunset'];
    if (deprecation) {
      console.warn(`[API] Deprecated endpoint. Deprecation: ${deprecation}${sunset ? `, Sunset: ${sunset}` : ''}`);
    }

    if (status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }

    if (status === 429) {
      const retry = err.response?.headers['retry-after'];
      console.warn(`[API] Rate limit exceeded. Retry after ${retry ?? '?'}s`);
    }

    return Promise.reject(err);
  }
);

// ─── Deprecation check on successful responses too ───────────────────────────
client.interceptors.response.use((res) => {
  const deprecation = res.headers['deprecation'];
  const sunset = res.headers['sunset'];
  const successor = res.headers['link'];
  if (deprecation) {
    console.warn(
      `[API] Warning: this endpoint is deprecated (since ${deprecation})` +
      (sunset ? `, will be removed ${sunset}` : '') +
      (successor ? `. Successor: ${successor}` : '')
    );
  }
  return res;
});

export default client;
