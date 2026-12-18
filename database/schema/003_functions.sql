-- =====================================================================
-- 003_functions.sql – Hàm & trigger không gian
-- =====================================================================

-- ---------------------------------------------------------------------
-- (1) Tự tính các thuộc tính hình học khi thêm/sửa polygon xã/phường
--   ST_MakeValid   : sửa polygon lỗi (tự cắt nhau...) trước khi tính toán
--   ST_Transform   : đổi từ độ (4326) sang mét (UTM 48N – 32648) để tính diện tích
--   ST_Area        : diện tích (m²) -> chia 1e6 ra km²
--   ST_PointOnSurface : điểm luôn nằm TRONG polygon (centroid có thể rơi ra ngoài
--                       với hình lõm) -> dùng làm vị trí đặt nhãn tên phường
--   ST_SimplifyPreserveTopology : giảm số đỉnh (~11 m) để gửi lên bản đồ nhẹ hơn
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION trg_admin_unit_geom() RETURNS trigger AS $$
BEGIN
    IF NEW.geom IS NOT NULL THEN
        NEW.geom              := ST_Multi(ST_CollectionExtract(ST_MakeValid(NEW.geom), 3));
        NEW.area_km2_computed := ROUND((ST_Area(ST_Transform(NEW.geom, 32648)) / 1e6)::numeric, 3);
        NEW.centroid          := ST_PointOnSurface(NEW.geom);
        NEW.geom_simplified   := ST_Multi(ST_SimplifyPreserveTopology(NEW.geom, 0.0001));
    END IF;
    NEW.updated_at := now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER admin_unit_geom_biu
BEFORE INSERT OR UPDATE OF geom ON administrative_units
FOR EACH ROW EXECUTE FUNCTION trg_admin_unit_geom();

-- ---------------------------------------------------------------------
-- (2) SPATIAL JOIN cho MỘT điểm: điểm (lng, lat) thuộc xã/phường nào?
--   Bước 1: ST_Intersects lọc nhanh nhờ chỉ mục GIST (so khung bao trước)
--   Bước 2: ưu tiên ST_Contains (điểm nằm hẳn bên trong); điểm nằm đúng
--           trên đường ranh giới chung thì chọn đơn vị có id nhỏ hơn
--           để kết quả luôn cố định.
--   Trả về NULL nếu điểm nằm ngoài toàn bộ 126 polygon (ngoài Hà Nội).
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION find_admin_unit(p_geom geometry) RETURNS INT AS $$
    SELECT a.id
    FROM administrative_units a
    WHERE a.geom IS NOT NULL
      AND ST_Intersects(a.geom, p_geom)
    ORDER BY ST_Contains(a.geom, p_geom) DESC, a.id
    LIMIT 1;
$$ LANGUAGE sql STABLE;

-- Trigger: mỗi khi thêm POI/doanh nghiệp có tọa độ -> tự gán admin_unit_id
CREATE OR REPLACE FUNCTION trg_assign_admin_unit() RETURNS trigger AS $$
BEGIN
    IF NEW.geom IS NOT NULL AND (TG_OP = 'INSERT' OR NEW.geom IS DISTINCT FROM OLD.geom) THEN
        NEW.admin_unit_id := find_admin_unit(NEW.geom);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER pois_assign_admin_biu
BEFORE INSERT OR UPDATE OF geom ON pois
FOR EACH ROW EXECUTE FUNCTION trg_assign_admin_unit();

CREATE TRIGGER businesses_assign_admin_biu
BEFORE INSERT OR UPDATE OF geom ON businesses
FOR EACH ROW EXECUTE FUNCTION trg_assign_admin_unit();

-- ---------------------------------------------------------------------
-- (3) SPATIAL JOIN hàng loạt – chạy lại sau khi cập nhật ranh giới.
--   Dùng UPDATE ... FROM với ST_Contains: PostGIS dùng chỉ mục GIST nên
--   gán hàng chục nghìn điểm chỉ mất vài giây.
--   Trả về số bản ghi đã gán và số bản ghi nằm ngoài ranh giới.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION reassign_admin_units()
RETURNS TABLE (dataset TEXT, assigned BIGINT, outside BIGINT) AS $$
BEGIN
    UPDATE pois SET admin_unit_id = NULL;
    UPDATE pois p SET admin_unit_id = a.id
    FROM administrative_units a
    WHERE ST_Contains(a.geom, p.geom);
    -- điểm nằm đúng trên ranh giới (ST_Contains = false ở cả 2 phía)
    UPDATE pois p SET admin_unit_id = find_admin_unit(p.geom)
    WHERE p.admin_unit_id IS NULL;

    UPDATE businesses SET admin_unit_id = NULL WHERE geom IS NOT NULL;
    UPDATE businesses b SET admin_unit_id = a.id
    FROM administrative_units a
    WHERE b.geom IS NOT NULL AND ST_Contains(a.geom, b.geom);
    UPDATE businesses b SET admin_unit_id = find_admin_unit(b.geom)
    WHERE b.geom IS NOT NULL AND b.admin_unit_id IS NULL;

    -- Đường: gán theo một điểm nằm trên đoạn đường
    UPDATE roads r SET admin_unit_id = find_admin_unit(ST_PointOnSurface(r.geom));

    RETURN QUERY
      SELECT 'pois', COUNT(*) FILTER (WHERE admin_unit_id IS NOT NULL),
                     COUNT(*) FILTER (WHERE admin_unit_id IS NULL) FROM pois
      UNION ALL
      SELECT 'businesses', COUNT(*) FILTER (WHERE admin_unit_id IS NOT NULL),
                           COUNT(*) FILTER (WHERE admin_unit_id IS NULL AND geom IS NOT NULL) FROM businesses
      UNION ALL
      SELECT 'roads', COUNT(*) FILTER (WHERE admin_unit_id IS NOT NULL),
                      COUNT(*) FILTER (WHERE admin_unit_id IS NULL) FROM roads;
END;
$$ LANGUAGE plpgsql;

-- ---------------------------------------------------------------------
-- (4) Phân tích vùng xung quanh: đếm POI theo nhóm trong bán kính (mét)
--   Ép kiểu ::geography để ST_DWithin / ST_Distance tính bằng MÉT trên
--   mặt cầu Trái Đất (chính xác, không phải ước lượng bằng mắt).
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION nearby_poi_counts(p_lng DOUBLE PRECISION, p_lat DOUBLE PRECISION, p_radius_m INT)
RETURNS TABLE (category_code VARCHAR, category_name VARCHAR, poi_count BIGINT) AS $$
    SELECT c.code, c.name_vi, COUNT(p.id)
    FROM poi_categories c
    LEFT JOIN pois p
      ON p.category_id = c.id
     AND ST_DWithin(p.geom::geography,
                    ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography,
                    p_radius_m)
    GROUP BY c.code, c.name_vi, c.sort_order
    ORDER BY c.sort_order;
$$ LANGUAGE sql STABLE;
