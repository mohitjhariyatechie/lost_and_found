import { Claim } from '../../models/claim.model.js';
import { Item } from '../../models/item.model.js';
import { User } from '../../models/user.model.js';
import { ApiError } from '../../utils/apiError.js';
import { convertMatchesForItemToClaim } from '../matches/matches.service.js';
import { createNotification } from '../notifications/notifications.service.js';

const buildClaimStatusEntry = (status, changedByUserId, note) => ({
  status,
  changedAt: new Date(),
  changedByUserId,
  note
});

const buildItemStatusEntry = (status, changedByUserId, note) => ({
  status,
  changedAt: new Date(),
  changedByUserId,
  note
});

export const createClaim = async ({ itemId, payload, user }) => {
  const item = await Item.findById(itemId);
  if (!item) {
    throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  }
  if (item.type !== 'found') {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Claims can only be submitted on found items');
  }
  if (item.status === 'claimed') {
    throw new ApiError(400, 'INVALID_STATE', 'This item has already been claimed');
  }

  const claim = await Claim.create({
    itemId,
    claimantUserId: user._id,
    ...payload,
    status: 'pending',
    statusHistory: [buildClaimStatusEntry('pending', user._id, 'Claim created')]
  });

  item.status = 'under_review';
  item.statusHistory.push(
    buildItemStatusEntry('under_review', user._id, 'Claim submitted for item')
  );
  await item.save();

  await convertMatchesForItemToClaim(item._id);

  const adminUsers = await User.find({ role: 'admin' }).select('_id');
  await Promise.all(
    adminUsers.map((adminUser) =>
      createNotification({
        recipientUserId: adminUser._id,
        itemId: item._id,
        type: 'claim_submitted',
        title: 'Claim submitted',
        message: `A claim was submitted for ${item.name}.`,
        linkPath: `/admin/claims`
      })
    )
  );

  return Claim.findById(claim._id).populate('claimantUserId itemId');
};

export const listClaimsForUser = async (userId) =>
  Claim.find({ claimantUserId: userId })
    .populate('itemId')
    .sort({ createdAt: -1 });

export const getClaimById = async (claimId, user) => {
  const claim = await Claim.findById(claimId).populate('claimantUserId itemId reviewedByUserId');
  if (!claim) {
    throw new ApiError(404, 'NOT_FOUND', 'Claim not found');
  }

  const isAdmin = user.role === 'admin';
  const isOwner = claim.claimantUserId._id.toString() === user._id.toString();
  if (!isAdmin && !isOwner) {
    throw new ApiError(403, 'FORBIDDEN', 'You cannot view this claim');
  }

  return claim;
};

export const approveClaim = async ({ claimId, adminUser, note }) => {
  const claim = await Claim.findById(claimId);
  if (!claim) {
    throw new ApiError(404, 'NOT_FOUND', 'Claim not found');
  }
  if (claim.status !== 'pending') {
    throw new ApiError(400, 'INVALID_STATE', 'Only pending claims can be approved');
  }

  const item = await Item.findById(claim.itemId);
  if (!item) {
    throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  }

  claim.status = 'approved';
  claim.reviewedByUserId = adminUser._id;
  claim.reviewNote = note || 'Claim approved';
  claim.reviewedAt = new Date();
  claim.statusHistory.push(
    buildClaimStatusEntry('approved', adminUser._id, note || 'Claim approved')
  );
  await claim.save();

  item.currentApprovedClaimId = claim._id;
  item.status = 'under_review';
  item.statusHistory.push(
    buildItemStatusEntry('under_review', adminUser._id, 'Claim approved, awaiting handover')
  );
  await item.save();

  await createNotification({
    recipientUserId: claim.claimantUserId,
    itemId: item._id,
    type: 'claim_approved',
    title: 'Claim approved',
    message: `Your claim for ${item.name} has been approved. Visit the office for pickup.`,
    linkPath: `/claims`
  });

  return Claim.findById(claim._id).populate('claimantUserId itemId reviewedByUserId');
};

export const rejectClaim = async ({ claimId, adminUser, reason }) => {
  const claim = await Claim.findById(claimId);
  if (!claim) {
    throw new ApiError(404, 'NOT_FOUND', 'Claim not found');
  }
  if (claim.status !== 'pending') {
    throw new ApiError(400, 'INVALID_STATE', 'Only pending claims can be rejected');
  }

  const item = await Item.findById(claim.itemId);
  if (!item) {
    throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  }

  claim.status = 'rejected';
  claim.reviewedByUserId = adminUser._id;
  claim.reviewNote = reason || 'Claim rejected';
  claim.reviewedAt = new Date();
  claim.statusHistory.push(
    buildClaimStatusEntry('rejected', adminUser._id, reason || 'Claim rejected')
  );
  await claim.save();

  const pendingClaims = await Claim.countDocuments({
    itemId: item._id,
    status: 'pending'
  });

  if (!item.currentApprovedClaimId && pendingClaims === 0) {
    item.status = 'open';
    item.statusHistory.push(
      buildItemStatusEntry('open', adminUser._id, 'All claims rejected, item reopened')
    );
    await item.save();
  }

  await createNotification({
    recipientUserId: claim.claimantUserId,
    itemId: item._id,
    type: 'claim_rejected',
    title: 'Claim rejected',
    message: `Your claim for ${item.name} was rejected.`,
    linkPath: `/claims`
  });

  return Claim.findById(claim._id).populate('claimantUserId itemId reviewedByUserId');
};
