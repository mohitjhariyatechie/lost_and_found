import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import { listMatchesForItem } from '../matches/matches.service.js';
import { createItemSchema, listItemsQuerySchema, updateItemSchema } from './items.validation.js';
import { createItem, getItemById, listItems, updateItem } from './items.service.js';

export const createItemHandler = asyncHandler(async (req, res) => {
  const payload = createItemSchema.parse(req.body);
  const item = await createItem({
    payload,
    user: req.user,
    file: req.file
  });

  sendSuccess(res, item, {}, 201);
});

export const listItemsHandler = asyncHandler(async (req, res) => {
  const query = listItemsQuerySchema.parse(req.query);
  const result = await listItems({
    query,
    user: req.user
  });

  sendSuccess(res, result.items, result.meta);
});

export const getItemHandler = asyncHandler(async (req, res) => {
  const item = await getItemById(req.params.itemId);
  sendSuccess(res, item);
});

export const updateItemHandler = asyncHandler(async (req, res) => {
  const payload = updateItemSchema.parse(req.body);
  const item = await updateItem({
    itemId: req.params.itemId,
    payload,
    user: req.user,
    file: req.file
  });

  sendSuccess(res, item);
});

export const getItemMatchesHandler = asyncHandler(async (req, res) => {
  const matches = await listMatchesForItem(req.params.itemId);
  sendSuccess(res, matches);
});
