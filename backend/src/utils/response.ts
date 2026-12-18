import type { Response } from 'express';

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  isDemo?: boolean;
  storageMode?: 'postgis' | 'local_real_files';
  updatedAt?: string;
}

export function sendSuccess<T>(res: Response, data: T, meta?: ApiMeta, status = 200) {
  return res.status(status).json({
    success: true,
    data,
    ...(meta ? { meta } : {}),
  });
}

export function sendError(
  res: Response,
  status: number,
  code: string,
  message: string,
  details?: unknown
) {
  return res.status(status).json({
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  });
}

export interface Bbox {
  minLng: number;
  minLat: number;
  maxLng: number;
  maxLat: number;
}

export function parseBbox(raw: unknown): Bbox | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const parts = raw.split(',').map((s) => Number(s.trim()));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return null;
  const [minLng, minLat, maxLng, maxLat] = parts;
  if (minLng >= maxLng || minLat >= maxLat) return null;
  return { minLng, minLat, maxLng, maxLat };
}

export function parsePagination(query: Record<string, unknown>, defaultLimit = 50, maxLimit = 200) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number(query.limit) || defaultLimit));
  return { page, limit, offset: (page - 1) * limit };
}

/**
 * Khoảng cách trắc địa Haversine (mét) giữa 2 tọa độ WGS84.
 * Dùng khi chạy trên dữ liệu file cục bộ; khi có PostgreSQL sẽ dùng PostGIS `ST_DWithin(::geography)`.
 */
export function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function toCsvString(headers: { key: string; label: string }[], rows: Record<string, unknown>[]): string {
  const escapeCell = (val: unknown) => {
    const str = val === null || val === undefined ? '' : String(val);
    return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const lines = [
    headers.map((h) => escapeCell(h.label)).join(','),
    ...rows.map((r) => headers.map((h) => escapeCell(r[h.key])).join(',')),
  ];
  return '\uFEFF' + lines.join('\r\n');
}
