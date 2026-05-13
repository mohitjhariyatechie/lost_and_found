import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import {
  listNotificationsForUser,
  markAllNotificationsRead,
  markNotificationRead
} from './notifications.service.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await listNotificationsForUser(req.user._id);
  sendSuccess(res, notifications);
});

export const readNotification = asyncHandler(async (req, res) => {
  const notification = await markNotificationRead(req.params.notificationId, req.user._id);
  sendSuccess(res, notification);
});

export const readAllNotifications = asyncHandler(async (req, res) => {
  await markAllNotificationsRead(req.user._id);
  sendSuccess(res, { updated: true });
});
