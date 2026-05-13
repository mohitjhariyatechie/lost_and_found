import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roleGuard.js';
import {
  archiveItemHandler,
  approveClaimHandler,
  deleteItemHandler,
  getAdminClaimsHandler,
  getAdminItemsHandler,
  getDashboardHandler,
  handoverItemHandler,
  recomputeMatchesHandler,
  rejectClaimHandler
} from './admin.controller.js';

export const createAdminRouter = () => {
  const router = Router();

  router.use(requireAuth, requireRole('admin'));
  router.get('/dashboard', getDashboardHandler);
  router.get('/items', getAdminItemsHandler);
  router.get('/claims', getAdminClaimsHandler);
  router.patch('/claims/:claimId/approve', approveClaimHandler);
  router.patch('/claims/:claimId/reject', rejectClaimHandler);
  router.patch('/items/:itemId/handover', handoverItemHandler);
  router.patch('/items/:itemId/recompute-matches', recomputeMatchesHandler);
  router.patch('/items/:itemId/archive', archiveItemHandler);
  router.delete('/items/:itemId', deleteItemHandler);

  return router;
};
