# SYSTEM_OVERVIEW – Kiến trúc MarketScope

> Tài liệu Phase 1. Mục tiêu: đọc xong có thể vẽ lại và giải thích kiến trúc trước giảng viên.

## 1. Bài toán và người dùng

| | Nội dung |
|---|---|
| **Vấn đề** | Người muốn mở cửa hàng ở Hà Nội thường chọn vị trí theo cảm tính. Dữ liệu dân số, tiện ích (POI), đối thủ nằm rải rác, khó so sánh giữa 126 xã/phường. |
| **Giải pháp** | Gom dữ liệu địa lý + thị trường vào một nơi, hiển thị trên bản đồ WeMap, tính chỉ số và xếp hạng khu vực bằng mô hình chấm điểm có trọng số minh bạch. |
| **Người dùng mục tiêu** | Chủ cửa hàng nhỏ/startup, nhân viên phát triển mặt bằng chuỗi bán lẻ, sinh viên/nhà nghiên cứu thị trường. |
| **Không làm** | Không dự báo doanh thu/lợi nhuận, không cam kết thành công. Kết quả là *gợi ý tham khảo*. |

## 2. Kiến trúc 4 tầng

```mermaid
flowchart TB
  subgraph Sources["Nguồn dữ liệu"]
    S1["Nghị quyết 1656 / Đề án sắp xếp ĐVHC"]
    S2["OpenStreetMap qua Overpass API"]
    S3["File CSV/GeoJSON người dùng import"]
  end
  subgraph Pipeline["1. Data Pipeline – Python (scripts/)"]
    P1[collect] --> P2[clean] --> P3[normalize] --> P4[validate] --> P5[spatial join] --> P6[import]
  end
  subgraph DB["2. Database – PostgreSQL + PostGIS"]
    T1[(administrative_units)]
    T2[(pois / businesses / roads)]
    T3[(population_statistics)]
    T4[(analysis_scenarios)]
  end
  subgraph API["3. Backend – Node.js + Express + TypeScript"]
    R[routes] --> C[controllers] --> SV[services] --> RP[repositories - SQL]
  end
  subgraph FE["4. Frontend – React + Vite"]
    PG[pages] --> CP[components] --> HK["hooks (TanStack Query)"] --> SR[services/api.ts]
    CP --> WM["WeMap GL JS (wemap-gl-js)"]
  end
  Sources --> Pipeline --> DB
  RP --> DB
  SR -- "REST/JSON" --> R
  WM -- "tile nền + geocoder" --> WMS["Máy chủ WeMap (apis.wemap.asia)"]
```

**Giải thích ngắn khi thuyết trình:**
1. **Pipeline** (Python) thu thập và làm sạch dữ liệu, chạy *một lần* hoặc khi cần cập nhật.
2. **Database** lưu dữ liệu có tọa độ; PostGIS cho phép hỏi “điểm này thuộc phường nào”, “có bao nhiêu POI trong 1 km”.
3. **Backend** nhận yêu cầu từ trình duyệt, chạy SQL, trả về JSON. Toàn bộ công thức tính điểm nằm ở đây (không nằm ở giao diện) để kiểm chứng được.
4. **Frontend** hiển thị. **WeMap chỉ vẽ bản đồ nền** (đường, nhãn, ảnh nền) và cung cấp công cụ tìm địa chỉ; **dữ liệu nghiệp vụ** (ranh giới phường, POI, doanh nghiệp) do backend của MarketScope cung cấp dưới dạng GeoJSON rồi được vẽ chồng lên bản đồ WeMap.

## 3. Luồng dữ liệu tiêu biểu

### 3.1. Người dùng click một phường trên bản đồ
```mermaid
sequenceDiagram
  actor U as Người dùng
  participant M as MarketMap (WeMap)
  participant F as React (hook)
  participant B as Express API
  participant D as PostGIS
  U->>M: click polygon
  M->>F: sự kiện click, lấy feature.properties.id
  F->>B: GET /api/administrative-units/42
  B->>D: SELECT ... FROM v_admin_unit_stats WHERE id = 42
  D-->>B: dân số, diện tích, mật độ, số POI, số DN
  B-->>F: { success: true, data: {...} }
  F->>M: highlight polygon (filter layer)
  F-->>U: AreaDetailPanel hiển thị thông tin
```

### 3.2. Chạy phân tích Decision Support
1. Người dùng chọn ngành (vd. Quán cà phê), chỉnh trọng số → `POST /api/analysis/score`.
2. Backend lấy chỉ số thô của 126 xã/phường (SQL đếm POI theo nhóm, dân số…).
3. Chuẩn hóa min–max về 0–100, đảo chiều tiêu chí tiêu cực (đối thủ).
4. Tính `Score = Σ wᵢ × điểm_chuẩn_hóaᵢ`, xếp hạng, sinh câu giải thích từ các tiêu chí đóng góp nhiều nhất.
5. Frontend vẽ bảng xếp hạng, radar chart, tô màu bản đồ theo điểm.

## 4. Bảy module và trang tương ứng

