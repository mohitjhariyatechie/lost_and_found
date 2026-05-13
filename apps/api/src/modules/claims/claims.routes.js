import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { getClaimHandler, getMyClaimsHandler } from './claims.controller.js';

export const createClaimsRouter = () => {
  const router = Router();

  router.use(requireAuth);
  router.get('/me', getMyClaimsHandler);
  router.get('/:claimId', getClaimHandler);

  return router;
};
