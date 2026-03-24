/** In Vite dev, call Express directly so /api never hits the SPA (avoids HTML instead of JSON). */
const DEFAULT_DEV_API = 'http://127.0.0.1:3001';
const envOverride = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');
const base = envOverride
  ? `${envOverride}/api`
  : import.meta.env.DEV
    ? `${DEFAULT_DEV_API}/api`
    : '/api';

const getToken = () => localStorage.getItem('link_bio_token');

function parseJsonBody(text, res) {
  const trimmed = text.trim();
  if (!trimmed) {
    if (!res.ok) throw new Error(`Request failed (${res.status}).`);
    return { success: true, data: undefined };
  }
  try {
    return JSON.parse(text);
  } catch {
    const start = trimmed.trimStart();
    if (start.startsWith('<!') || start.toLowerCase().startsWith('<html')) {
      throw new Error(
        'The app received HTML instead of the API response. Start the backend on port 3001 (from the project root: npm run dev), then try again.'
      );
    }
    throw new Error(`Invalid response (${res.status}).`);
  }
}

const networkErrorMessage =
  'Cannot reach the API. The UI (e.g. port 5177) and the backend (port 3001) are separate. In the folder that contains both `client` and `server`, run: npm run dev (starts both). If you only started the UI, run in another terminal: npm run dev --prefix server';

const request = async (method, path, body, options = {}) => {
  const token = getToken();
  const { headers: extraHeaders = {}, ...rest } = options;
  let res;
  try {
    res = await fetch(`${base}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...extraHeaders,
      },
      body: body ? JSON.stringify(body) : undefined,
      ...rest,
    });
  } catch (e) {
    const msg = e?.message || '';
    if (msg === 'Failed to fetch' || e?.name === 'TypeError') {
      throw new Error(networkErrorMessage);
    }
    throw e;
  }
  const text = await res.text();
  const json = parseJsonBody(text, res);
  if (!res.ok || !json.success) throw new Error(json.message || 'Request failed');
  return json.data;
};

export const api = {
  get: (path, options) => request('GET', path, undefined, options),
  post: (path, body, options) => request('POST', path, body, options),
  put: (path, body, options) => request('PUT', path, body, options),
  delete: (path, options) => request('DELETE', path, undefined, options),
};
