# DATABASE_DESIGN – Thiết kế Cơ sở dữ liệu PostGIS

> Tài liệu Phase 1 – MarketScope. Tham chiếu trực tiếp các file SQL tại `database/schema/`.

## 1. Tại sao chọn PostgreSQL + PostGIS và `pg` (SQL thuần)?

- **PostgreSQL + PostGIS** là chuẩn mở phổ biến nhất cho hệ thống GIS: hỗ trợ kiểu dữ liệu hình học (`Point`, `MultiLineString`, `MultiPolygon`), chỉ mục không gian (`GIST`) và hàng trăm hàm tính toán địa lý.
- **Dùng `pg` (node-postgres) + SQL thuần** thay vì ORM (như Prisma): các ORM hiện đại chưa hỗ trợ kiểu `geometry` của PostGIS một cách tự nhiên, vẫn phải viết raw SQL cho mọi câu lệnh không gian. Dùng một cơ chế SQL thuần duy nhất giúp mã nguồn gọn, dễ kiểm chứng và dễ giải thích trước giảng viên.

## 2. Hệ tọa độ (SRID)

| Mục đích | SRID | Đơn vị | Giải thích |
|---|---|---|---|
| **Lưu trữ & hiển thị** | `EPSG:4326` (WGS84) | Độ (kinh độ, vĩ độ) | Chuẩn của GPS, GeoJSON và WeMap GL JS. Lưu ý thứ tự PostGIS/GeoJSON là `(longitude, latitude)`. |
| **Tính diện tích / mét** | `EPSG:32648` (UTM Zone 48N) hoặc kiểu `geography` | Mét (m / m²) | Độ không có kích thước đều theo mét trên Trái Đất; cần chiếu phẳng (`ST_Transform`) sang múi chiếu UTM phủ Hà Nội hoặc ép kiểu `::geography` để tính diện tích/khoảng cách chính xác. |

## 3. Sơ đồ quan hệ thực thể (ERD)

```mermaid
erDiagram
    data_sources ||--o{ provinces : "nguồn"
    data_sources ||--o{ administrative_units : "nguồn danh mục / ranh giới"
    data_sources ||--o{ population_statistics : "nguồn dân số"
    data_sources ||--o{ roads : "nguồn đường"
    data_sources ||--o{ pois : "nguồn POI"
    data_sources ||--o{ businesses : "nguồn DN"
    data_sources ||--o{ import_jobs : "nguồn import"

    provinces ||--o{ administrative_units : "gồm 126 xã/phường"
    administrative_units ||--o{ population_statistics : "thống kê dân số"
    administrative_units ||--o{ pois : "chứa (spatial join)"
    administrative_units ||--o{ businesses : "chứa (spatial join)"
    administrative_units ||--o{ roads : "chứa trung điểm"
    administrative_units ||--o{ legacy_unit_mappings : "đối chiếu mới"
    legacy_units ||--o{ legacy_unit_mappings : "đối chiếu cũ"

    poi_categories ||--o{ pois : "phân loại"
    business_categories ||--o{ businesses : "phân loại"

    analysis_scenarios ||--o{ scenario_weights : "trọng số"
    analysis_scenarios ||--o{ scenario_results : "kết quả xếp hạng"
    administrative_units ||--o{ scenario_results : "được chấm điểm"

    import_jobs ||--o{ import_errors : "chi tiết lỗi"
```

## 4. Danh sách 16 bảng và 3 View

### Nhóm 1 – Nguồn dữ liệu & Hành chính (theo NQ 1656/NQ-UBTVQH15)
1. `data_sources`: Lưu xuất xứ, URL, giấy phép, ngày thu thập, giới hạn của mọi tập dữ liệu.
2. `provinces`: Tỉnh/thành phố (Hà Nội).
3. `administrative_units`: **126 đơn vị hành chính cấp xã** (51 `phuong`, 75 `xa`), hiệu lực 01/07/2025. Lưu đồng thời `geom` (đầy đủ), `geom_simplified` (nhẹ cho web), `centroid` (`ST_PointOnSurface`).
4. `legacy_units` & `legacy_unit_mappings`: Lưu danh mục xã/phường/quận cũ (trước 01/07/2025) và ánh xạ `full` / `partial` sang đơn vị mới để truy vết lịch sử, **không dùng làm hiện trạng**.

### Nhóm 2 – Dữ liệu thị trường & Không gian
5. `population_statistics`: Dân số theo xã/phường và năm thống kê (`stat_year`), có cờ `is_estimated` và mô tả `method`.
6. `roads`: Đường chính, đường phụ, nội bộ, ngõ (`alley`), ngách (`sub_alley`).
7. `poi_categories` & `pois`: 10 nhóm POI và các điểm POI kèm tọa độ sinh tự động `latitude`/`longitude`.
8. `business_categories` & `businesses`: 11 nhóm ngành và danh sách doanh nghiệp/địa điểm kinh doanh. Cột `entity_type` phân biệt rõ `registered_enterprise`, `branch`, `store`, `business_location`.

