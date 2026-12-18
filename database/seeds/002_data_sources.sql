-- =====================================================================
-- seeds/002_data_sources.sql – Khai báo nguồn dữ liệu dự kiến.
-- collected_at để NULL: chỉ điền khi pipeline (Phase 4) thực sự tải dữ liệu.
-- =====================================================================

INSERT INTO data_sources (code, name, url, data_type, publisher, license, limitations, description) VALUES
 ('nq1656',
  'Nghị quyết 1656/NQ-UBTVQH15 về sắp xếp ĐVHC cấp xã của thành phố Hà Nội năm 2025',
  'https://chinhphu.vn', 'boundary', 'Ủy ban Thường vụ Quốc hội',
  'Văn bản quy phạm pháp luật – công khai',
  'Văn bản xác định tên, loại và thành phần đơn vị; không kèm dữ liệu polygon số hóa.',
  'Chuẩn danh mục 126 đơn vị hành chính cấp xã (51 phường, 75 xã), hiệu lực 01/07/2025.'),
 ('osm_overpass',
  'OpenStreetMap (truy vấn qua Overpass API)',
  'https://www.openstreetmap.org/copyright', 'poi', 'OpenStreetMap contributors',
  'ODbL 1.0',
  'Dữ liệu cộng đồng đóng góp: KHÔNG bao phủ toàn bộ cơ sở kinh doanh, độ đầy đủ khác nhau giữa các khu vực; ranh giới OSM không phải bản đồ pháp lý.',
  'Nguồn POI, đường phố/ngõ/ngách và địa điểm kinh doanh.')
ON CONFLICT (code) DO NOTHING;
-- Nguồn ranh giới polygon và nguồn dân số sẽ được thêm ở Phase 4 sau khi xác minh.
