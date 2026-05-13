import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/apiError.js';

const ensureDir = (targetDir) => {
  fs.mkdirSync(targetDir, { recursive: true });
};

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    const now = new Date();
    const targetDir = path.join(
      env.mediaRoot,
      String(now.getFullYear()),
      String(now.getMonth() + 1).padStart(2, '0')
    );
    ensureDir(targetDir);
    callback(null, targetDir);
  },
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    callback(null, `${Date.now()}-${crypto.randomUUID()}${extension}`);
  }
});

const fileFilter = (_req, file, callback) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp'
  ];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    callback(new ApiError(400, 'VALIDATION_ERROR', 'Unsupported image type'));
    return;
  }

  callback(null, true);
};

export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter
});
