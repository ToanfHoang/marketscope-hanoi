import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { EntityType } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number | null | undefined, digits = 0): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'Chưa có dữ liệu';
  }
  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatPercent(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  return `${formatNumber(value, digits)}%`;
}

export function entityTypeLabel(type: EntityType): string {
  switch (type) {
    case 'registered_enterprise':
      return 'Doanh nghiệp đăng ký';
    case 'branch':
      return 'Chi nhánh / VPĐD';
    case 'store':
      return 'Cửa hàng';
    case 'business_location':
      return 'Địa điểm kinh doanh (OSM)';
  }
}

/**
 * Xuất mảng object ra file CSV hỗ trợ tiếng Việt (UTF-8 BOM)
 * để mở trực tiếp trong Microsoft Excel không bị lỗi font.
 */
export function exportToCsv(filename: string, headers: { key: string; label: string }[], rows: Record<string, unknown>[]) {
  const escapeCell = (val: unknown) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.map((h) => escapeCell(h.label)).join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h.key])).join(',')),
  ];

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Tính khoảng cách trắc địa (Haversine, đơn vị mét) giữa 2 tọa độ WGS84.
 * Dùng cho bản mô phỏng Phase 2; ở Phase 5 sẽ thay bằng PostGIS ST_DWithin(::geography).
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
