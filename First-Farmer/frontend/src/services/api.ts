const BASE_URL = 'http://127.0.0.1:8000/api';

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.status = status;
    this.detail = detail;
  }
}

/**
 * Tiny in-memory response cache for read-only catalogue endpoints.
 *
 * Landing, Dashboard, Crop Library, Cultivation, Harvesting, Post-Harvest and
 * Recommendations all request the same `/crops` (and `/products`) lists when
 * you navigate. Caching the promise for a short TTL means route changes are
 * instant instead of waiting on another round-trip, and concurrent mounts share
 * a single request. Any mutation clears the cache so edits appear immediately.
 */
type CacheEntry = { expires: number; promise: Promise<unknown> };
const responseCache = new Map<string, CacheEntry>();
const DEFAULT_CACHE_TTL = 60_000;

function clearCache() {
  responseCache.clear();
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('ff_token');
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = `${BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = 'An unexpected error occurred';
    try {
      const errJson = await response.json();
      errorDetail = errJson.detail || errJson.message || JSON.stringify(errJson);
    } catch {
      errorDetail = response.statusText || `HTTP Error ${response.status}`;
    }

    if (response.status === 401) {
      // Optional auto cleanup on expired token
      localStorage.removeItem('ff_token');
      localStorage.removeItem('ff_user');
    }

    throw new ApiError(response.status, errorDetail);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),

  /** GET with a short-lived shared cache. Best for public catalogue data. */
  getCached: <T>(endpoint: string, ttlMs: number = DEFAULT_CACHE_TTL): Promise<T> => {
    const now = Date.now();
    const cached = responseCache.get(endpoint);
    if (cached && cached.expires > now) {
      return cached.promise as Promise<T>;
    }

    const promise = request<T>(endpoint, { method: 'GET' });
    responseCache.set(endpoint, { expires: now + ttlMs, promise });

    // Never cache failures — the next caller should retry.
    promise.catch(() => {
      if (responseCache.get(endpoint)?.promise === promise) {
        responseCache.delete(endpoint);
      }
    });

    return promise;
  },

  invalidateCache: clearCache,

  post: <T>(endpoint: string, data?: any) =>
    request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }).then((result) => {
      clearCache();
      return result;
    }),

  put: <T>(endpoint: string, data?: any) =>
    request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }).then((result) => {
      clearCache();
      return result;
    }),

  delete: <T>(endpoint: string) =>
    request<T>(endpoint, { method: 'DELETE' }).then((result) => {
      clearCache();
      return result;
    }),
};
