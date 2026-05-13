import { Item } from '../../models/item.model.js';
import { ApiError } from '../../utils/apiError.js';
import { getPagination } from '../../utils/pagination.js';
import { clearMatchesForItem, prepareStoredFileMetadata, triggerItemMatching } from '../matches/matches.service.js';

const buildStatusEntry = (status, changedByUserId, note) => ({
  status,
  changedAt: new Date(),
  changedByUserId,
  note
});

const assertCanEditItem = async (item, user) => {
  const isOwner = item.reportedByUserId.toString() === user._id.toString();
  const isAdmin = user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'FORBIDDEN', 'You cannot edit this item');
  }

  if (!isAdmin) {
    if (item.status === 'claimed' || item.currentApprovedClaimId) {
      throw new ApiError(400, 'INVALID_STATE', 'Resolved items cannot be edited');
    }
  }
};

export const createItem = async ({ payload, user, file }) => {
  const fileMetadata = prepareStoredFileMetadata(file);
  if (payload.type === 'found' && !fileMetadata.imagePath) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Found items require an image');
  }

  const item = await Item.create({
    ...payload,
    depositLocation: payload.type === 'found' ? payload.depositLocation : null,
    ...fileMetadata,
    reportedByUserId: user._id,
    status: 'open',
    matchingStatus: fileMetadata.imagePath ? 'pending' : 'skipped',
    statusHistory: [buildStatusEntry('open', user._id, 'Item created')]
  });

  if (fileMetadata.imagePath) {
    try {
      await triggerItemMatching(item);
    } catch (_error) {
      await Item.findByIdAndUpdate(item._id, { matchingStatus: 'failed' });
    }
  }

  return Item.findById(item._id).populate('reportedByUserId', 'fullName rollNumber');
};

export const listItems = async ({ query, user }) => {
  const { page, pageSize, skip } = getPagination(query);
  const filters = {};
  const isPublicRegistry = !query.mine;

  if (query.q) {
    filters.$text = { $search: query.q };
  }
  if (query.type) {
    filters.type = query.type;
  }
  if (query.category) {
    filters.category = query.category;
  }
  if (query.status) {
    if (isPublicRegistry && query.status === 'claimed') {
      return {
        items: [],
        meta: {
          page,
          pageSize,
          total: 0
        }
      };
    }
    filters.status = query.status;
  } else if (isPublicRegistry) {
    filters.status = { $in: ['open', 'under_review'] };
  }
  if (query.reportedLocation) {
    filters.reportedLocation = new RegExp(query.reportedLocation, 'i');
  }
  if (query.mine) {
    filters.reportedByUserId = user._id;
  }
  if (query.reportedFrom || query.reportedTo) {
    filters.reportedDate = {};
    if (query.reportedFrom) {
      filters.reportedDate.$gte = query.reportedFrom;
    }
    if (query.reportedTo) {
      filters.reportedDate.$lte = query.reportedTo;
    }
  }

  const [items, total] = await Promise.all([
    Item.find(filters)
      .populate('reportedByUserId', 'fullName rollNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize),
    Item.countDocuments(filters)
  ]);

  return {
    items,
    meta: {
      page,
      pageSize,
      total
    }
  };
};

export const getItemById = async (itemId) => {
  const item = await Item.findById(itemId).populate(
    'reportedByUserId currentApprovedClaimId',
    'fullName rollNumber status'
  );

  if (!item) {
    throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  }

  return item;
};

export const updateItem = async ({ itemId, payload, user, file }) => {
  const item = await Item.findById(itemId);
  if (!item) {
    throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  }

  await assertCanEditItem(item, user);

  if (payload.type && payload.type !== item.type && user.role !== 'admin') {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Item type cannot be changed');
  }

  const fileMetadata = prepareStoredFileMetadata(file);
  Object.assign(item, payload);

  if (fileMetadata.imagePath) {
    item.imagePath = fileMetadata.imagePath;
    item.thumbnailPath = fileMetadata.thumbnailPath;
    item.imageHash = fileMetadata.imageHash;
    item.matchingStatus = 'pending';
  }

  if (item.type === 'found') {
    if (!item.depositLocation) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'depositLocation is required');
    }
    if (!item.imagePath) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Found items require an image');
    }
  }

  await item.save();

  if (fileMetadata.imagePath) {
    await clearMatchesForItem(item._id);
    try {
      await triggerItemMatching(item);
    } catch (_error) {
      item.matchingStatus = 'failed';
      await item.save();
    }
  }

  return getItemById(item._id);
};
