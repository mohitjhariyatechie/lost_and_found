import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import path from 'node:path';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFound.js';
import { createRouter } from './routes.js';

const isAllowedLocalOrigin = (origin) => {
  if (!origin) {
    return true;
  }

  try {
    const parsedOrigin = new URL(origin);
    return (
      parsedOrigin.protocol === 'http:' &&
      ['localhost', '127.0.0.1'].includes(parsedOrigin.hostname)
    );
  } catch (_error) {
    return false;
  }
};

export const createApp = () => {
  const app = express();
  const allowedOrigins = new Set(env.webAppUrls);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin) || isAllowedLocalOrigin(origin)) {
          callback(null, true);
          return;
        }

        callback(new Error(`Origin ${origin} is not allowed by CORS`));
      },
      credentials: true
    })
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(
    '/media',
    express.static(path.resolve(env.mediaRoot), {
      fallthrough: true
    })
  );

  app.get('/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok'
      }
    });
  });

  app.use('/api/v1', createRouter());
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
