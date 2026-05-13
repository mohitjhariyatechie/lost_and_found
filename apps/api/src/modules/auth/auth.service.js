import { Session } from '../../models/session.model.js';
import { User } from '../../models/user.model.js';
import { ApiError } from '../../utils/apiError.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import {
  hashRefreshToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken
} from '../../utils/jwt.js';

const sanitizeUser = (user) => ({
  id: user._id,
  role: user.role,
  fullName: user.fullName,
  rollNumber: user.rollNumber,
  branch: user.branch,
  year: user.year,
  email: user.email,
  phoneNumber: user.phoneNumber
});

export const registerUser = async (payload) => {
  const existingUser = await User.findOne({
    $or: [{ rollNumber: payload.rollNumber }, { email: payload.email.toLowerCase() }]
  });

  if (existingUser) {
    throw new ApiError(409, 'CONFLICT', 'User already exists');
  }

  const passwordHash = await hashPassword(payload.password);
  const user = await User.create({
    ...payload,
    email: payload.email.toLowerCase(),
    passwordHash
  });

  return sanitizeUser(user);
};

export const loginUser = async ({ rollNumber, password, userAgent, ipAddress }) => {
  const user = await User.findOne({ rollNumber });

  if (!user) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Invalid credentials');
  }

  const isValidPassword = await verifyPassword(password, user.passwordHash);
  if (!isValidPassword) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Invalid credentials');
  }

  const session = await Session.create({
    userId: user._id,
    refreshTokenHash: 'pending',
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    userAgent,
    ipAddress
  });

  const refreshToken = signRefreshToken(user, session._id);
  session.refreshTokenHash = hashRefreshToken(refreshToken);
  await session.save();

  return {
    accessToken: signAccessToken(user),
    refreshToken,
    user: sanitizeUser(user)
  };
};

export const refreshSession = async (refreshToken) => {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (_error) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Refresh token is invalid');
  }

  const session = await Session.findById(payload.sid);
  if (!session || session.revokedAt || session.expiresAt < new Date()) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Refresh session is invalid');
  }

  if (session.refreshTokenHash !== hashRefreshToken(refreshToken)) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Refresh token is invalid');
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new ApiError(401, 'UNAUTHORIZED', 'User no longer exists');
  }

  return {
    accessToken: signAccessToken(user),
    user: sanitizeUser(user)
  };
};

export const revokeSession = async (refreshToken) => {
  try {
    const payload = verifyRefreshToken(refreshToken);
    await Session.findByIdAndUpdate(payload.sid, {
      revokedAt: new Date()
    });
  } catch (_error) {
    return null;
  }

  return null;
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'NOT_FOUND', 'User not found');
  }

  return sanitizeUser(user);
};
