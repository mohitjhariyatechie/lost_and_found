import { User } from '../models/user.model.js';
import { env } from '../config/env.js';
import { verifyAccessToken } from '../utils/jwt.js';
import { ApiError } from '../utils/apiError.js';

export const requireAuth = async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new ApiError(401, 'UNAUTHORIZED', 'Missing access token'));
  }

  try {
    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);

    if (!user) {
      throw new ApiError(401, 'UNAUTHORIZED', 'User session is invalid');
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }

    return next(new ApiError(401, 'UNAUTHORIZED', 'Access token is invalid'));
  }
};

export const getRefreshTokenFromRequest = (req) =>
  req.cookies?.[env.refreshCookieName];
