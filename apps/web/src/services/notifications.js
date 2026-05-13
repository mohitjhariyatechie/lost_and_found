import { apiFetch } from './api.js';

export const fetchNotifications = async () => {
  const result = await apiFetch('/notifications');
  return result.data;
};

export const markNotificationRead = async (notificationId) => {
  const result = await apiFetch(`/notifications/${notificationId}/read`, {
    method: 'PATCH'
  });
  return result.data;
};

export const markAllNotificationsRead = async () => {
  const result = await apiFetch('/notifications/read-all', {
    method: 'PATCH'
  });
  return result.data;
};
