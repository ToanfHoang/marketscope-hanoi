# DESIGN_SYSTEM – Hệ thống Thiết kế Giao diện MarketScope

> Phong cách: **Enterprise SaaS + Business Intelligence + Location Intelligence** (Light Mode ưu tiên).
> Nguyên tắc: Hiện đại, tối giản, nhiều khoảng trắng, bản đồ là trung tâm, không nhồi nhét card.

## 1. Bảng màu (Color Tokens)

| Vai trò | Tên | Mã Hex | Ứng dụng |
|---|---|---|---|
| **Primary** | Navy Blue | `#0F2747` | Sidebar, tiêu đề chính, nút hành động chính (hover `#163661`) |
| **Secondary** | Enterprise Blue | `#2563EB` | Link, tab active, biểu đồ chính, điểm nhấn chọn |
| **Accent** | Cyan | `#0891B2` | Highlight trên bản đồ, badge phân tích không gian, đường phụ |
| **Background** | Off-white / Light Gray | `#F8FAFC` | Nền trang chính (`bg-slate-50`) |
| **Surface** | Pure White | `#FFFFFF` | Nền card, bảng, panel bản đồ (viền `#E2E8F0`) |
| **Text Primary** | Slate 900 | `#0F172A` | Nội dung chính, số liệu KPI |
| **Text Muted** | Slate 500 | `#64748B` | Nhãn phụ, mô tả, nguồn dữ liệu |
| **Success** | Emerald | `#059669` | Điểm cao, trạng thái hợp lệ, tăng trưởng |
| **Warning** | Amber / Orange | `#D97706` | Nhãn **DEMO**, cảnh báo thiếu dữ liệu, khác năm thống kê |
| **Danger** | Red | `#DC2626` | Lỗi hệ thống, dữ liệu sai tọa độ, mức cạnh tranh rất cao |

### Thang màu Choropleth (5 bậc – dễ phân biệt, thân thiện in ấn)
- **Mật độ dân số (Xanh lam):** `#EFF6FF` → `#BFDBFE` → `#60A5FA` → `#2563EB` → `#1E3A8A`
- **Điểm tiềm năng Decision Support (Xanh lục – lam):** `#F0FDFA` → `#99F6E4` → `#2DD4BF` → `#0D9488` → `#115E59`

## 2. Typography & Khoảng cách

- **Font chữ:** `Inter` (hỗ trợ đầy đủ dấu tiếng Việt), fallback `system-ui, sans-serif`.
- **Số liệu bảng & KPI:** bật `tabular-nums` (`font-variant-numeric: tabular-nums`) để các hàng số thẳng cột.
- **Thang chữ:**
  - Tiêu đề trang (`h1`): `22px` (`text-xl font-semibold text-slate-900`)
  - Tiêu đề khối (`h2`): `16px` (`text-base font-semibold`)
  - Giá trị KPI: `24px` (`text-2xl font-bold tabular-nums`)
  - Văn bản bảng/thân: `14px` (`text-sm`), nhãn phụ/nguồn: `12px` (`text-xs text-slate-500`)
- **Bo góc & đổ bóng:** Card bo `8px` (`rounded-lg`), viền mảnh `1px solid #E2E8F0`, bóng nhẹ `shadow-xs` (không lạm dụng bóng đậm).

## 3. Bố cục tổng thể (App Shell)

```
+----------------+----------------------------------------------------------+
|  SIDEBAR 240px |  HEADER 56px: [Breadcrumb] [Hà Nội] [Tìm kiếm...] [User] |
|  (thu gọn 64px)+----------------------------------------------------------+
|  MarketScope   |                                                          |
|  ------------  |  MAIN CONTENT (bg #F8FAFC, padding 20px)                 |
|  1. Tổng quan  |  +----------------------------------------------------+  |
|  2. Bản đồ TT  |  | Tiêu đề trang + Mô tả ngắn + [Hướng dẫn] [Export]  |  |
|  3. Dân cư     |  +----------------------------------------------------+  |
|  4. POI        |  | Nội dung thay đổi theo từng module                 |  |
|  5. Doanh ng.  |  |                                                    |  |
|  6. Quyết định |  |                                                    |  |
|  7. Dữ liệu    |  |                                                    |  |
|  8. Giới thiệu |  +----------------------------------------------------+  |
+----------------+----------------------------------------------------------+
```

- **Sidebar trái (`#0F2747` nền tối nhẹ hoặc nền trắng viền phải – chọn nền `#0F2747` chữ trắng để tạo độ tương phản Enterprise SaaS rõ nét):** cố định `240px`, thu gọn còn `64px` (chỉ icon) khi xem Market Map hoặc màn hình tablet.
- **Header (`56px`, nền trắng, viền dưới `#E2E8F0`):**
  - Trái: Breadcrumb + badge địa bàn cố định `📍 Thành phố Hà Nội (126 ĐVHC – NQ 1656)`.
  - Giữa: Thanh tìm kiếm nhanh (tìm xã/phường, POI, doanh nghiệp → click nhảy tới Market Map).
  - Phải: Nút mở lại Onboarding (`?`), badge trạng thái dữ liệu (`DEMO` nếu đang dùng dữ liệu mẫu), avatar người dùng.

## 4. Wireframe 7 Module chính

