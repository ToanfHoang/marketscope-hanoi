# PROJECT_PLAN – MarketScope (Hanoi Market Intelligence Platform)

> *Understand Locations. Discover Opportunities.*
> Tài liệu kết quả **PHASE 0 – Project Discovery**. Cập nhật: 18/12/2026.

---

## 1. Kết quả kiểm tra thư mục dự án

| Hạng mục | Hiện trạng |
|---|---|
| Workspace `d:\TMDT` | **Trống** trước khi bắt đầu – không có code, package hay dữ liệu có sẵn |
| Thư mục dự án | Tạo mới `d:\TMDT\marketscope\` |
| File đã tạo trong Phase 0 | `.gitignore`, `.env.example`, `docs/PROJECT_PLAN.md` |
| Git repository | Chưa khởi tạo (sẽ `git init` đầu Phase 1) |

## 2. Kết quả kiểm tra môi trường

| Công cụ | Trạng thái | Ghi chú / hành động |
|---|---|---|
| Node.js | ✅ v26.13.1 | Đủ cho Vite + React + Express |
| npm | ✅ 11.20.0 | Dùng npm (pnpm không cài – không cần) |
| Git | ✅ 2.56.0 | |
| Python | ✅ 3.13.0 (`%LOCALAPPDATA%\Programs\Python\Python313`) | Lệnh `python` trong PATH đang trỏ vào alias Microsoft Store → sẽ tạo **virtualenv** `.venv` cho pipeline |
| pandas / geopandas / shapely / pyproj | ❌ Chưa cài | Cài trong `.venv` ở Phase 4 (có wheel cho Python 3.13) |
| PostgreSQL | ❌ Không tìm thấy | **Cần cài** – xem câu hỏi Q3 |
| PostGIS | ❌ | Cài kèm PostgreSQL (Stack Builder) |
| Docker | ❌ Không có | Phương án thay thế cho PostgreSQL |

## 3. Kiểm tra cấu hình WeMap

### 3.1. Nền tảng đã xác nhận: **WeMap Việt Nam** (https://wemap.vn)
- Tài liệu chính thức: **https://docs.wemap.asia** (Web SDK, API docs). *Không* dùng tài liệu developers.getwemap.com (đó là Wemap của Pháp – sản phẩm khác, dùng `emmid`).
- Thư viện web: **`wemap-gl-js`** (`npm install wemap-gl-js`, import CSS `wemap-gl-js/dist/wemap-gl.css`), namespace `wemapgl`.
- Xác thực: **một access token duy nhất**, truyền qua option `accessToken` của `new wemapgl.Map({...})`. Với URL style/API gọi trực tiếp thì dùng tham số `?key=YOUR_API_KEY` (vd. `https://apis.wemap.asia/v2/styles/osm-bright/style.json?key=...`).
- **Không có EMMID** → bỏ biến `VITE_WEMAP_EMMID`, thay bằng `VITE_WEMAP_STYLE` (tùy chọn; mặc định `wemap://osm-bright/style.json`).
- Token: **chưa có trong cuộc trò chuyện** – bạn điền trực tiếp vào `.env`.

### 3.2. Năng lực SDK theo tài liệu (dùng cho MarketScope)
| Nhu cầu | Cách làm theo docs.wemap.asia |
|---|---|
| Khởi tạo, zoom, pan | `new wemapgl.Map({accessToken, container, center, zoom})`, `NavigationControl` |
| GeoJSON, polygon, polyline, choropleth | *Sources* + *Style layers* (`addSource`, `addLayer`, expressions) – tương thích MapLibre/Mapbox GL |
| Marker, popup | Mục *Markers and controls* |
| Click/hover, highlight | Mục *User interaction / Events* |
| Tìm kiếm địa chỉ | Plugin **WeGeocoder** (`wemapgl.WeGeocoder`, `weGeoCoderProvider({version: 2})`) + Geocode API v2 |
| Đổi style nền | Plugin **WeStyleSelector** |
| Clustering | Xác minh tùy chọn cluster của GeoJSON source (mục *Sources*) ở Phase 3; nếu không có → cluster ở backend bằng PostGIS |

