import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import { createClaimSchema } from './claims.validation.js';
import { createClaim, getClaimById, listClaimsForUser } from './claims.service.js';

export const createClaimHandler = asyncHandler(async (req, res) => {
  const payload = createClaimSchema.parse(req.body);
  const claim = await createClaim({
    itemId: req.params.itemId,
    payload,
    user: req.user
  });

  sendSuccess(res, claim, {}, 201);
});

export const getMyClaimsHandler = asyncHandler(async (req, res) => {
  const claims = await listClaimsForUser(req.user._id);
  sendSuccess(res, claims);
});

export const getClaimHandler = asyncHandler(async (req, res) => {
  const claim = await getClaimById(req.params.claimId, req.user);
  sendSuccess(res, claim);
});
