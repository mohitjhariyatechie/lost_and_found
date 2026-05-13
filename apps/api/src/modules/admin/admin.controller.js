import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import { reviewClaimSchema } from '../claims/claims.validation.js';
import {
  archiveClaimedItem,
  approveClaimByAdmin,
  confirmItemHandover,
  deleteItemReportByAdmin,
  getDashboardMetrics,
  listAdminClaims,
  listAdminItems,
  recomputeItemMatches,
  rejectClaimByAdmin
} from './admin.service.js';

export const getDashboardHandler = asyncHandler(async (_req, res) => {
  const metrics = await getDashboardMetrics();
  sendSuccess(res, metrics);
});

export const getAdminItemsHandler = asyncHandler(async (req, res) => {
  const result = await listAdminItems(req.query);
  sendSuccess(res, result.items, result.meta);
});

export const getAdminClaimsHandler = asyncHandler(async (req, res) => {
  const claims = await listAdminClaims(req.query);
  sendSuccess(res, claims);
});

export const approveClaimHandler = asyncHandler(async (req, res) => {
  const payload = reviewClaimSchema.parse(req.body);
  const claim = await approveClaimByAdmin({
    claimId: req.params.claimId,
    adminUser: req.user,
    note: payload.note
  });

  sendSuccess(res, claim);
});

export const rejectClaimHandler = asyncHandler(async (req, res) => {
  const payload = reviewClaimSchema.parse(req.body);
  const claim = await rejectClaimByAdmin({
    claimId: req.params.claimId,
    adminUser: req.user,
    reason: payload.reason || payload.note
  });

  sendSuccess(res, claim);
});

export const handoverItemHandler = asyncHandler(async (req, res) => {
  const payload = reviewClaimSchema.parse(req.body);
  const item = await confirmItemHandover({
    itemId: req.params.itemId,
    adminUser: req.user,
    note: payload.note
  });

  sendSuccess(res, item);
});

export const recomputeMatchesHandler = asyncHandler(async (req, res) => {
  const result = await recomputeItemMatches(req.params.itemId);
  sendSuccess(res, result);
});

export const archiveItemHandler = asyncHandler(async (req, res) => {
  const item = await archiveClaimedItem({
    itemId: req.params.itemId,
    adminUser: req.user
  });

  sendSuccess(res, item);
});

export const deleteItemHandler = asyncHandler(async (req, res) => {
  const result = await deleteItemReportByAdmin(req.params.itemId);
  sendSuccess(res, result);
});
