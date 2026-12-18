# API_DOCUMENTATION – Thiết kế REST API MarketScope

> Base URL (môi trường phát triển): `http://localhost:4000/api`
> Mọi endpoint đều validate tham số đầu vào bằng `zod` và trả về JSON theo cấu trúc thống nhất.

## 1. Cấu trúc Response thống nhất

### Thành công
```json
{
  "success": true,
  "data": { },
  "meta": {
    "page": 1,
    "limit": 50,
    "total": 126,
    "totalPages": 3,
    "isDemo": false,
    "updatedAt": "2026-12-20T08:00:00Z"
  }
}
```

### Lỗi
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Tổng trọng số phải bằng 100%.",
    "details": [{ "field": "weights", "issue": "sum = 95" }]
  }
}
```

Mã lỗi chuẩn: `VALIDATION_ERROR` (400), `NOT_FOUND` (404), `CONFLICT` (409), `INTERNAL_ERROR` (500).

### Tham số dùng chung
- **Phân trang:** `page` (mặc định `1`), `limit` (mặc định `50`, tối đa `200`).
- **Bounding Box (lọc theo khung nhìn bản đồ):** `bbox=minLng,minLat,maxLng,maxLat` (vd: `105.78,20.99,105.88,21.06`).
- **Định dạng hình học:** `format=json` (mặc định, nhẹ cho bảng) hoặc `format=geojson` (FeatureCollection cho WeMap).

---

## 2. Danh sách Endpoint

### 2.1. Dashboard & Tìm kiếm chung
| Method | Endpoint | Mô tả | Query / Body chính |
|---|---|---|---|
| `GET` | `/api/dashboard/summary` | Trả về 6 KPI tổng quan, dữ liệu 5 biểu đồ, danh sách Market Insights tự động tính từ DB, nguồn & thời điểm cập nhật | – |
| `GET` | `/api/search` | Tìm kiếm gộp (xã/phường, đường, POI, doanh nghiệp) cho thanh search trên Header và Market Map | `q` (bắt buộc, ≥ 2 ký tự), `types=unit,road,poi,business`, `limit=10` |

### 2.2. Địa giới hành chính & Đường phố
| Method | Endpoint | Mô tả | Query chính |
|---|---|---|---|
| `GET` | `/api/provinces` | Danh sách tỉnh/thành (Hà Nội) kèm ranh giới GeoJSON | `format=json\|geojson` |
| `GET` | `/api/administrative-units` | Danh sách 126 xã/phường (51 phường, 75 xã) kèm thống kê từ `v_admin_unit_stats` | `unitType=phuong\|xa`, `search`, `format=json\|geojson`, `simplified=true\|false`, `sortBy`, `order=asc\|desc`, `page`, `limit` |
| `GET` | `/api/administrative-units/:id` | Chi tiết 1 xã/phường: diện tích, dân số, mật độ, phân bố POI theo 10 nhóm, phân bố DN theo ngành, danh sách đơn vị cũ đối chiếu (`legacy_units`) | – |
| `GET` | `/api/roads` | Danh sách đoạn đường/ngõ/ngách dạng GeoJSON | `bbox` (bắt buộc khi `format=geojson`), `roadClass=main\|secondary\|local\|alley\|sub_alley`, `adminUnitId`, `search`, `zoom` (tự lọc mức chi tiết theo zoom), `limit` |

### 2.3. POI
| Method | Endpoint | Mô tả | Query chính |
|---|---|---|---|
| `GET` | `/api/pois/categories` | 10 nhóm POI kèm màu, icon và tổng số bản ghi | – |
| `GET` | `/api/pois` | Danh sách POI (JSON cho bảng hoặc GeoJSON cho bản đồ) | `bbox`, `categoryId`, `subcategory`, `adminUnitId`, `search`, `format=json\|geojson`, `page`, `limit` |

### 2.4. Doanh nghiệp / Địa điểm kinh doanh
| Method | Endpoint | Mô tả | Query chính |
|---|---|---|---|
| `GET` | `/api/businesses/categories` | 11 nhóm ngành nghề kèm mã VSIC, màu và số lượng | – |
| `GET` | `/api/businesses` | Danh sách doanh nghiệp / địa điểm kinh doanh | `bbox`, `categoryId`, `entityType`, `adminUnitId`, `verificationStatus`, `search`, `format=json\|geojson`, `page`, `limit` |

### 2.5. Analytics (Module 3, 4, 5)
| Method | Endpoint | Mô tả | Query chính |
|---|---|---|---|
| `GET` | `/api/analytics/population` | Thống kê dân số 126 xã/phường, tỷ trọng %, top 10, dữ liệu scatter (dân số vs doanh nghiệp), cảnh báo nếu khác `stat_year` | `unitType`, `compareIds=1,2,3` (tối đa 5) |
| `GET` | `/api/analytics/pois` | KPI POI, phân bố 10 danh mục, top 10 xã/phường, mật độ POI, phân tích theo ngành gợi ý (vd: `cafe`) | `categoryId`, `compareIds=1,2`, `businessFocus=cafe\|...` |
| `GET` | `/api/analytics/businesses` | Phân bố DN theo ngành, theo xã/phường, top 10, tương quan dân số – DN, phân tích cạnh tranh theo ngành đã chọn | `categoryId`, `entityType`, `compareIds` |

### 2.6. Phân tích không gian & Hỗ trợ quyết định (Module 2 & 6)
| Method | Endpoint | Mô tả | Request Body / Query |
|---|---|---|---|
| `GET` | `/api/analysis/nearby` | Phân tích vùng xung quanh 1 điểm trên bản đồ (500m, 1km, 3km) bằng `ST_DWithin` | `lng` (bắt buộc), `lat` (bắt buộc), `radii=500,1000,3000` |
| `POST` | `/api/analysis/score` | Chạy Weighted Scoring Model cho 126 xã/phường, trả về Top 5 + toàn bộ bảng xếp hạng, điểm từng tiêu chí và lời giải thích | Xem ví dụ bên dưới |
| `POST` | `/api/scenarios` | Lưu kịch bản phân tích (tên, ngành, trọng số, kết quả) | `{ name, businessType, customLabel?, description?, weights }` |
| `GET` | `/api/scenarios` | Danh sách các kịch bản đã lưu | `page`, `limit` |
| `GET` | `/api/scenarios/:id` | Xem lại chi tiết 1 kịch bản kèm kết quả đã lưu | – |
| `DELETE` | `/api/scenarios/:id` | Xóa kịch bản đã lưu | – |

#### Ví dụ Body `POST /api/analysis/score`
```json
{
  "businessType": "cafe",
  "weights": [
    { "criterion": "population_density", "weight": 30, "direction": "positive" },
    { "criterion": "education_pois",     "weight": 15, "direction": "positive" },
    { "criterion": "office_businesses",  "weight": 15, "direction": "positive" },
    { "criterion": "transport_pois",     "weight": 15, "direction": "positive" },
    { "criterion": "related_pois",       "weight": 15, "direction": "positive" },
    { "criterion": "competitors",        "weight": 10, "direction": "negative" }
  ]
}
```
Ràng buộc validate: tổng `weight` phải bằng `100` (sai số cho phép `±0.01`), mỗi `weight` nằm trong `[0, 100]`, không trùng `criterion`.

### 2.7. Quản lý dữ liệu, Import & Export (Module 7)
| Method | Endpoint | Mô tả | Query / Body chính |
|---|---|---|---|
| `GET` | `/api/data-sources` | Danh sách nguồn dữ liệu, URL, giấy phép, ngày cập nhật, giới hạn | – |
| `GET` | `/api/data-quality` | Thống kê chất lượng từ `v_data_quality` và lịch sử `import_jobs` | – |
| `POST` | `/api/import` | Import file CSV hoặc GeoJSON (multipart/form-data), kiểm định tọa độ, kiểm tra trùng, chạy Spatial Join và trả báo cáo lỗi | `dataset`, `sourceId`, `file` |
| `GET` | `/api/export/csv` | Xuất CSV (UTF-8 có BOM để mở đẹp trong Excel tiếng Việt) | `dataset=pois\|businesses\|administrative_units\|scenario`, `scenarioId?`, kèm các bộ lọc tương ứng |