| # | Module | Route | Nội dung chính | API chính |
|---|---|---|---|---|
| 1 | Tổng quan | `/` | KPI, bản đồ tổng quan, 5 biểu đồ, Market Insights tự động | `/dashboard/summary` |
| 2 | Bản đồ thị trường | `/map` | 3 cột: layer – bản đồ – chi tiết; search; cluster; phân tích bán kính | `/administrative-units`, `/pois`, `/businesses`, `/roads`, `/analysis/nearby` |
| 3 | Phân tích dân cư | `/population` | Bảng + bar/pie/scatter + choropleth, so sánh ≤ 5 khu vực | `/analytics/population` |
| 4 | Phân tích POI | `/poi` | KPI, biểu đồ theo nhóm, top 10, so sánh 2 khu vực, phân tích theo ngành | `/analytics/pois`, `/pois` |
| 5 | Phân tích doanh nghiệp | `/business` | Danh sách, lọc, CSV, phân tích cạnh tranh | `/analytics/businesses`, `/businesses` |
| 6 | Hỗ trợ quyết định | `/decision` | Chọn ngành, trọng số, xếp hạng, radar, bản đồ điểm, lưu kịch bản, in báo cáo | `/analysis/score`, `/scenarios` |
| 7 | Quản lý dữ liệu | `/data` | Danh sách dataset, chất lượng dữ liệu, import/export | `/data-sources`, `/data-quality`, `/import`, `/export/csv` |
| – | Giới thiệu hệ thống | `/about` | Phương pháp, nguồn dữ liệu, giới hạn, thuật ngữ | `/data-sources` |

## 5. Cấu trúc thư mục (đã điều chỉnh)

```
marketscope/
├── frontend/src/
│   ├── components/{layout,dashboard,map,charts,common,ui}/   # ui = shadcn
│   ├── pages/          # 1 file / route
│   ├── hooks/          # useAdminUnits, usePois, useScore ... (TanStack Query)
│   ├── services/       # api.ts – mọi lời gọi HTTP tập trung một chỗ
│   ├── types/  utils/  styles/
├── backend/src/
│   ├── routes/ controllers/ services/ repositories/ middleware/ utils/ config/
│   └── services/scoring/   # Weighted Scoring – tách riêng để unit test
├── database/
│   ├── schema/         # 001_extensions.sql, 002_tables.sql, 003_functions.sql, 004_views.sql
│   └── seeds/          # danh mục POI, ngành nghề, data_sources
├── scripts/            # Python pipeline, mỗi bước 1 script (Phase 4)
│   ├── collect/ clean/ transform/ validate/ import/
├── data/{raw,processed,geojson,imports}/
└── docs/
```

Điều chỉnh so với đề xuất ban đầu và lý do:
- Thêm `frontend/src/components/ui` cho component shadcn (quy ước của shadcn).
- Thêm `scripts/import` (bước đưa dữ liệu vào DB tách khỏi `transform`).
- Bỏ ORM, dùng `repositories/` chứa SQL thuần qua thư viện `pg` – xem DATABASE_DESIGN mục 1.

## 6. Quyết định công nghệ

| Lựa chọn | Lý do | Phương án bị loại |
|---|---|---|
| React + Vite + TS | Phổ biến, build nhanh, kiểu dữ liệu chặt giúp ít lỗi | Next.js – không cần SSR, phức tạp hơn |
| Tailwind + shadcn/ui | Component đẹp, mã nguồn nằm trong dự án, tùy biến được | MUI – nặng, khó tạo phong cách riêng |
| Recharts | API khai báo, đủ bar/pie/scatter/radar | ECharts – mạnh nhưng thừa |
| TanStack Query | Cache + trạng thái loading/error sẵn có | Tự viết `useEffect` – dễ lỗi |
| Express + TS | Đơn giản, dễ giải thích | NestJS – nhiều khái niệm |
| `pg` + SQL thuần | PostGIS cần SQL thô; một cách duy nhất | Prisma – không có kiểu geometry |
| `zod` | Validate query/body, sinh lỗi rõ ràng | Joi – tương đương, chọn zod vì dùng chung kiểu TS |
| PostGIS | Chuẩn công nghiệp cho dữ liệu không gian | Tính khoảng cách ở JS – chậm, khó kiểm chứng |
| Python + GeoPandas | Đọc/ghi GeoJSON, xử lý hình học | Làm thủ công bằng QGIS – không tái lập được |
| WeMap GL JS | Yêu cầu đề bài; dữ liệu nền Việt Nam | – |

## 7. Chiến lược hiệu năng bản đồ

| Lớp | Số lượng dự kiến | Cách tải |
|---|---|---|
| Ranh giới 126 xã/phường | 126 polygon | Tải 1 lần, geometry đã **đơn giản hóa** (`ST_SimplifyPreserveTopology`), cache |
| POI | hàng chục nghìn | Theo **bbox** khung nhìn + clustering; không tải toàn bộ |
| Doanh nghiệp/điểm KD | hàng chục nghìn | Như POI |
| Đường | hàng trăm nghìn đoạn | Theo bbox; đường chính từ zoom ≥ 12, ngõ/ngách chỉ từ zoom ≥ 15 |

Frontend gửi lại yêu cầu khi người dùng dừng kéo bản đồ (sự kiện `moveend`, debounce 300 ms); TanStack Query cache theo key `[layer, bbox làm tròn, filters]`.

## 8. Xử lý lỗi và fallback

- API luôn trả `{ success, data, meta?, error? }` (chi tiết trong API_DOCUMENTATION).
- WeMap lỗi (token sai → HTTP 401, mất mạng) → `MapErrorState` nêu nguyên nhân; bảng và biểu đồ vẫn hoạt động vì lấy từ API riêng. **Không tự thay bằng dịch vụ bản đồ khác.**
- Mỗi trang có 3 trạng thái: loading (skeleton), empty (chưa có dữ liệu + hướng dẫn import), error (thông báo + nút thử lại).

## 9. Nguyên tắc dữ liệu thật / DEMO

- Mỗi bảng dữ liệu có cột `is_demo`. Mọi giá trị DEMO hiển thị badge **DEMO** màu cam.
- KPI không có dữ liệu → hiển thị “Chưa có dữ liệu”, không hiển thị 0.
- Mỗi con số trên giao diện có thể truy về `data_sources` (tooltip “Nguồn”).
