import { getPool } from '../config/db.js';
import type { Bbox } from '../utils/response.js';

/**
 * Tầng truy vấn PostGIS trực tiếp bằng SQL thuần (`pg`).
 * Tự động được sử dụng khi PostgreSQL + PostGIS đã cài đặt và kết nối thành công.
 */
export const postgisRepo = {
  async queryAdminUnitsStats() {
    const pool = getPool();
    if (!pool) return null;
    const { rows } = await pool.query(`
      SELECT s.*, ST_AsGeoJSON(a.geom_simplified)::json AS geometry,
             ST_X(a.centroid) AS center_lng, ST_Y(a.centroid) AS center_lat,
             a.legal_basis, a.effective_date
      FROM v_admin_unit_stats s
      JOIN administrative_units a ON a.id = s.id
      ORDER BY s.code
    `);
    return rows;
  },

  async queryNearbyPois(lng: number, lat: number, radiusM: number) {
    const pool = getPool();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT * FROM nearby_poi_counts($1, $2, $3)`,
      [lng, lat, radiusM]
    );
    return rows;
  },

  async queryPoisInBbox(bbox: Bbox, limit = 2000) {
    const pool = getPool();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT p.id, p.name, c.code AS category_code, c.name_vi AS category_name,
              p.subcategory, p.address, p.latitude AS lat, p.longitude AS lng,
              p.admin_unit_id, a.name AS admin_unit_name, p.collected_at
       FROM pois p
       JOIN poi_categories c ON c.id = p.category_id
       LEFT JOIN administrative_units a ON a.id = p.admin_unit_id
       WHERE p.geom && ST_MakeEnvelope($1, $2, $3, $4, 4326)
       LIMIT $5`,
      [bbox.minLng, bbox.minLat, bbox.maxLng, bbox.maxLat, limit]
    );
    return rows;
  },

  async queryDataQuality() {
    const pool = getPool();
    if (!pool) return null;
    const { rows } = await pool.query(`SELECT * FROM v_data_quality`);
    return rows;
  },
};
