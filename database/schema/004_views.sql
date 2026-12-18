-- =====================================================================
-- 004_views.sql – View thống kê dùng chung cho Dashboard / Analytics
-- =====================================================================

-- Số liệu dân số MỚI NHẤT của từng xã/phường (mỗi đơn vị 1 dòng)
CREATE OR REPLACE VIEW v_latest_population AS
SELECT DISTINCT ON (ps.admin_unit_id)
       ps.admin_unit_id, ps.population, ps.stat_year, ps.area_km2,
       ps.is_estimated, ps.method, ps.source_id, ps.is_demo
FROM population_statistics ps
ORDER BY ps.admin_unit_id, ps.stat_year DESC, ps.is_estimated ASC;

-- Bảng chỉ số tổng hợp cho 126 xã/phường
--   Mật độ dân số = Dân số / Diện tích (km²)
--   Diện tích ưu tiên: cùng nguồn với dân số -> văn bản chính thức -> tính từ polygon
--   NULLIF(...,0) tránh chia cho 0; thiếu dữ liệu -> NULL (không biến thành 0)
CREATE OR REPLACE VIEW v_admin_unit_stats AS
WITH poi_cnt AS (
    SELECT admin_unit_id, COUNT(*) AS poi_count FROM pois
    WHERE admin_unit_id IS NOT NULL GROUP BY admin_unit_id
), biz_cnt AS (
    SELECT admin_unit_id, COUNT(*) AS business_count FROM businesses
    WHERE admin_unit_id IS NOT NULL GROUP BY admin_unit_id
)
SELECT a.id, a.code, a.name, a.short_name, a.unit_type,
       COALESCE(lp.area_km2, a.area_km2_official, a.area_km2_computed) AS area_km2,
       CASE WHEN lp.area_km2 IS NOT NULL THEN 'population_source'
            WHEN a.area_km2_official IS NOT NULL THEN 'official'
            WHEN a.area_km2_computed IS NOT NULL THEN 'computed_from_polygon'
       END AS area_basis,
       lp.population, lp.stat_year AS population_year, lp.is_estimated AS population_is_estimated,
       ROUND(lp.population / NULLIF(COALESCE(lp.area_km2, a.area_km2_official, a.area_km2_computed), 0), 1)
           AS population_density,
       COALESCE(pc.poi_count, 0)      AS poi_count,
       COALESCE(bc.business_count, 0) AS business_count,
       ROUND(COALESCE(pc.poi_count, 0)
             / NULLIF(COALESCE(lp.area_km2, a.area_km2_official, a.area_km2_computed), 0), 2) AS poi_density,
       ROUND(COALESCE(bc.business_count, 0)
             / NULLIF(COALESCE(lp.area_km2, a.area_km2_official, a.area_km2_computed), 0), 2) AS business_density,
       (a.is_demo OR COALESCE(lp.is_demo, false)) AS is_demo
FROM administrative_units a
LEFT JOIN v_latest_population lp ON lp.admin_unit_id = a.id
LEFT JOIN poi_cnt pc ON pc.admin_unit_id = a.id
LEFT JOIN biz_cnt bc ON bc.admin_unit_id = a.id;

-- Báo cáo chất lượng dữ liệu (Module 7)
CREATE OR REPLACE VIEW v_data_quality AS
SELECT 'administrative_units' AS dataset, COUNT(*) AS total,
       COUNT(*) FILTER (WHERE geom IS NULL) AS missing_geometry,
       COUNT(*) FILTER (WHERE geom IS NOT NULL AND NOT ST_IsValid(geom)) AS invalid_geometry,
       0::bigint AS outside_hanoi,
       COUNT(*) FILTER (WHERE source_id IS NULL) AS missing_source,
       0::bigint AS duplicates
FROM administrative_units
UNION ALL
SELECT 'pois', COUNT(*), 0, 0,
       COUNT(*) FILTER (WHERE admin_unit_id IS NULL),
       0,
       (SELECT COUNT(*) FROM (
            SELECT 1 FROM pois GROUP BY lower(name), subcategory, ST_SnapToGrid(geom, 0.0002)
            HAVING COUNT(*) > 1 AND lower(name) IS NOT NULL) d)   -- trùng tên + loại trong ô ~20 m
FROM pois
UNION ALL
SELECT 'businesses', COUNT(*),
       COUNT(*) FILTER (WHERE geom IS NULL), 0,
       COUNT(*) FILTER (WHERE geom IS NOT NULL AND admin_unit_id IS NULL),
       0,
       (SELECT COUNT(*) FROM (
            SELECT 1 FROM businesses GROUP BY lower(name), ST_SnapToGrid(geom, 0.0002)
            HAVING COUNT(*) > 1) d)
FROM businesses
UNION ALL
SELECT 'roads', COUNT(*), 0,
       COUNT(*) FILTER (WHERE NOT ST_IsValid(geom)),
       COUNT(*) FILTER (WHERE admin_unit_id IS NULL), 0, 0
FROM roads
UNION ALL
SELECT 'population_statistics', COUNT(*), 0, 0, 0, 0,
       (SELECT COUNT(*) FROM (SELECT 1 FROM population_statistics
            GROUP BY admin_unit_id, stat_year HAVING COUNT(*) > 1) d)
FROM population_statistics;
