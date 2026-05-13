import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import {
  getNotifications,
  readAllNotifications,
  readNotification
} from './notifications.controller.js';

export const createNotificationsRouter = () => {
  const router = Router();

  router.use(requireAuth);
  router.get('/', getNotifications);
  router.patch('/read-all', readAllNotifications);
  router.patch('/:notificationId/read', readNotification);

  return router;
};
