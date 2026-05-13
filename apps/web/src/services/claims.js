import { apiFetch } from './api.js';

export const fetchMyClaims = async () => {
  const result = await apiFetch('/claims/me');
  return result.data;
};

export const fetchClaim = async (claimId) => {
  const result = await apiFetch(`/claims/${claimId}`);
  return result.data;
};

export const createClaim = async (itemId, payload) => {
  const result = await apiFetch(`/items/${itemId}/claims`, {
    method: 'POST',
    body: payload
  });
  return result.data;
};
