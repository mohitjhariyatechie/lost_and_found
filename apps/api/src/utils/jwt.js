import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const signAccessToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtAccessSecret, {
    expiresIn: `${env.accessTokenTtlMinutes}m`
  });

export const signRefreshToken = (user, sessionId) =>
  jwt.sign(
    { sub: user._id.toString(), sid: sessionId.toString() },
    env.jwtRefreshSecret,
    {
      expiresIn: `${env.refreshTokenTtlDays}d`
    }
  );

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwtAccessSecret);

export const verifyRefreshToken = (token) =>
  jwt.verify(token, env.jwtRefreshSecret);

export const hashRefreshToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');
