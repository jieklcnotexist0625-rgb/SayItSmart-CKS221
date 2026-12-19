// Tiny fetch wrapper around the Express API. Every failure becomes an ApiError with
// { status, code, message, network } so callers can tell "offline" from "refused".
const BASE = import.meta.env.VITE_API_URL || '';

let authToken = null;

export function setToken(token) {
  authToken = token || null;
}

export function getToken() {
  return authToken;
}

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
    this.network = status === 0;
  }
}

export async function apiFetch(path, { method = 'GET', body, token = authToken, signal } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      signal,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ApiError(0, 'NETWORK_ERROR', 'You appear to be offline.');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON body */
  }

  if (!res.ok) {
    throw new ApiError(
      res.status,
      data?.error?.code || 'HTTP_ERROR',
      data?.error?.message || `Request failed (${res.status})`
    );
  }
  return data;
}

export const api = {
  get: (path, opts) => apiFetch(path, opts),
  post: (path, body, opts) => apiFetch(path, { ...opts, method: 'POST', body }),
};
