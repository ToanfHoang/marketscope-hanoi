# TEST_REPORT – Báo cáo Kiểm thử Nghiệm thu MarketScope (Phase 8)

> Ngày kiểm thử: **18/12/2026**
> Môi trường: Windows · Node v26.13.1 · Python 3.13.0 · WeMap GL JS v0.0.4 · Backend `:4000` · Frontend `:5173`

## 1. Tổng kết kiểm thử

| Hạng mục | Số bài test | Kết quả | Ghi chú |
|---|---:|---|---|
| **Backend Unit Tests** (`npm test`) | 7 | ✅ **7/7 PASS** | Weighted Scoring, edge cases (`max=min`, `null`), 126 ĐVHC, Haversine |
| **Backend REST API Integration** | 18 nhóm | ✅ **18/18 PASS** | Đủ CRUD kịch bản, validation HTTP 400, GeoJSON, CSV BOM |
| **Data Pipeline Quality Validation** | 6 dataset | ✅ **6/6 PASS** | `validation_report.json`: `passed: true` |
| **Frontend + Backend TypeScript Build** | 2 | ✅ **2/2 PASS** | `tsc` & `tsc -b && vite build` 0 lỗi |
| **Browser E2E (8 trang + WeMap GL JS)** | 8 trang | ✅ **8/8 PASS** | **0 console error · 0 network error** |

## 2. Chi tiết kiểm thử trình duyệt (E2E)

1. **Dashboard (`/`):** KPI thật khớp 100% (`3.359,77 km²`, `8.807.523 người`, `126 ĐVHC`, `10.832 POI`, `6.700 địa điểm KD`, mật độ TB `2.622 người/km²`), Choropleth 126 xã/phường, 5 biểu đồ, 4 nhận định tự động, huy hiệu *Dữ liệu thật Hà Nội*.
2. **Bản đồ thị trường (`/map`):** WeMap GL JS tải nền Hà Nội sắc nét (HTTP 200), 126 polygon ranh giới thật, cụm POI gom nhóm (`1.9k`, `934`, `578`, `434`...) phủ khắp Hà Nội, bảng chi tiết kèm **Đối chiếu địa giới trước 01/07/2025**, phân tích bán kính 500m / 1km / 3km.
3. **Phân tích dân cư (`/population`):** Đủ 126 xã/phường (51 phường, 75 xã), so sánh tối đa 5 khu vực, Choropleth, Top 10, Pie tỷ trọng, Scatter plot, phân trang 12 dòng/trang, xuất CSV.
4. **Phân tích POI (`/poi`):** 10.832 POI, 10 danh mục, so sánh 2 khu vực mở Quán cà phê, bảng phân trang backend (`Trang 1 / 903`), định vị lên bản đồ.
5. **Phân tích doanh nghiệp (`/business`):** 6.700 địa điểm KD (tách biệt rõ `entity_type`), Competitive Analysis theo ngành, bảng phân trang backend, xuất CSV.
6. **Hỗ trợ quyết định (`/decision`):** Chấm điểm 126 xã/phường qua `POST /api/analysis/score` (Top 1 Hoàn Kiếm `68,7đ`), Radar chart, bản đồ điểm 126 polygon, lưu/xóa kịch bản, in báo cáo.
7. **Quản lý dữ liệu (`/data`):** 5 dòng thống kê chất lượng dữ liệu, 4 nguồn dữ liệu có URL & giới hạn, import kiểm định CSV/GeoJSON, xuất CSV.
8. **Giới thiệu (`/about`):** Kiến trúc 4 tầng, 6 thuật ngữ chuyên môn, nguyên tắc minh bạch dữ liệu.

## 3. Lỗi đã phát hiện & sửa ngay trong Phase 7–8

- **Lỗi `maxLimit = 200` trên `/api/pois` và `/api/businesses`:** Khiến bản đồ chỉ nhận 200/10.832 POI. Đã nâng giới hạn cho chế độ bản đồ (`12.000`) và xác minh lại cụm POI (`1.9k`, `934`, `578`...) hiển thị đầy đủ trên toàn Hà Nội.