> [!NOTE]
> Search của MarketScope kết hợp: dữ liệu nội bộ (xã/phường, POI, doanh nghiệp qua API riêng) + WeGeocoder cho địa chỉ chung.

> [!IMPORTANT]
> Mọi lời gọi API SDK sẽ được kiểm chứng với tài liệu/typings của package trước khi dùng. Tính năng nào SDK không hỗ trợ sẽ được ghi rõ giới hạn, không tự bịa API.

### 3.3. Cách đưa key vào dự án (khi đã có)
1. Sao chép `marketscope/.env.example` → `marketscope/.env` (sẽ có thêm `frontend/.env` khi tạo frontend ở Phase 2).
2. Điền: `VITE_WEMAP_TOKEN=<api key lấy từ tài khoản WeMap>`.
3. `.env` đã được chặn trong `.gitignore`. Code chỉ đọc qua `import.meta.env.VITE_WEMAP_TOKEN`.
4. Lưu ý: biến `VITE_*` vẫn được nhúng vào bundle trình duyệt (đặc điểm mọi SDK bản đồ phía client) → nên **giới hạn domain** cho token trong trang quản trị Wemap nếu có tùy chọn.

## 4. Nguồn dữ liệu Hà Nội (dự kiến – sẽ xác minh ở Phase 4)

| Dataset | Nguồn ưu tiên | Nguồn bổ sung | Rủi ro / giới hạn |
|---|---|---|---|
| Danh mục 126 xã/phường (tên, loại, mã) | Nghị quyết 1656/NQ-UBTVQH15 (16/06/2025); danh mục mã ĐVHC mới của Cục Thống kê | Repo mở `thanglequoc/vietnamese-provinces-database` (để đối chiếu) | Phải đối chiếu đủ **51 phường + 75 xã** |
| Polygon ranh giới | Dữ liệu ranh giới mới công bố công khai (nếu có, dạng GeoJSON/SHP) | OpenStreetMap (Overpass), repo mở GeoJSON 3.321 xã | Ranh giới cộng đồng **không phải bản đồ pháp lý** → ghi rõ trong DATA_SOURCES |
| Diện tích, dân số theo ĐVHC mới | Số liệu trong Đề án/Nghị quyết sắp xếp (diện tích tự nhiên, quy mô dân số từng xã/phường mới) | Cục Thống kê Hà Nội | Năm số liệu có thể khác nhau; nếu không có → **để trống, không suy đoán** |
| Đường, ngõ, ngách | OpenStreetMap `highway=*` (ODbL) | – | Số lượng rất lớn → truy vấn theo bbox + ngưỡng zoom |
| POI | OpenStreetMap (amenity, shop, office, tourism, healthcare…) | – | **Không bao phủ toàn bộ** cơ sở kinh doanh → ghi chú trên UI |
| Doanh nghiệp | Xem câu hỏi Q4 | OSM `office=company`, `shop=*` (chỉ là *địa điểm kinh doanh*) | Không scrape masothue/Cổng ĐKKD trái điều khoản; phân biệt *doanh nghiệp đăng ký* ≠ *cửa hàng/chi nhánh* |
| Data sources | Bảng `data_sources` lưu URL, giấy phép, ngày thu thập, giới hạn | – | – |

**Dữ liệu cũ (trước 07/2025):** chỉ lưu như dữ liệu lịch sử, có bảng đối chiếu `legacy_unit → new_unit`. Không cộng dồn dân số các đơn vị cũ khi đơn vị bị chia tách một phần; trường hợp đó đánh dấu “ước tính” hoặc để trống.

**Dữ liệu DEMO:** chỉ dùng ở Phase 2 cho giao diện, mọi bản ghi có cờ `is_demo = true` và hiển thị nhãn **DEMO** trên UI; xóa khi có dữ liệu thật.

