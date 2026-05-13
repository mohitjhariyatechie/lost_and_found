import { apiFetch } from './api.js';

export const fetchItems = async (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, value);
    }
  });
  const result = await apiFetch(`/items?${query.toString()}`);
  return result;
};

export const fetchItem = async (itemId) => {
  const result = await apiFetch(`/items/${itemId}`);
  return result.data;
};

export const createItem = async (formData) => {
  const result = await apiFetch('/items', {
    method: 'POST',
    body: formData
  });
  return result.data;
};

export const updateItem = async (itemId, formData) => {
  const result = await apiFetch(`/items/${itemId}`, {
    method: 'PATCH',
    body: formData
  });
  return result.data;
};

export const fetchItemMatches = async (itemId) => {
  const result = await apiFetch(`/items/${itemId}/matches`);
  return result.data;
};