### Module 1 – Dashboard Tổng quan (`/`)
1. **Hàng 1 (6 KPI cards gọn trên lưới 3×2 hoặc 6×1 desktop):** Diện tích, Dân số, 126 Xã/Phường (51P/75X), Tổng POI, Tổng DN/Điểm KD, Mật độ dân số TB. Mỗi card gồm: tên, giá trị, đơn vị, icon, tooltip nguồn + ngày cập nhật.
2. **Hàng 2 (2 cột 7/5):** Trái = Bản đồ tổng quan Hà Nội (WeMap, click xem nhanh popup); Phải = Khối **Market Insights** tự động sinh từ dữ liệu.
3. **Hàng 3 (Biểu đồ lưới 2×2 + 1):** Dân số theo xã/phường, POI theo 10 nhóm, DN theo ngành, Top 5 đông dân, Top 5 nhiều doanh nghiệp.

### Module 2 – Bản đồ thị trường (`/map` – Full viewport height `calc(100vh - 56px)`)
- **3 khu vực (hai sidebar thu gọn được):**
  - **Sidebar trái (`280px`):** Thanh tìm kiếm nội bộ + WeGeocoder, danh sách 5 lớp dữ liệu (Ranh giới, Đường, POI, Dân số Choropleth, Doanh nghiệp) với checkbox bật/tắt + bộ lọc phụ theo danh mục, nút chế độ **Phân tích bán kính (500m / 1km / 3km)**.
  - **Trung tâm:** WeMap GL JS full height, có thanh Zoom/La bàn, Legend nổi góc dưới trái, thanh trạng thái tọa độ con trỏ.
  - **Sidebar phải (`320px`, tự mở khi click đối tượng):** Thông tin chi tiết xã/phường, POI, doanh nghiệp, hoặc kết quả đếm POI/DN theo 3 vòng bán kính; có nút chuyển sang trang Analytics tương ứng.

### Module 3 – Phân tích dân cư (`/population`)
- Thanh lọc (Tất cả / Phường / Xã, tìm kiếm) + hộp **So sánh tối đa 5 xã/phường** (hiển thị cảnh báo nếu khác `stat_year`).
- Hàng trên: Choropleth Map (trái) + Top 10 đông dân & Pie tỷ trọng (phải).
- Hàng dưới: Scatter plot (Dân số vs Doanh nghiệp) + Bảng 126 xã/phường có phân trang, sắp xếp, xuất CSV.

### Module 4 – Phân tích POI (`/poi`)
- 4 KPI POI + bộ lọc 10 nhóm + tab **Phân tích gợi ý theo ngành** (ví dụ: mở quán cà phê → xem mật độ đối thủ, trường học, văn phòng, dân cư tại khu vực chọn).
- Biểu đồ cột theo 10 danh mục, Top 10 xã/phường nhiều POI, so sánh 2 khu vực, bảng danh sách POI có phân trang & nút "Xem trên bản đồ".

### Module 5 – Phân tích doanh nghiệp (`/business`)
- Banner ghi chú minh bạch phân biệt `registered_enterprise` và `business_location` (không đánh đồng với cửa hàng đang hoạt động nếu chưa xác minh).
- Bộ lọc theo ngành, loại hình, xã/phường + khu vực **Competitive Analysis** (chọn 1 ngành → hiện nơi tập trung cao/thấp, mật độ).
- Biểu đồ DN theo ngành, Top 10 khu vực, tương quan Dân số – DN, bảng danh sách có phân trang + nút **Xuất CSV**.

### Module 6 – Hỗ trợ quyết định (`/decision`)
- **Cột trái (`340px`):** Chọn 1 trong 7 loại hình kinh doanh, danh sách thanh trượt (slider) chỉnh trọng số từng tiêu chí + chỉ báo **Tổng = 100%** (tự cân bằng hoặc khóa nút chạy nếu ≠ 100%), nút **Chạy phân tích**, **Lưu kịch bản**, danh sách kịch bản đã lưu.
- **Cột phải:** Top 5 xã/phường tiềm năng (điểm tổng, câu giải thích tự động, cảnh báo tiêu chí thiếu nếu có), Radar chart so sánh điểm từng tiêu chí, Bản đồ tô màu theo điểm, bảng xếp hạng đầy đủ + nút **In báo cáo / Xuất CSV**.

### Module 7 – Quản lý dữ liệu (`/data`)
- 6 thẻ tổng quan 6 dataset (số bản ghi, nguồn, ngày cập nhật).
- Bảng **Chất lượng dữ liệu** từ `v_data_quality` (thiếu geometry, ngoài Hà Nội, trùng lặp).
- Khu vực **Import CSV / GeoJSON** (chọn dataset, chọn file, xem kết quả validate & danh sách dòng lỗi) + nút **Export**.

## 5. Trải nghiệm người dùng chuẩn bắt buộc trên mọi trang

1. **4 trạng thái giao diện:** `LoadingState` (Skeleton), `EmptyState` (thông báo + nút hành động), `ErrorState` (nguyên nhân + nút Thử lại), `DemoBadge` (nhãn cam khi dữ liệu có `is_demo = true`).
2. **Onboarding Modal:** Tự mở ở lần truy cập đầu tiên (`localStorage`), giới thiệu 3 bước bắt đầu nhanh với MarketScope; có thể mở lại từ nút `?` trên Header.
3. **Glossary Tooltip:** Mọi thuật ngữ chuyên môn (`POI`, `Mật độ`, `Choropleth`, `Clustering`, `Spatial Join`, `Weighted Scoring`) đều gắn icon `(i)` hiển thị giải thích ngắn tiếng Việt khi di chuột.
4. **Danh sách 13 component bản đồ tách biệt** (đặt tại `frontend/src/components/map/`):
   `MarketMap`, `MapLayerControl`, `MapSearch`, `MapLegend`, `MapPopup`, `AreaDetailPanel`, `POIMarkerLayer`, `BusinessMarkerLayer`, `BoundaryLayer`, `RoadLayer`, `PopulationChoropleth`, `MapLoadingState`, `MapErrorState`.
