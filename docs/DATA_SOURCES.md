# DATA_SOURCES – Nguồn dữ liệu & Quy trình xử lý Hà Nội

> Tài liệu ghi nhận minh bạch xuất xứ, giấy phép, ngày thu thập và giới hạn của từng tập dữ liệu trong MarketScope.

## 1. Bảng tổng hợp 6 lớp dữ liệu

| # | Dataset | Nguồn chính | Giấy phép | Giới hạn / Lưu ý bắt buộc |
|---|---|---|---|---|
| 1 | **Địa giới hành chính (126 ĐVHC)** | Nghị quyết 1656/NQ-UBTVQH15 (danh mục) + [thanglequoc/vietnamese-provinces-database](https://github.com/thanglequoc/vietnamese-provinces-database) (GeoJSON số hóa 2025) | Văn bản QPPL công khai / MIT Open Data | Ranh giới GeoJSON từ cộng đồng phục vụ hiển thị & phân tích không gian, **không thay thế bản đồ địa giới pháp lý**. |
| 2 | **Đường phố, ngõ, ngách** | [OpenStreetMap](https://www.openstreetmap.org/copyright) qua Overpass API | ODbL 1.0 | Tập trung vào trục đường chính/phụ toàn đô thị và ngõ/ngách có tên tại vùng lõi Hà Nội để tối ưu dung lượng. |
| 3 | **POI (10 danh mục)** | OpenStreetMap qua Overpass API | ODbL 1.0 | Dữ liệu cộng đồng đóng góp: **không khẳng định bao phủ 100%** mọi cơ sở kinh doanh thực tế; mật độ ghi nhận cao hơn ở khu vực nội đô. |
| 4 | **Dân số & diện tích chính thức (2025)** | Công văn số 2896/BNV-CQĐP ngày 27/05/2025 của Bộ Nội vụ (tổng hợp qua [Wikipedia tiếng Việt](https://vi.wikipedia.org/wiki/Danh_s%C3%A1ch_%C4%91%C6%A1n_v%E1%BB%8B_h%C3%A0nh_ch%C3%ADnh_thu%E1%BB%99c_th%C3%A0nh_ph%E1%BB%91_H%C3%A0_N%E1%BB%99i)) | Văn bản công khai / CC BY-SA 4.0 | Đủ **126/126 xã/phường** (8.807.523 người; 3.359,77 km²). Số liệu tại thời điểm sắp xếp năm 2025. |
| 5 | **Doanh nghiệp / Địa điểm KD** | OpenStreetMap (`office=*`, `shop=*`, `amenity=*`, `tourism=*`) + Import CSV hợp pháp | ODbL 1.0 | Gắn rõ `entity_type = 'business_location'` và `verification_status = 'unverified'` để **phân biệt với doanh nghiệp đăng ký (có MST)**. |
| 6 | **Metadata nguồn (`data_sources`)** | Bảng `data_sources` trong PostgreSQL | – | Lưu URL, ngày thu thập, giấy phép và giới hạn cho từng dataset. |

## 2. Quy trình Pipeline 6 bước (Python – `scripts/`)

1. **Collect (`scripts/collect/`):**
   - `01_collect_boundaries.py`: Tải danh mục & 126 polygon xã/phường Hà Nội (51 phường, 75 xã) + polygon toàn thành phố.
   - `02_collect_osm.py`: Truy vấn Overpass API hợp pháp lấy POI, địa điểm kinh doanh và đường phố/ngõ/ngách Hà Nội.
2. **Clean & Normalize (`scripts/clean/03_clean_and_normalize.py`):**
   - Sửa lỗi hình học (`make_valid`), tính diện tích bằng `EPSG:32648`, đơn giản hóa ranh giới (`preserve_topology=True`).
   - Chuẩn hóa POI vào 10 nhóm, Địa điểm KD vào 11 ngành, Đường vào 5 cấp (`main`, `secondary`, `local`, `alley`, `sub_alley`).
   - Lọc bỏ tọa độ ngoài phạm vi Hà Nội (`20.56–21.39°N`, `105.28–106.03°E`) và khử trùng lặp trong ô lưới ~20m.
3. **Spatial Join (`scripts/transform/04_spatial_join.py`):**
   - Gán `admin_unit_code` cho từng POI, địa điểm kinh doanh và đoạn đường bằng GeoPandas (`within` + dự phòng `intersects` cho điểm nằm trên đường ranh giới).
4. **Validate (`scripts/validate/05_validate_quality.py`):**
   - Kiểm tra đủ 126 ĐVHC (51 phường + 75 xã), không trùng mã, geometry hợp lệ, thống kê điểm ngoài Hà Nội → xuất `data/processed/validation_report.json`.
5. **Import (`scripts/import/06_import_postgis.py`):**
   - Nạp toàn bộ dữ liệu thật vào PostgreSQL + PostGIS và đối chiếu lại bằng hàm `reassign_admin_units()`.
