import cors from 'cors';
import express from 'express';
import { initDatabase } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import { fileDataStore } from './repositories/fileDataStore.js';
import { apiRouter } from './routes/api.js';
import { sendError } from './utils/response.js';

let initialized = false;

export async function ensureInitialized(): Promise<void> {
  if (initialized) return;
  fileDataStore.load();
  await initDatabase();
  initialized = true;
}

/**
 * Tạo Express app dùng chung cho cả máy chủ cục bộ (`src/index.ts`)
 * và Netlify Function (`netlify/functions/api.ts`).
 */
export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '5mb' }));

  // Đảm bảo dữ liệu thật đã được nạp trước mọi request (phù hợp serverless cold-start)
  app.use(async (_req, _res, next) => {
    try {
      await ensureInitialized();
      next();
    } catch (err) {
      next(err);
    }
  });

  // Hỗ trợ đồng thời đường dẫn `/api/*` (local), `/.netlify/functions/api/*` và `/*` (Netlify redirect)
  app.use('/api', apiRouter);
  app.use('/.netlify/functions/api', apiRouter);
  app.use('/', apiRouter);

  app.use((_req, res) => {
    sendError(res, 404, 'NOT_FOUND', 'Endpoint không tồn tại.');
  });

  app.use(errorHandler);
  return app;
}
