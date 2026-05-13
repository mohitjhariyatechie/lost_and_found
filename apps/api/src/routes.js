import { Router } from 'express';
import { createAdminRouter } from './modules/admin/admin.routes.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { createClaimsRouter } from './modules/claims/claims.routes.js';
import { createItemsRouter } from './modules/items/items.routes.js';
import { createNotificationsRouter } from './modules/notifications/notifications.routes.js';

export const createRouter = () => {
  const router = Router();

  router.use('/auth', createAuthRouter());
  router.use('/items', createItemsRouter());
  router.use('/claims', createClaimsRouter());
  router.use('/notifications', createNotificationsRouter());
  router.use('/admin', createAdminRouter());

  return router;
};
