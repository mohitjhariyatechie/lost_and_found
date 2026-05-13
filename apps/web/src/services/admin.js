import { apiFetch } from './api.js';

export const fetchDashboardMetrics = async () => {
  const result = await apiFetch('/admin/dashboard');
  return result.data;
};

export const fetchAdminItems = async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const result = await apiFetch(`/admin/items${query ? `?${query}` : ''}`);
  return result;
};

export const fetchAdminClaims = async () => {
  const result = await apiFetch('/admin/claims');
  return result.data;
};

export const approveClaim = async (claimId, note) => {
  const result = await apiFetch(`/admin/claims/${claimId}/approve`, {
    method: 'PATCH',
    body: { note }
  });
  return result.data;
};

export const rejectClaim = async (claimId, reason) => {
  const result = await apiFetch(`/admin/claims/${claimId}/reject`, {
    method: 'PATCH',
    body: { reason }
  });
  return result.data;
};

export const handoverItem = async (itemId, note) => {
  const result = await apiFetch(`/admin/items/${itemId}/handover`, {
    method: 'PATCH',
    body: { note }
  });
  return result.data;
};

export const recomputeMatches = async (itemId) => {
  const result = await apiFetch(`/admin/items/${itemId}/recompute-matches`, {
    method: 'PATCH',
    body: {}
  });
  return result.data;
};

export const archiveAdminItem = async (itemId) => {
  const result = await apiFetch(`/admin/items/${itemId}/archive`, {
    method: 'PATCH',
    body: {}
  });
  return result.data;
};

export const deleteAdminItem = async (itemId) => {
  const result = await apiFetch(`/admin/items/${itemId}`, {
    method: 'DELETE'
  });
  return result.data;
};
