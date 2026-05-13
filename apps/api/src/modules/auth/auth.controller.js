import { env } from '../../config/env.js';
import { getRefreshTokenFromRequest } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiError } from '../../utils/apiError.js';
import { sendSuccess } from '../../utils/response.js';
import { loginSchema, registerSchema } from './auth.validation.js';
import {
  getCurrentUser,
  loginUser,
  refreshSession,
  registerUser,
  revokeSession
} from './auth.service.js';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: false,
  path: '/'
};

export const register = asyncHandler(async (req, res) => {
  const payload = registerSchema.parse(req.body);
  const user = await registerUser(payload);
  sendSuccess(res, { user }, {}, 201);
});

export const login = asyncHandler(async (req, res) => {
  const payload = loginSchema.parse(req.body);
  const session = await loginUser({
    ...payload,
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip
  });

  res.cookie(env.refreshCookieName, session.refreshToken, cookieOptions);
  sendSuccess(res, {
    accessToken: session.accessToken,
    user: session.user
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const refreshToken = getRefreshTokenFromRequest(req);
  if (!refreshToken) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Missing refresh token');
  }

  const session = await refreshSession(refreshToken);
  sendSuccess(res, session);
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = getRefreshTokenFromRequest(req);
  if (refreshToken) {
    await revokeSession(refreshToken);
  }

  res.clearCookie(env.refreshCookieName, cookieOptions);
  sendSuccess(res, { loggedOut: true });
});

export const me = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user._id);
  sendSuccess(res, user);
});
