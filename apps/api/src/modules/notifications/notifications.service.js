import { Notification } from '../../models/notification.model.js';

export const createNotification = async ({
  recipientUserId,
  itemId = null,
  type,
  title,
  message,
  linkPath = ''
}) =>
  Notification.create({
    recipientUserId,
    itemId,
    type,
    title,
    message,
    linkPath
  });

export const listNotificationsForUser = async (userId) =>
  Notification.find({ recipientUserId: userId }).sort({ createdAt: -1 });

export const markNotificationRead = async (notificationId, userId) =>
  Notification.findOneAndUpdate(
    { _id: notificationId, recipientUserId: userId },
    { isRead: true },
    { new: true }
  );

export const markAllNotificationsRead = async (userId) =>
  Notification.updateMany({ recipientUserId: userId, isRead: false }, { isRead: true });
