# DATA_DICTIONARY – Từ điển dữ liệu MarketScope

> Mô tả chi tiết các trường dữ liệu, kiểu, ràng buộc và quy tắc chuẩn hóa cho 6 dataset bắt buộc.

## 1. Dataset 1 – Địa giới hành chính (`administrative_units`)

| Cột | Kiểu | Bắt buộc | Mô tả / Quy tắc |
|---|---|---|---|
| `id` | `SERIAL` | Có | Khóa chính nội bộ |
| `code` | `VARCHAR(10)` | Có (Unique) | Mã ĐVHC cấp xã mới (theo danh mục sau NQ 1656) |
| `name` | `VARCHAR(255)` | Có | Tên đầy đủ, vd: `Phường Hoàn Kiếm`, `Xã Đông Anh` |
| `short_name` | `VARCHAR(255)` | Không | Tên rút gọn để hiển thị nhãn bản đồ, vd: `Hoàn Kiếm` |
| `unit_type` | `VARCHAR(10)` | Có | Chỉ nhận `'phuong'` (51) hoặc `'xa'` (75) |
| `area_km2_official` | `NUMERIC(12,3)` | Không | Diện tích tự nhiên theo văn bản chính thức (km²). Không tự suy đoán nếu thiếu |
| `area_km2_computed` | `NUMERIC(12,3)` | Tự động | Diện tích tính từ `geom` bằng PostGIS (`EPSG:32648`) |
| `geom` | `MultiPolygon(4326)` | Không | Ranh giới đầy đủ để chạy Spatial Join |
| `geom_simplified` | `MultiPolygon(4326)` | Tự động | Ranh giới đơn giản hóa (tolerance `0.0001°`) để vẽ trên WeMap |
| `centroid` | `Point(4326)` | Tự động | Điểm nằm bên trong polygon (`ST_PointOnSurface`) |
| `legal_basis` | `VARCHAR(255)` | Có | Mặc định `Nghị quyết 1656/NQ-UBTVQH15` |
| `effective_date` | `DATE` | Có | Mặc định `2025-07-01` |
| `is_demo` | `BOOLEAN` | Có | `true` nếu là dữ liệu mẫu (gắn nhãn DEMO trên UI) |

## 2. Dataset 2 – Đường phố, ngõ, ngách (`roads`)

| Cột | Kiểu | Bắt buộc | Mô tả / Quy tắc |
|---|---|---|---|
| `external_id` | `VARCHAR(50)` | Không | ID gốc từ OSM (vd: `way/123456`) để tránh trùng khi import lại |
| `name` | `VARCHAR(255)` | Không | Tên đường/ngõ/ngách (có thể NULL với đường nội bộ không tên) |
| `road_class` | `VARCHAR(20)` | Có | Phân loại chuẩn hóa: `main`, `secondary`, `local`, `alley` (ngõ), `sub_alley` (ngách), `other` |
| `source_tag` | `VARCHAR(50)` | Không | Giá trị tag gốc OSM (`highway=primary`, `highway=residential`...) |
| `geom` | `MultiLineString(4326)` | Có | Hình học đoạn đường |
| `length_m` | `NUMERIC(12,1)` | Không | Chiều dài đoạn đường tính bằng mét |
| `admin_unit_id` | `INT` | Không | Xã/phường chứa trung điểm đoạn đường (Spatial Join) |

## 3. Dataset 3 – Điểm quan tâm (`pois`)

| Cột | Kiểu | Bắt buộc | Mô tả / Quy tắc |
|---|---|---|---|
| `external_id` | `VARCHAR(50)` | Không | ID gốc (vd: `node/987654`) |
| `name` | `VARCHAR(255)` | Không | Tên địa điểm |
| `category_id` | `INT` | Có | Tham chiếu 10 nhóm trong `poi_categories`: Giáo dục, Y tế, Ăn uống, Mua sắm, Tài chính, Lưu trú, Giao thông, Hành chính, Giải trí, Khác |
| `subcategory` | `VARCHAR(50)` | Không | Nhóm chi tiết, vd: `cafe`, `school`, `university`, `hospital`, `pharmacy`, `convenience`, `bank`, `bus_stop` |
| `address` | `TEXT` | Không | Địa chỉ dạng văn bản |
| `geom` | `Point(4326)` | Có | Tọa độ WGS84 |
| `latitude` / `longitude` | `DOUBLE PRECISION` | Tự động | Sinh từ `ST_Y(geom)` và `ST_X(geom)` |
| `admin_unit_id` | `INT` | Tự động | Gán bằng Spatial Join; `NULL` nếu ngoài phạm vi Hà Nội |
| `source_id` | `INT` | Có | Nguồn dữ liệu |
| `collected_at` | `DATE` | Có | Ngày thu thập |

