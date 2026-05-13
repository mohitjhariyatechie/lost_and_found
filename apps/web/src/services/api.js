import { clearAccessToken, getAccessToken, setAccessToken } from '../lib/storage.js';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';

const refreshAccessToken = async () => {
  const response = await fetch(`${apiBaseUrl}/auth/refresh`, {
    method: 'POST',
    credentials: 'include'
  });

  if (!response.ok) {
    clearAccessToken();
    throw new Error('Session refresh failed');
  }

  const result = await response.json();
  if (result?.data?.accessToken) {
    setAccessToken(result.data.accessToken);
  }

  return result?.data?.accessToken || null;
};

export const apiFetch = async (
  path,
  { method = 'GET', body, headers = {}, skipAuthRefresh = false } = {}
) => {
  const token = getAccessToken();
  const requestHeaders = { ...headers };
  const requestBody =
    body instanceof FormData || body === undefined ? body : JSON.stringify(body);

  if (!(body instanceof FormData)) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    body: requestBody,
    headers: requestHeaders,
    credentials: 'include'
  });

  if (response.status === 401 && !skipAuthRefresh) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiFetch(path, {
        method,
        body,
        headers,
        skipAuthRefresh: true
      });
    }
  }

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(result?.error?.message || 'Request failed');
  }

  return result;
};
