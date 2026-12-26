const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').trim();
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, '');
const API_PREFIX = `${API_BASE_URL}/api/v1`;

const ACCESS_KEY = 'indofriendly_access_token';
const REFRESH_KEY = 'indofriendly_refresh_token';

export const tokenStorage = {
  getAccess: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  setTokens: (accessToken, refreshToken) => {
    if (accessToken) localStorage.setItem(ACCESS_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

export class ApiClientError extends Error {
  constructor(status, message, errors = null) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = errors;
  }
}

let onSessionExpired = null;
export function setSessionExpiredHandler(fn) {
  onSessionExpired = fn;
}

// Single-flight refresh promise to avoid duplicate rotation calls
let refreshPromise = null;

async function performSilentRefresh() {
  const refreshToken = tokenStorage.getRefresh();
  if (!refreshToken) return false;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_PREFIX}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
        const payload = await res.json().catch(() => null);
        if (!res.ok || !payload?.success || !payload?.data?.accessToken) {
          return false;
        }
        tokenStorage.setTokens(payload.data.accessToken, payload.data.refreshToken);
        return true;
      } catch {
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

function buildQuery(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      sp.set(k, String(v).trim());
    }
  });
  const str = sp.toString();
  return str ? `?${str}` : '';
}

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

async function request(path, options = {}, { auth = true, retry = true } = {}) {
  const { method = 'GET', body, isFormData = false, query } = options;
  const url = `${API_PREFIX}${path}${query ? buildQuery(query) : ''}`;

  const headers = {};
  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    const token = tokenStorage.getAccess();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiClientError(0, 'Unable to reach the server. Check your internet connection or API URL.');
  }

  if (res.status === 401 && auth && retry && tokenStorage.getRefresh()) {
    const refreshed = await performSilentRefresh();
    if (refreshed) {
      return request(path, options, { auth, retry: false });
    }
    tokenStorage.clear();
    if (typeof onSessionExpired === 'function') {
      onSessionExpired();
    }
    throw new ApiClientError(401, 'Please log in again');
  }

  const payload = await res.json().catch(() => null);
  if (!res.ok || (payload && payload.success === false)) {
    throw new ApiClientError(
      res.status,
      payload?.message || `Request failed with status ${res.status}`,
      payload?.errors || null
    );
  }

  return payload;
}

export const api = {
  health: () => request('/health', { method: 'GET' }, { auth: false, retry: false }),

  auth: {
    register: (data) => request('/auth/register', { method: 'POST', body: data }, { auth: false, retry: false }),
    login: (data) => request('/auth/login', { method: 'POST', body: data }, { auth: false, retry: false }),
    logout: (refreshToken) =>
      request('/auth/logout', { method: 'POST', body: { refreshToken } }, { auth: false, retry: false }),
  },

  me: () => request('/me', { method: 'GET' }),

  categories: {
    list: (query) => request('/categories', { method: 'GET', query }),
    get: (id) => request(`/categories/${id}`),
    create: (body) => request('/categories', { method: 'POST', body }),
    update: (id, body) => request(`/categories/${id}`, { method: 'PATCH', body }),
    remove: (id) => request(`/categories/${id}`, { method: 'DELETE' }),
  },

  tags: {
    list: (query) => request('/tags', { method: 'GET', query }),
    get: (id) => request(`/tags/${id}`),
    create: (body) => request('/tags', { method: 'POST', body }),
    update: (id, body) => request(`/tags/${id}`, { method: 'PATCH', body }),
    remove: (id) => request(`/tags/${id}`, { method: 'DELETE' }),
  },

  places: {
    list: (query) => request('/places', { method: 'GET', query }),
    get: (id) => request(`/places/${id}`),
    create: (body) => request('/places', { method: 'POST', body }),
    update: (id, body) => request(`/places/${id}`, { method: 'PATCH', body }),
    remove: (id) => request(`/places/${id}`, { method: 'DELETE' }),
  },

  bookmarks: {
    list: (query) => request('/bookmarks', { method: 'GET', query }),
    create: (body) => request('/bookmarks', { method: 'POST', body }),
    update: (id, body) => request(`/bookmarks/${id}`, { method: 'PATCH', body }),
    remove: (id) => request(`/bookmarks/${id}`, { method: 'DELETE' }),
  },

  ai: {
    ask: (body) => request('/ai/ask', { method: 'POST', body }),
    history: (query) => request('/ai/history', { method: 'GET', query }),
    getEntry: (id) => request(`/ai/history/${id}`),
    updateNote: (id, personal_note) => request(`/ai/history/${id}`, { method: 'PATCH', body: { personal_note } }),
    removeEntry: (id) => request(`/ai/history/${id}`, { method: 'DELETE' }),
  },

  chat: {
    listSessions: (query) => request('/chat/sessions', { method: 'GET', query }),
    createSession: (body) => request('/chat/sessions', { method: 'POST', body }),
    getSession: (id) => request(`/chat/sessions/${id}`),
    updateSession: (id, body) => request(`/chat/sessions/${id}`, { method: 'PATCH', body }),
    deleteSession: (id) => request(`/chat/sessions/${id}`, { method: 'DELETE' }),
    sendMessage: (id, text) => request(`/chat/sessions/${id}/messages`, { method: 'POST', body: { text } }),
  },

  media: {
    list: (query) => request('/media', { method: 'GET', query }),
    get: (id) => request(`/media/${id}`),
    upload: (formData) => request('/media', { method: 'POST', body: formData, isFormData: true }),
    update: (id, body) => request(`/media/${id}`, { method: 'PATCH', body }),
    remove: (id) => request(`/media/${id}`, { method: 'DELETE' }),
  },
};
