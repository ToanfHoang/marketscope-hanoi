import { Pool } from 'pg';
import { ENV } from './env.js';

/**
 * Kết nối PostgreSQL + PostGIS qua thư viện `pg` (node-postgres).
 * Nếu PostgreSQL chưa được cài đặt/khởi chạy, hệ thống ghi nhận trạng thái
 * `postgisAvailable = false` và tự động đọc từ 6 tập dữ liệu thật tại `data/processed/`
 * để API vẫn vận hành bình thường mà không bị crash.
 */
let pool: Pool | null = null;
let postgisAvailable = false;

export async function initDatabase(): Promise<boolean> {
  if (!ENV.DATABASE_URL || ENV.DATABASE_URL.includes('CHANGE_ME')) {
    postgisAvailable = false;
    return false;
  }

  try {
    pool = new Pool({
      connectionString: ENV.DATABASE_URL,
      connectionTimeoutMillis: 3000,
    });
    const res = await pool.query('SELECT postgis_version() AS ver');
    postgisAvailable = Boolean(res.rows[0]?.ver);
    console.log(`[DB] Đã kết nối PostgreSQL + PostGIS (${res.rows[0]?.ver}).`);
    return postgisAvailable;
  } catch (err) {
    console.warn(
      `[DB] Chưa kết nối được PostgreSQL (${err instanceof Error ? err.message : 'unknown'}). Chuyển sang chế độ đọc dữ liệu thật từ data/processed/.`
    );
    postgisAvailable = false;
    await pool?.end().catch(() => {});
    pool = null;
    return false;
  }
}

export function getPool(): Pool | null {
  return postgisAvailable ? pool : null;
}

export function isPostgisAvailable(): boolean {
  return postgisAvailable;
}
