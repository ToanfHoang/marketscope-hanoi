-- =====================================================================
-- 001_extensions.sql – Bật PostGIS
-- PostGIS bổ sung kiểu dữ liệu geometry/geography và các hàm không gian
-- (ST_Contains, ST_Distance, ST_Area...) cho PostgreSQL.
-- =====================================================================
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pg_trgm;   -- tìm kiếm gần đúng theo tên (LIKE/ILIKE nhanh hơn)
CREATE EXTENSION IF NOT EXISTS unaccent;  -- tìm "cau giay" ra "Cầu Giấy"
