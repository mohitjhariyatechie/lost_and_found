import { ApiError } from '../utils/apiError.js';

export const requireRole = (role) => (req, _res, next) => {
  if (!req.user || req.user.role !== role) {
    return next(new ApiError(403, 'FORBIDDEN', 'You do not have permission'));
  }

  return next();
};
