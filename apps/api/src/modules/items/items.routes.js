import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { upload } from '../../middleware/upload.js';
import { createClaimHandler } from '../claims/claims.controller.js';
import {
  createItemHandler,
  getItemHandler,
  getItemMatchesHandler,
  listItemsHandler,
  updateItemHandler
} from './items.controller.js';

export const createItemsRouter = () => {
  const router = Router();

  router.use(requireAuth);
  router.post('/', upload.single('image'), createItemHandler);
  router.get('/', listItemsHandler);
  router.get('/:itemId', getItemHandler);
  router.patch('/:itemId', upload.single('image'), updateItemHandler);
  router.get('/:itemId/matches', getItemMatchesHandler);
  router.post('/:itemId/claims', createClaimHandler);

  return router;
};