## 4. Dataset 4 – Dân số (`population_statistics`)

| Cột | Kiểu | Bắt buộc | Mô tả / Quy tắc |
|---|---|---|---|
| `admin_unit_id` | `INT` | Có | Tham chiếu 1 trong 126 xã/phường |
| `population` | `INT` | Không | Số dân (≥ 0); để `NULL` nếu chưa có số liệu đáng tin cậy |
| `stat_year` | `INT` | Có | **Năm thống kê** – bắt buộc hiển thị cạnh số liệu; cảnh báo nếu so sánh khác năm |
| `area_km2` | `NUMERIC(12,3)` | Không | Diện tích đi kèm cùng nguồn với số dân |
| `is_estimated` | `BOOLEAN` | Có | `true` nếu số liệu có nội suy/ước tính |
| `method` | `TEXT` | Không | Mô tả nguồn gốc/phương pháp tổng hợp |

## 5. Dataset 5 – Doanh nghiệp / Địa điểm kinh doanh (`businesses`)

| Cột | Kiểu | Bắt buộc | Mô tả / Quy tắc |
|---|---|---|---|
| `name` | `VARCHAR(255)` | Có | Tên doanh nghiệp / cửa hàng |
| `tax_code` | `VARCHAR(20)` | Không | Mã số doanh nghiệp (chỉ có với `registered_enterprise`) |
| `entity_type` | `VARCHAR(30)` | Có | Phân biệt rõ 4 loại: `registered_enterprise` (DN đăng ký), `branch` (chi nhánh), `store` (cửa hàng), `business_location` (địa điểm KD từ OSM) |
| `category_id` | `INT` | Có | Tham chiếu 11 ngành trong `business_categories` |
| `address` | `TEXT` | Không | Địa chỉ |
| `geom` | `Point(4326)` | Không | Tọa độ (NULL nếu chưa geocode) |
| `admin_unit_id` | `INT` | Tự động | Gán bằng Spatial Join |
| `verification_status` | `VARCHAR(20)` | Có | `unverified` (mặc định), `verified`, `rejected` |
| `source_id` | `INT` | Có | Nguồn dữ liệu |
| `collected_at` | `DATE` | Có | Ngày thu thập |

## 6. Dataset 6 – Nguồn dữ liệu (`data_sources`)

| Cột | Kiểu | Mô tả |
|---|---|---|
| `code` | `VARCHAR(50)` | Mã ngắn duy nhất (`nq1656`, `osm_overpass`...) |
| `name` | `VARCHAR(255)` | Tên đầy đủ của nguồn |
| `url` | `TEXT` | Đường dẫn truy cập gốc |
| `data_type` | `VARCHAR(50)` | Loại dữ liệu cung cấp (`boundary`, `road`, `poi`, `population`, `business`, `other`) |
| `license` | `VARCHAR(255)` | Giấy phép sử dụng (vd: `ODbL 1.0`, `Văn bản QPPL – công khai`) |
| `collected_at` | `DATE` | Ngày thu thập thực tế (`NULL` nếu chưa chạy thu thập) |
| `limitations` | `TEXT` | Giới hạn của dữ liệu (độ bao phủ, tính pháp lý) – hiển thị minh bạch trên UI |

## 7. Quy tắc kiểm định chất lượng (Validation Rules)

1. **Phạm vi tọa độ Hà Nội (Bounding Box sơ bộ):** Kinh độ `105.28° – 106.03°`, Vĩ độ `20.56° – 21.39°`. Tọa độ ngoài khung này bị đánh dấu lỗi `OUTSIDE_HANOI`.
2. **Đủ 126 đơn vị hành chính:** 51 `phuong` + 75 `xa`, không trùng `code`.
3. **Trùng lặp:** POI trùng tên + `subcategory` trong bán kính ~20m (`ST_SnapToGrid(..., 0.0002)`) được cảnh báo; `external_id` trùng trong cùng `source_id` bị chặn ở mức DB (`UNIQUE`).
4. **Tính hợp lệ hình học:** Kiểm tra `ST_IsValid(geom) = true`.