## 5. Kiến trúc đề xuất (tóm tắt – chi tiết ở Phase 1)

```mermaid
flowchart LR
  subgraph Pipeline["Python pipeline (scripts/)"]
    C[collect] --> CL[clean] --> N[normalize] --> V[validate] --> SJ[spatial join] --> I[import]
  end
  I --> DB[(PostgreSQL + PostGIS)]
  DB --> API["Express + TypeScript REST API"]
  API --> FE["React + Vite + Tailwind + shadcn/ui + Recharts"]
  FE --> WM["WeMap JS SDK (bản đồ)"]
```

- **Frontend:** React, TypeScript, Vite, Tailwind, shadcn/ui, Recharts, React Router, TanStack Query.
- **Backend:** Node.js, Express, TypeScript, `zod` (validation).
- **DB:** PostgreSQL + PostGIS. Truy cập DB bằng **`pg` (node-postgres) + file SQL thuần** (quyết định ở Phase 1): Prisma không hỗ trợ kiểu `geometry` gốc nên đằng nào cũng phải viết SQL thô cho phần không gian; dùng một cách duy nhất giúp dễ hiểu và dễ giải thích hơn.
- **Pipeline:** Python 3.13 + pandas, geopandas, shapely, requests (Overpass API).

## 6. Kế hoạch triển khai theo thứ tự ưu tiên

| Phase | Nội dung | Kết quả kiểm thử | Phụ thuộc |
|---|---|---|---|
| **0** | Discovery (tài liệu này) | ✅ | – |
| **1** | Kiến trúc, DB schema, API spec, design system, wireframe các trang | Tài liệu `SYSTEM_OVERVIEW`, `DATABASE_DESIGN`, `API_DOCUMENTATION`, `DATA_DICTIONARY` | Trả lời Q1–Q5 |
| **2** | Frontend: layout, sidebar, 7 module, onboarding, loading/empty/error state, dữ liệu DEMO có nhãn | Chạy `npm run dev`, điều hướng đủ trang, không có nút chết | Phase 1 |
| **3** | Tích hợp WeMap: khởi tạo, ranh giới, layer control, popup, search, cluster, highlight, fallback | Kiểm tra thực tế trên trình duyệt | **Token + EMMID** |
| **4** | Data pipeline thật: địa giới → đường → POI → dân số → doanh nghiệp; validate chất lượng | Báo cáo chất lượng dữ liệu (đủ 126 ĐVHC, tọa độ trong Hà Nội, không trùng) | Python venv, mạng |
| **5** | PostgreSQL/PostGIS, REST API, spatial query, spatial join, pagination | Test API, test spatial join | **PostgreSQL + PostGIS** |
| **6** | Analytics: dân số, POI, doanh nghiệp, so sánh, Weighted Scoring, kịch bản | Unit test công thức chuẩn hóa & điểm | Phase 5 |
| **7** | Integration: bỏ hardcode/DEMO, nối FE ↔ API ↔ DB ↔ WeMap | E2E user journey 13 bước | 3, 5, 6 |
| **8** | Testing toàn diện + Import/Export | Checklist nghiệm thu Phần 14 | 7 |
| **9** | Tài liệu cuối: README, USER_GUIDE, DEFENSE_GUIDE, … | Sẵn sàng demo | 8 |

> [!NOTE]
> Phase 4 (dữ liệu) có thể chạy song song với Phase 2–3 vì không phụ thuộc giao diện. Nếu WeMap key đến muộn, Phase 3 sẽ dời sau Phase 5 mà không chặn các phase khác.

**Thứ tự ưu tiên khi thời gian hạn chế:** (1) dữ liệu 126 ĐVHC + dân số đúng nguồn → (2) bản đồ WeMap + layer → (3) Decision Support → (4) Analytics → (5) Import/Export, Dark mode.

## 7. Rủi ro chính

| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| Token WeMap sai/hết hạn (lỗi 401) | Trung bình | MapErrorState hiển thị nguyên nhân; bảng/biểu đồ vẫn chạy |
| Không có polygon chính thức cho 126 ĐVHC mới | Cao | Dùng nguồn mở có ghi nguồn + kiểm tra đủ 126 + ghi rõ “không phải bản đồ pháp lý” |
| Thiếu dân số theo ĐVHC mới | Trung bình | Lấy từ Đề án/Nghị quyết; thiếu thì để trống, không nội suy tùy tiện |
| Dữ liệu doanh nghiệp đăng ký khó thu thập hợp pháp | Cao | Phân biệt rõ loại dữ liệu; cơ chế Import CSV |
| Đường/ngõ OSM quá lớn | Trung bình | Bbox query, giới hạn zoom, đơn giản hóa geometry |
| Chưa có PostgreSQL | Trung bình | Cài đặt đầu Phase 5 (Q3) |

## 8. Thông tin còn thiếu (cần bạn trả lời)

- **Q1.** ✅ Đã xác nhận: WeMap Việt Nam (wemap.vn), chỉ cần access token, không có EMMID. Token điền thẳng vào `.env`.
- **Q2.** ✅ Hạn bảo vệ: ~2 tuần (dự kiến **01/01/2027**) → xem lịch mục 9.
- **Q3.** ✅ PostgreSQL cài bằng bộ cài EDB + Stack Builder → PostGIS (hướng dẫn mục 10).
- **Q4.** ✅ Không có dữ liệu doanh nghiệp sẵn → dùng *địa điểm kinh doanh* từ OSM (`office=*`, `shop=*`, `craft=*`…), gắn `entity_type = 'business_location'`, ghi rõ **không phải doanh nghiệp đăng ký**; kèm chức năng Import CSV để bổ sung dữ liệu hợp pháp sau này.
- **Q5.** ✅ Có đưa lên GitHub → `git init` ở Phase 1; cần URL repo khi push (hỏi lại lúc đó).

## 9. Lịch 14 ngày (18/12/2026 → 01/01/2027)

| Ngày | Phase | Mốc kiểm tra |
|---|---|---|
| 18/12 | 0 + 1 | Tài liệu kiến trúc, DB, API, design system |
| 19–21/12 | 2 – Frontend | 7 module điều hướng được, nhãn DEMO |
| 20–22/12 (song song) | 4 – Data pipeline | Đủ 126 ĐVHC, POI, đường, báo cáo chất lượng |
| 22–23/12 | 3 – WeMap | Bản đồ thật chạy trên trình duyệt |
| 23–25/12 | 5 – Backend + DB | API + spatial join chạy với dữ liệu thật |
| 26–27/12 | 6 – Analytics | Scoring có unit test |
| 28/12 | 7 – Integration | User journey 13 bước không dùng DEMO |
| 29/12 | 8 – Testing | Checklist nghiệm thu |
| 30/12 | 9 – Docs | DEFENSE_GUIDE, USER_GUIDE |
| 31/12 | Dự phòng | Tập thuyết trình |

> [!WARNING]
> Lịch rất sát. Nếu trễ, cắt theo thứ tự: Dark mode → Heatmap → so sánh kịch bản → import GeoJSON (giữ import CSV).

## 10. Việc bạn cần làm song song: cài PostgreSQL + PostGIS (cần trước 23/12)
1. Tải bộ cài **PostgreSQL 17 cho Windows** tại https://www.postgresql.org/download/windows/ (EDB installer).
2. Cài mặc định, cổng `5432`, **ghi nhớ mật khẩu user `postgres`**. Tích chọn **Stack Builder**.
3. Cuối cài đặt, mở Stack Builder → chọn server PostgreSQL 17 → *Spatial Extensions* → **PostGIS 3.x Bundle** → cài.
4. Kiểm tra: mở *SQL Shell (psql)*, đăng nhập rồi chạy `CREATE EXTENSION postgis; SELECT postgis_full_version();`.
5. Báo lại cho mình khi xong (không cần gửi mật khẩu – điền vào `DATABASE_URL` trong `.env`).