### Nhóm 3 – Hỗ trợ ra quyết định & Quản lý dữ liệu
9. `analysis_scenarios`, `scenario_weights`, `scenario_results`: Lưu kịch bản chấm điểm, trọng số từng tiêu chí (tổng 100%) và kết quả xếp hạng kèm lời giải thích.
10. `import_jobs`, `import_errors`: Theo dõi lịch sử import CSV/GeoJSON và các dòng lỗi (sai tọa độ, ngoài Hà Nội, trùng lặp).

### Các View tổng hợp (`004_views.sql`)
- `v_latest_population`: Lấy bản ghi dân số mới nhất của từng xã/phường.
- `v_admin_unit_stats`: Tính sẵn diện tích ưu tiên, mật độ dân số, số POI, số doanh nghiệp, mật độ POI/DN cho 126 xã/phường.
- `v_data_quality`: Thống kê nhanh số bản ghi thiếu geometry, geometry lỗi, nằm ngoài Hà Nội, trùng lặp cho Module 7.

## 5. Vai trò các phép toán PostGIS sử dụng trong hệ thống

| Phép toán | Ý nghĩa | Dùng ở đâu trong MarketScope |
|---|---|---|
| `ST_Contains(A, B)` | Trả về `true` nếu hình A chứa hoàn toàn hình B bên trong | Spatial Join: tìm polygon xã/phường chứa điểm POI/doanh nghiệp (`003_functions.sql`) |
| `ST_Within(B, A)` | Ngược lại của `ST_Contains`: B nằm hoàn toàn trong A | Lọc các POI/doanh nghiệp nằm trong một xã/phường cụ thể hoặc khung bao |
| `ST_Intersects(A, B)` | Trả về `true` nếu A và B có ít nhất 1 điểm chung (kể cả chạm biên) | Truy vấn theo khung nhìn bản đồ (Bounding Box `ST_MakeEnvelope`) và xử lý điểm nằm đúng trên đường ranh giới |
| `ST_Area(geom)` | Tính diện tích polygon (đơn vị theo SRID) | Tính `area_km2_computed` từ polygon sau khi chuyển sang `EPSG:32648` |
| `ST_Distance(A, B)` / `ST_DWithin(A, B, r)` | Tính khoảng cách / kiểm tra hai đối tượng cách nhau ≤ `r` mét (khi dùng `::geography`) | Phân tích vùng xung quanh 500m, 1km, 3km trên Market Map (`nearby_poi_counts`) |
| `ST_Transform(geom, srid)` | Chuyển đổi hệ tọa độ (từ 4326 độ sang 32648 mét) | Tính diện tích chính xác theo km² |
| `ST_MakeValid` / `ST_IsValid` | Kiểm tra và sửa lỗi hình học polygon (tự cắt, vòng lặp sai) | Trigger khi import ranh giới và báo cáo chất lượng dữ liệu |
| `ST_SimplifyPreserveTopology` | Giảm số lượng đỉnh của polygon mà không làm rách ranh giới | Tạo `geom_simplified` để tải nhanh lên WeMap |

## 6. Spatial Index (Chỉ mục GIST)

- Mọi cột `geom` đều được tạo chỉ mục **GIST** (`Generalized Search Tree`), ví dụ: `CREATE INDEX idx_pois_geom ON pois USING GIST (geom);`.
- **Cách hoạt động:** GIST lưu *hình chữ nhật bao quanh* (Bounding Box) của từng đối tượng theo cấu trúc cây R-Tree. Khi chạy `ST_Contains` hay `ST_Intersects`, PostGIS lọc nhanh bằng khung chữ nhật trước (loại 99% đối tượng ở xa) rồi mới tính toán hình học chính xác trên số ít ứng viên còn lại. Nhờ đó, truy vấn trên hàng chục nghìn POI chỉ mất vài mili-giây.

## 7. Cơ chế Spatial Join thực tế

Triển khai trực tiếp trong `database/schema/003_functions.sql` qua 2 cơ chế:
1. **Tự động khi thêm/sửa từng bản ghi** (`trg_assign_admin_unit` trên bảng `pois` và `businesses`):
   - Tọa độ `(lng, lat)` → `ST_SetSRID(ST_MakePoint(lng, lat), 4326)`.
   - Gọi `find_admin_unit(geom)` dùng `ST_Intersects` (tận dụng GIST) và ưu tiên `ST_Contains`.
   - Gán kết quả vào `admin_unit_id`. Nếu điểm nằm ngoài cả 126 xã/phường → `admin_unit_id = NULL` (được ghi nhận là `outside_hanoi` trong `v_data_quality`).
2. **Chạy hàng loạt** (`SELECT * FROM reassign_admin_units();`): dùng sau khi import mới hoặc cập nhật ranh giới hành chính, trả về bảng thống kê số điểm đã gán và số điểm ngoài phạm vi.
