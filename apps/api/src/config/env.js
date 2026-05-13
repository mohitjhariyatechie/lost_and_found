import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { z } from 'zod';

const configDirectory = path.dirname(fileURLToPath(import.meta.url));
const apiRoot = path.resolve(configDirectory, '..', '..');

dotenv.config({
  path: path.join(apiRoot, '.env')
});

const envSchema = z.object({
  PORT: z.string().default('4000'),
  WEB_APP_URL: z.string().default('http://localhost:5173'),
  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/khojai'),
  JWT_ACCESS_SECRET: z.string().min(8),
  JWT_REFRESH_SECRET: z.string().min(8),
  ACCESS_TOKEN_TTL_MINUTES: z.string().default('15'),
  REFRESH_TOKEN_TTL_DAYS: z.string().default('7'),
  MEDIA_ROOT: z.string().default('../../storage/items'),
  AI_SERVICE_BASE_URL: z.string().default('http://127.0.0.1:8000'),
  REFRESH_COOKIE_NAME: z.string().default('khojai_refresh_token'),
  ADMIN_FULL_NAME: z.string().default('KhojAI Admin'),
  ADMIN_ROLL_NUMBER: z.string().default('ADMIN001'),
  ADMIN_BRANCH: z.string().default('IT'),
  ADMIN_YEAR: z.string().default('4'),
  ADMIN_EMAIL: z.string().default('admin@khojai.local'),
  ADMIN_PHONE_NUMBER: z.string().default('9999999999'),
  ADMIN_PASSWORD: z.string().default('Admin12345')
});

const parsed = envSchema.parse(process.env);
const rootMediaPath = path.resolve(apiRoot, parsed.MEDIA_ROOT);
const webAppUrls = parsed.WEB_APP_URL.split(',')
  .map((value) => value.trim())
  .filter(Boolean);

export const env = {
  port: Number(parsed.PORT),
  webAppUrl: webAppUrls[0] || 'http://localhost:5173',
  webAppUrls,
  mongoUri: parsed.MONGODB_URI,
  jwtAccessSecret: parsed.JWT_ACCESS_SECRET,
  jwtRefreshSecret: parsed.JWT_REFRESH_SECRET,
  accessTokenTtlMinutes: Number(parsed.ACCESS_TOKEN_TTL_MINUTES),
  refreshTokenTtlDays: Number(parsed.REFRESH_TOKEN_TTL_DAYS),
  mediaRoot: rootMediaPath,
  aiServiceBaseUrl: parsed.AI_SERVICE_BASE_URL,
  refreshCookieName: parsed.REFRESH_COOKIE_NAME,
  adminSeed: {
    fullName: parsed.ADMIN_FULL_NAME,
    rollNumber: parsed.ADMIN_ROLL_NUMBER,
    branch: parsed.ADMIN_BRANCH,
    year: Number(parsed.ADMIN_YEAR),
    email: parsed.ADMIN_EMAIL,
    phoneNumber: parsed.ADMIN_PHONE_NUMBER,
    password: parsed.ADMIN_PASSWORD
  }
};
