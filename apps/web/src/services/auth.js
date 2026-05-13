import { clearAccessToken, setAccessToken } from '../lib/storage.js';
import { apiFetch } from './api.js';

export const registerUser = async (payload) => {
  const result = await apiFetch('/auth/register', {
    method: 'POST',
    body: payload,
    skipAuthRefresh: true
  });
  return result.data.user;
};

export const loginUser = async (payload) => {
  const result = await apiFetch('/auth/login', {
    method: 'POST',
    body: payload,
    skipAuthRefresh: true
  });
  setAccessToken(result.data.accessToken);
  return result.data.user;
};

export const logoutUser = async () => {
  await apiFetch('/auth/logout', {
    method: 'POST',
    skipAuthRefresh: true
  });
  clearAccessToken();
};

export const getCurrentUser = async () => {
  const result = await apiFetch('/auth/me');
  return result.data;
};
