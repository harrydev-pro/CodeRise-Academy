// Keep API requests on the website's origin. Vercel and Vite forward /api to
// the backend, keeping session and CSRF cookies first-party in Safari. Never
// use a VITE_ API host override here: it is public and can break cookie/CORS
// behavior by sending browser requests directly to a cross-origin service.
export const API_BASE_URL = '/api';

const RETRYABLE_STATUSES = new Set([502, 503, 504]);
const RETRY_DELAYS_MS = [2000, 5000];
let csrfToken = null;
let csrfTokenRequest = null;
let unauthorizedHandler = null;

// The auth store registers here so a 401 from any non-/auth request (session expired or
// revoked) signs the browser out instead of leaving a half-broken signed-in page.
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

function isAuthEndpoint(endpoint) {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return /^\/auth(?:[/?#]|$)/.test(path);
}

// Every request goes to this site's /api, so session cookies and the CSRF token are never sent
// to another host, even if a full URL slips into an endpoint by mistake.
function makeUrl(endpoint) {
  if (typeof endpoint !== 'string' || /^[a-z][a-z\d+.-]*:|^\/\//i.test(endpoint)) {
    throw new Error('API requests must use a path on this site, for example /auth/me.');
  }
  return `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
}

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

// Only safe read requests are retried when Render is waking or the network blips.
async function fetchWithWakeUpRetry(url, init, retrySafe) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      const response = await fetch(url, init);
      if (!retrySafe || !RETRYABLE_STATUSES.has(response.status) || attempt >= RETRY_DELAYS_MS.length) {
        return response;
      }
    } catch (error) {
      if (!retrySafe || attempt >= RETRY_DELAYS_MS.length) {
        throw new Error('We couldn’t reach CodeRise Academy. Check your internet connection and try again.', { cause: error });
      }
    }
    await wait(RETRY_DELAYS_MS[attempt]);
  }
}

async function readPayload(response) {
  const contentType = response.headers.get('content-type') || '';
  const responseBody = await response.text();
  if (!responseBody) return null;
  if (contentType.includes('application/json')) {
    try {
      return JSON.parse(responseBody);
    } catch {
      throw new Error(`The API returned invalid JSON (${response.status}).`);
    }
  }
  return responseBody;
}

function getCsrfToken() {
  if (!csrfTokenRequest) {
    csrfTokenRequest = (async () => {
      const response = await fetchWithWakeUpRetry(makeUrl('/auth/csrf'), {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      }, true);
      const payload = await readPayload(response);
      if (!response.ok || !payload?.csrfToken) {
        throw new Error(payload?.message || 'Unable to establish a secure session.');
      }
      csrfToken = payload.csrfToken;
      return csrfToken;
    })().finally(() => {
      csrfTokenRequest = null;
    });
  }
  return csrfTokenRequest;
}

export async function apiClient(endpoint, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const mutating = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    Accept: 'application/json',
    ...(options.body && !isForm ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };
  if (mutating) headers['X-CSRF-Token'] = csrfToken || await getCsrfToken();

  const requestOptions = { ...options, method, credentials: 'include', headers };
  let response = await fetchWithWakeUpRetry(makeUrl(endpoint), requestOptions, !mutating);
  let payload = await readPayload(response);

  if (mutating && response.status === 403 && /csrf/i.test(payload?.message || '')) {
    csrfToken = null;
    const refreshedToken = await getCsrfToken();
    response = await fetchWithWakeUpRetry(makeUrl(endpoint), {
      ...requestOptions,
      headers: { ...headers, 'X-CSRF-Token': refreshedToken },
    }, false);
    payload = await readPayload(response);
  }

  if (response.status === 401 && unauthorizedHandler && !isAuthEndpoint(endpoint)) {
    try {
      unauthorizedHandler(endpoint);
    } catch {
      // Never let sign-out bookkeeping hide the original request's error.
    }
  }

  if (!response.ok) {
    const validationErrors = Array.isArray(payload?.errors)
      ? payload.errors.map(({ field, message }) => [field, message].filter(Boolean).join(': ')).filter(Boolean).join('. ')
      : '';
    const error = response.status >= 500
      ? 'The service is temporarily unavailable. Please try again in a moment.'
      : typeof payload === 'string'
        ? (/<[a-z!]/i.test(payload) ? `Request failed (${response.status}).` : payload)
        : [payload?.message || payload?.error, validationErrors].filter(Boolean).join(': ') || `Request failed (${response.status}).`;
    return { ok: false, status: response.status, error, data: payload };
  }
  return { ok: true, status: response.status, data: payload };
}
