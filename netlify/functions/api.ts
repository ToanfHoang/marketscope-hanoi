import serverless from 'serverless-http';
import { createApp } from '../../backend/dist/app.js';

/**
 * Netlify Function bọc toàn bộ ứng dụng Express Backend của MarketScope.
 * Nhờ `netlify.toml`, mọi request `/api/*` trên domain Netlify được chuyển trực tiếp vào đây.
 */
const app = createApp();
export const handler = serverless(app);
