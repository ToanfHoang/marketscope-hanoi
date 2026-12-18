# MarketScope – Hanoi Market Intelligence Platform

> **Understand Locations. Discover Opportunities.**
> Hệ thống Nghiên cứu thị trường & Location Intelligence cho **Thành phố Hà Nội** theo cấu trúc hành chính mới **126 đơn vị hành chính cấp xã** (51 phường, 75 xã – Nghị quyết 1656/NQ-UBTVQH15, hiệu lực 01/07/2025).

---

## 1. Dữ liệu thật đã tích hợp (kiểm định `passed: true`)

| Lớp dữ liệu | Quy mô thực tế | Nguồn |
|---|---|---|
| **Địa giới hành chính** | **126 ĐVHC** (51 phường, 75 xã) · 3.357,0 km² tính từ polygon | NQ 1656 + `vn-provinces-database` |
| **Dân số & diện tích 2025** | **8.807.523 người** · **3.359,77 km²** (khớp 126/126) | Công văn 2896/BNV-CQĐP (27/05/2025) |
| **Đối chiếu địa giới cũ → mới** | **126/126** mô tả thành phần sáp nhập trước 01/07/2025 | `sapnhapbando` / `vn-provinces-database` |
| **Đường phố, ngõ, ngách** | **14.134 đoạn** (3.467 đường chính, 4.651 phụ, 4.223 ngõ, 1.793 ngách) | OpenStreetMap (Overpass API) |
| **POI (10 danh mục)** | **10.915 điểm** (10.832 trong ranh giới Hà Nội) | OpenStreetMap (Overpass API) |
| **Địa điểm kinh doanh** | **6.726 điểm** (6.700 trong Hà Nội, gắn rõ `business_location`) | OpenStreetMap (Overpass API) |

## 2. Công nghệ sử dụng

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, TanStack Query, React Router.
- **Bản đồ:** WeMap GL JS (`wemap-gl-js` – https://wemap.vn) + GeoJSON layers + Supercluster clustering.
- **Backend:** Node.js, Express, TypeScript, `pg` (PostgreSQL/PostGIS), `zod` (validation), `multer`.
- **Database:** PostgreSQL + PostGIS (`ST_Contains`, `ST_Intersects`, `ST_DWithin`, `ST_Area`, `ST_Transform`, chỉ mục `GIST`).
- **Data Pipeline:** Python 3.13, GeoPandas, Shapely, Pandas, PyProj, Requests.

## 3. Hướng dẫn cài đặt & chạy dự án

### Bước 1: Cấu hình biến môi trường
```powershell
Copy-Item .env.example .env
```
Mở file `.env` và điền:
- `VITE_WEMAP_TOKEN=<API key lấy từ wemap.vn>`
- `DATABASE_URL=postgresql://postgres:<mật_khẩu>@localhost:5432/marketscope` *(nếu chưa cài PostgreSQL, Backend vẫn tự đọc 6 tập dữ liệu thật tại `data/processed/` và `data/geojson/`)*

### Bước 2: Chạy Backend API (cổng `4000`)
```powershell
cd backend
npm install
npm run build
npm test          # Chạy 7 unit test Weighted Scoring & 126 ĐVHC
npm start         # Chạy tại http://localhost:4000/api
```

### Bước 3: Chạy Frontend (cổng `5173`)
```powershell
cd frontend
npm install
npm run dev       # Mở trình duyệt tại http://localhost:5173
```

### Bước 4 (Tùy chọn): Chạy lại Data Pipeline hoặc nạp vào PostgreSQL + PostGIS
```powershell
# Tạo venv Python & cài thư viện
python -m venv .venv
.\.venv\Scripts\pip.exe install -r scripts\requirements.txt

# Chạy lại pipeline thu thập + làm sạch + Spatial Join + kiểm định
.\.venv\Scripts\python.exe scripts\run_pipeline.py

# Nạp toàn bộ dữ liệu vào PostgreSQL + PostGIS (sau khi cài PG + PostGIS)
.\.venv\Scripts\python.exe scripts\import\06_import_postgis.py
```

## 4. Cấu trúc thư mục

```
marketscope/
├── frontend/          # React + Vite + WeMap GL JS (7 module + 13 component bản đồ)
├── backend/           # Express + TypeScript (23 REST API + Weighted Scoring + tests)
├── database/          # SQL schema PostGIS (16 bảng, 5 hàm/trigger, 3 view, seeds)
├── scripts/           # Python pipeline (collect, clean, transform, validate, import)
├── data/              # Dữ liệu thô (bỏ qua trên Git), dữ liệu đã xử lý & GeoJSON
└── docs/              # Bộ tài liệu thiết kế, hướng dẫn sử dụng & bảo vệ đồ án
```

## 5. Danh mục tài liệu dự án (`docs/`)

- [PROJECT_PLAN.md](docs/PROJECT_PLAN.md) – Kế hoạch phát triển theo 9 phase
- [SYSTEM_OVERVIEW.md](docs/SYSTEM_OVERVIEW.md) – Kiến trúc 4 tầng & luồng dữ liệu
- [DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md) – Thiết kế 16 bảng PostGIS & Spatial Join
- [DATA_DICTIONARY.md](docs/DATA_DICTIONARY.md) – Từ điển dữ liệu 6 dataset
- [DATA_SOURCES.md](docs/DATA_SOURCES.md) – Nguồn dữ liệu, giấy phép & giới hạn
- [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) – Tài liệu 23 REST API
- [ANALYSIS_METHODOLOGY.md](docs/ANALYSIS_METHODOLOGY.md) – Công thức & Weighted Scoring Model
- [DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) – Hệ thống thiết kế giao diện & wireframe
- [TEST_REPORT.md](docs/TEST_REPORT.md) – Báo cáo kiểm thử nghiệm thu
- [USER_GUIDE.md](docs/USER_GUIDE.md) – Hướng dẫn sử dụng 13 bước
- [DEFENSE_GUIDE.md](docs/DEFENSE_GUIDE.md) – **Bộ 36 câu hỏi & kịch bản bảo vệ trước giảng viên**
