import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../../config/env.js';
import { Claim } from '../../models/claim.model.js';
import { Item } from '../../models/item.model.js';
import { Match } from '../../models/match.model.js';
import { Notification } from '../../models/notification.model.js';
import { ApiError } from '../../utils/apiError.js';
import { getPagination } from '../../utils/pagination.js';
import { clearMatchesForItem, resolveMatchesForItem, triggerItemMatching } from '../matches/matches.service.js';
import { createNotification } from '../notifications/notifications.service.js';
import { approveClaim, rejectClaim } from '../claims/claims.service.js';

const buildItemStatusEntry = (status, changedByUserId, note) => ({
  status,
  changedAt: new Date(),
  changedByUserId,
  note
});

const getRepoRoot = () => path.resolve(env.mediaRoot, '..', '..');

const toAbsoluteStoredPath = (storedPath) =>
  storedPath ? path.resolve(getRepoRoot(), storedPath) : null;

const isSafeMediaPath = (absolutePath) => absolutePath?.startsWith(getRepoRoot());

const deleteItemMediaFiles = async (item) => {
  const filePaths = [...new Set([item.imagePath, item.thumbnailPath].filter(Boolean))];

  const results = await Promise.allSettled(
    filePaths.map(async (storedPath) => {
      const absolutePath = toAbsoluteStoredPath(storedPath);
      if (!absolutePath || !isSafeMediaPath(absolutePath)) {
        return false;
      }

      await fs.rm(absolutePath, { force: true });
      return true;
    })
  );

  return results.filter((result) => result.status === 'fulfilled' && result.value).length;
};

export const getDashboardMetrics = async () => {
  const [totals, pendingClaims, successfulReturns] = await Promise.all([
    Item.aggregate([
      {
        $group: {
          _id: null,
          totalItems: { $sum: 1 },
          lostItems: {
            $sum: {
              $cond: [{ $eq: ['$type', 'lost'] }, 1, 0]
            }
          },
          foundItems: {
            $sum: {
              $cond: [{ $eq: ['$type', 'found'] }, 1, 0]
            }
          }
        }
      }
    ]),
    Claim.countDocuments({ status: 'pending' }),
    Item.countDocuments({ status: 'claimed' })
  ]);

  const aggregate = totals[0] || {
    totalItems: 0,
    lostItems: 0,
    foundItems: 0
  };

  return {
    totalItems: aggregate.totalItems,
    lostItems: aggregate.lostItems,
    foundItems: aggregate.foundItems,
    pendingClaims,
    successfulReturns
  };
};

export const listAdminItems = async (query) => {
  const { page, pageSize, skip } = getPagination(query);
  const filters = {
    isArchived: { $ne: true }
  };

  if (query.type) {
    filters.type = query.type;
  }
  if (query.status) {
    filters.status = query.status;
  }

  const [items, total] = await Promise.all([
    Item.find(filters)
      .populate('reportedByUserId currentApprovedClaimId')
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

export const listAdminClaims = async (query = {}) => {
  const filters = query.status ? { status: query.status } : {};
  return Claim.find(filters)
    .populate('claimantUserId itemId reviewedByUserId')
    .sort({ createdAt: -1 });
};

export const approveClaimByAdmin = async ({ claimId, adminUser, note }) =>
  approveClaim({ claimId, adminUser, note });

export const rejectClaimByAdmin = async ({ claimId, adminUser, reason }) =>
  rejectClaim({ claimId, adminUser, reason });

export const confirmItemHandover = async ({ itemId, adminUser, note }) => {
  const item = await Item.findById(itemId);
  if (!item) {
    throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  }
  if (!item.currentApprovedClaimId) {
    throw new ApiError(400, 'INVALID_STATE', 'No approved claim exists for handover');
  }
  if (item.status === 'claimed') {
    throw new ApiError(400, 'INVALID_STATE', 'Item is already claimed');
  }

  item.status = 'claimed';
  item.handedOverAt = new Date();
  item.statusHistory.push(
    buildItemStatusEntry('claimed', adminUser._id, note || 'Item handed over')
  );
  await item.save();

  const pendingClaims = await Claim.find({
    itemId: item._id,
    _id: { $ne: item.currentApprovedClaimId },
    status: 'pending'
  });

  for (const pendingClaim of pendingClaims) {
    pendingClaim.status = 'rejected';
    pendingClaim.reviewedByUserId = adminUser._id;
    pendingClaim.reviewedAt = new Date();
    pendingClaim.reviewNote = 'Auto-rejected after handover completion';
    pendingClaim.statusHistory.push({
      status: 'rejected',
      changedAt: new Date(),
      changedByUserId: adminUser._id,
      note: 'Auto-rejected after handover completion'
    });
    await pendingClaim.save();
  }

  await resolveMatchesForItem(item._id);

  const approvedClaim = await Claim.findById(item.currentApprovedClaimId);
  if (approvedClaim) {
    await createNotification({
      recipientUserId: approvedClaim.claimantUserId,
      itemId: item._id,
      type: 'handover_completed',
      title: 'Item handover completed',
      message: `${item.name} has been marked as handed over.`,
      linkPath: `/claims`
    });
  }

  return Item.findById(item._id).populate('reportedByUserId currentApprovedClaimId');
};

export const recomputeItemMatches = async (itemId) => {
  const item = await Item.findById(itemId);
  if (!item) {
    throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  }

  await clearMatchesForItem(item._id);
  try {
    await triggerItemMatching(item);
  } catch (_error) {
    item.matchingStatus = 'failed';
    await item.save();
  }

  return {
    itemId: item._id,
    recomputed: true
  };
};

export const archiveClaimedItem = async ({ itemId, adminUser }) => {
  const item = await Item.findById(itemId);
  if (!item) {
    throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  }

  if (item.isArchived) {
    return Item.findById(item._id).populate(
      'reportedByUserId currentApprovedClaimId archivedByUserId'
    );
  }

  if (item.status !== 'claimed') {
    throw new ApiError(
      400,
      'INVALID_STATE',
      'Only claimed items can be hidden from the admin item list'
    );
  }

  item.isArchived = true;
  item.archivedAt = new Date();
  item.archivedByUserId = adminUser._id;
  await item.save();

  return Item.findById(item._id).populate(
    'reportedByUserId currentApprovedClaimId archivedByUserId'
  );
};

export const deleteItemReportByAdmin = async (itemId) => {
  const item = await Item.findById(itemId).select(
    '_id imagePath thumbnailPath'
  );
  if (!item) {
    throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  }

  const [deletedClaims, deletedMatches, deletedNotifications] = await Promise.all([
    Claim.deleteMany({ itemId: item._id }),
    Match.deleteMany({
      $or: [{ sourceItemId: item._id }, { candidateItemId: item._id }]
    }),
    Notification.deleteMany({
      $or: [{ itemId: item._id }, { linkPath: `/items/${item._id}` }]
    })
  ]);

  await Item.findByIdAndDelete(item._id);
  const deletedFiles = await deleteItemMediaFiles(item);

  return {
    itemId: item._id.toString(),
    deleted: true,
    deletedClaims: deletedClaims.deletedCount || 0,
    deletedMatches: deletedMatches.deletedCount || 0,
    deletedNotifications: deletedNotifications.deletedCount || 0,
    deletedFiles
  };
};
