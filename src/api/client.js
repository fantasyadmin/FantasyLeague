import { API_BASE } from '../config';
import { messageFor } from './errors';

let token = null;
let onUnauthorized = null;

export const setToken = (t) => { token = t; };
export const getToken = () => token;
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export class ApiError extends Error {
  constructor(status, data) {
    super(messageFor(status, data));
    this.status = status;
    this.data = data;
  }
}

/** Single place that talks to the server: base URL, token, timeout, JSON, and normalised errors. */
export async function request(path, { method = 'POST', body, timeout = 20000, auth = true, expire = true } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  let res;
  try {
    res = await fetch(`${API_BASE}/${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (e) {
    throw new ApiError(e && e.name === 'AbortError' ? 408 : 0, '');
  } finally {
    clearTimeout(timer);
  }
  const raw = await res.text();
  let data = raw;
  try { data = raw ? JSON.parse(raw) : null; } catch { /* plain text body */ }
  if (!res.ok) {
    if (res.status === 401 && auth && expire && onUnauthorized) onUnauthorized();
    throw new ApiError(res.status, data);
  }
  return data;
}
