# DEFENSE_GUIDE – Bộ câu hỏi & Kịch bản Bảo vệ Đồ án MarketScope

> Tài liệu chuẩn bị bảo vệ trước giảng viên môn Thương mại điện tử.
> Gồm **36 câu hỏi trọng tâm** chia thành 5 nhóm. Mỗi câu có đủ: **Trả lời ngắn**, **Giải thích chi tiết**, **Ví dụ trong MarketScope** và **Câu hỏi phụ giảng viên hay hỏi tiếp**.

---

## NHÓM 1: KIẾN THỨC HỆ THỐNG

### 1. Market Research (Nghiên cứu thị trường) là gì?
- **Trả lời ngắn:** Là quá trình thu thập, phân tích dữ liệu về khách hàng, đối thủ và bối cảnh thị trường để hỗ trợ quyết định kinh doanh dựa trên bằng chứng thay vì cảm tính.
- **Giải thích chi tiết:** Giúp doanh nghiệp trả lời các câu hỏi cốt lõi: khách hàng đang tập trung ở đâu, nhu cầu thế nào, mức độ cạnh tranh ra sao và khu vực nào còn khoảng trống thị trường.
- **Ví dụ trong MarketScope:** Module 3–5 cung cấp số liệu dân cư (8,8 triệu người), tiện ích (10.832 POI) và mức độ tập trung địa điểm kinh doanh (6.700 điểm) cho từng xã/phường Hà Nội.
- **Câu hỏi phụ:** *Nghiên cứu thị trường truyền thống khác gì nghiên cứu có yếu tố không gian?* → Truyền thống thường tổng hợp theo bảng/biểu mẫu chung; thêm yếu tố không gian giúp biết chính xác "ở vị trí nào, trong bán kính 500m có bao nhiêu trường học và đối thủ".

### 2. Location Intelligence (Trí tuệ địa điểm) là gì?
- **Trả lời ngắn:** Là việc kết hợp dữ liệu không gian (bản đồ, tọa độ) với dữ liệu kinh doanh (dân số, cửa hàng, tiện ích) để phát hiện cơ hội theo từng vị trí cụ thể.
- **Giải thích chi tiết:** Không dừng ở việc "vẽ điểm lên bản đồ", Location Intelligence biến dữ liệu vị trí thành chỉ số so sánh (mật độ, phân bố cụm, vùng ảnh hưởng) phục vụ mở điểm bán, marketing địa phương và logistics.
- **Ví dụ trong MarketScope:** Người dùng chọn 1 điểm trên WeMap, hệ thống tính trong bán kính 500m / 1km / 3km có bao nhiêu POI và đối thủ (ví dụ quanh Hồ Hoàn Kiếm bán kính 1km có 1.594 POI và 1.433 địa điểm KD).
- **Câu hỏi phụ:** *Website chỉ có Google Maps gắn pin có phải Location Intelligence không?* → Chưa, vì nó chỉ hiển thị vị trí chứ chưa phân tích mật độ, tương quan hay chấm điểm so sánh khu vực.

### 3. Decision Support System (DSS – Hệ thống hỗ trợ ra quyết định) là gì?
- **Trả lời ngắn:** Là hệ thống thông tin giúp người ra quyết định phân tích dữ liệu, thử nhiều kịch bản giả định và so sánh phương án một cách minh bạch.
- **Giải thích chi tiết:** DSS **hỗ trợ** chứ không thay thế con người; người dùng chủ động đặt tiêu chí, trọng số và xem tác động lên kết quả xếp hạng.
- **Ví dụ trong MarketScope:** Module 6 cho phép chọn 7 loại hình kinh doanh, kéo thanh trọng số (tổng 100%), chạy Weighted Scoring trên 126 xã/phường và lưu lại nhiều kịch bản để so sánh.
- **Câu hỏi phụ:** *Tại sao nhóm không tuyên bố đây là hệ thống dự báo lợi nhuận?* → Vì lợi nhuận còn phụ thuộc giá thuê mặt bằng, chất lượng sản phẩm, vốn và vận hành — những yếu tố không có trong dữ liệu địa lý công khai.

### 4. Hệ thống giải quyết vấn đề gì?
- **Trả lời ngắn:** Giải quyết tình trạng chọn mặt bằng kinh doanh theo cảm tính và dữ liệu thị trường Hà Nội bị phân mảnh, đặc biệt sau khi Hà Nội chuyển sang mô hình 126 xã/phường mới từ 01/07/2025.
- **Giải thích chi tiết:** Chủ cửa hàng nhỏ khó tự gom ranh giới hành chính mới, dân số, POI và đối thủ vào một nơi để so sánh công bằng. MarketScope chuẩn hóa toàn bộ 6 lớp dữ liệu vào một nền tảng thống nhất.
- **Ví dụ trong MarketScope:** Chỉ với vài cú click ở Module 2 và 6, người muốn mở quán cà phê có ngay Top 5 phường tiềm năng kèm lý do xếp hạng và biểu đồ Radar.
- **Câu hỏi phụ:** *Điểm khác biệt lớn nhất của đồ án so với các web bản đồ cũ?* → Chuẩn hóa hoàn toàn theo địa giới mới **126 xã/phường (NQ 1656)** kèm bảng đối chiếu địa giới cũ và công thức chấm điểm minh bạch.

### 5. Người dùng mục tiêu là ai?
- **Trả lời ngắn:** Chủ cửa hàng/startup sắp mở điểm bán tại Hà Nội, bộ phận phát triển mặt bằng của chuỗi bán lẻ/F&B, và sinh viên/nhà nghiên cứu thị trường.
- **Giải thích chi tiết:** Mỗi nhóm dùng theo góc độ riêng: chủ quán nhỏ dùng tính năng bán kính 500m–3km và Decision Support; chuỗi bán lẻ dùng so sánh đa khu vực và xuất CSV; sinh viên dùng 3 trang Analytics và bảng chất lượng dữ liệu.
- **Ví dụ trong MarketScope:** Onboarding modal và nút "In báo cáo phân tích" được thiết kế để người dùng không chuyên GIS vẫn thao tác được ngay.
- **Câu hỏi phụ:** *Nếu người dùng chưa biết thuật ngữ GIS như Choropleth hay POI thì sao?* → Mọi thuật ngữ đều có icon `(i)` Tooltip giải thích tiếng Việt ngay tại chỗ và mục Từ điển ở trang Giới thiệu.

---

## NHÓM 2: KIẾN THỨC BẢN ĐỒ

### 6. WeMap SDK là gì?
- **Trả lời ngắn:** Là bộ công cụ phát triển bản đồ WebGL của **WeMap Việt Nam (`wemap-gl-js`)**, cho phép nhúng bản đồ số Việt Nam tương tác cao vào ứng dụng web.
- **Giải thích chi tiết:** SDK cung cấp bản đồ nền vector tối ưu cho đường phố, sông hồ, địa danh tiếng Việt, đồng thời cho phép lập trình viên phủ thêm các lớp GeoJSON tùy chỉnh (polygon, đường, điểm, cụm) trực tiếp trên GPU.
- **Ví dụ trong MarketScope:** File `MarketMap.tsx` khởi tạo `new wemapgl.Map({ accessToken, container, style, center, zoom })` và phủ 5 lớp dữ liệu Hà Nội lên trên.
- **Câu hỏi phụ:** *WeMap Việt Nam (wemap.vn) có dùng EMMID không?* → Không. EMMID là khái niệm của Wemap bên Pháp (`getwemap.com`); WeMap Việt Nam chỉ dùng 1 `accessToken` duy nhất (`VITE_WEMAP_TOKEN`).

### 7. SDK khác API như thế nào?
- **Trả lời ngắn:** **API** là giao thức/đầu mối để gửi yêu cầu lấy dữ liệu (thường dạng JSON); **SDK** là bộ thư viện hoàn chỉnh (gồm code, CSS, UI control) tích hợp sẵn vào ứng dụng và tự gọi API bên dưới.
- **Giải thích chi tiết:** Ví dụ WeMap Tile/Style API trả về dữ liệu mảnh bản đồ, còn `wemap-gl-js` SDK lo toàn bộ việc vẽ WebGL, xử lý kéo thả, phóng to/thu nhỏ, gom cụm Supercluster và sự kiện click.
- **Ví dụ trong MarketScope:** Frontend dùng **WeMap SDK** để vẽ bản đồ, và gọi **REST API** tự xây dựng (`/api/administrative-units`, `/api/pois`, `/api/analysis/score`) để lấy dữ liệu thị trường.
- **Câu hỏi phụ:** *Nếu mất kết nối máy chủ WeMap thì trang web có bị sập không?* → Không, `MarketMap.tsx` bắt sự kiện lỗi (401/mất mạng) và hiện `MapErrorState`, còn bảng và biểu đồ từ Backend vẫn chạy bình thường.

### 8. GeoJSON là gì?
- **Trả lời ngắn:** Là định dạng JSON chuẩn mở để biểu diễn các đối tượng địa lý kèm thuộc tính đi kèm.
- **Giải thích chi tiết:** Một `FeatureCollection` chứa danh sách các `Feature`; mỗi `Feature` gồm `geometry` (tọa độ hình học) và `properties` (tên phường, dân số, mật độ...).
- **Ví dụ trong MarketScope:** Endpoint `GET /api/administrative-units?format=geojson` trả về 126 `Feature` polygon xã/phường Hà Nội để `BoundaryLayer` vẽ lên WeMap.
- **Câu hỏi phụ:** *Thứ tự tọa độ trong GeoJSON là gì?* → `[longitude, latitude]` (kinh độ trước, vĩ độ sau — ví dụ Hà Nội là `[105.8342, 21.0278]`), ngược với cách viết thông thường `(vĩ độ, kinh độ)`.

### 9. Point, Polygon và Polyline (LineString) là gì?
- **Trả lời ngắn:** Là 3 kiểu hình học cơ bản trong GIS: **Point** là 1 điểm, **Polyline** là đường gấp khúc, **Polygon** là vùng khép kín.
- **Giải thích chi tiết:** Mỗi kiểu đại diện cho một loại thực thể địa lý khác nhau và cần cách vẽ (`circle`, `line`, `fill`) cũng như phép toán không gian riêng.
- **Ví dụ trong MarketScope:**
  - `Point`: 10.832 POI và 6.700 địa điểm kinh doanh.
  - `LineString / MultiLineString`: 14.134 đoạn đường, ngõ, ngách.
  - `Polygon / MultiPolygon`: ranh giới Hà Nội và 126 xã/phường.
- **Câu hỏi phụ:** *Tại sao ranh giới xã/phường lưu dạng `MultiPolygon` thay vì `Polygon`?* → Vì một số đơn vị có thể có vùng rời hoặc cù lao trên sông; `MultiPolygon` bao quát cả 1 hay nhiều mảnh mà không gây lỗi kiểu dữ liệu.

### 10. Latitude (Vĩ độ) và Longitude (Kinh độ) là gì?
- **Trả lời ngắn:** Là hai tọa độ góc trên hệ quy chiếu WGS84 (`EPSG:4326`) xác định vị trí bất kỳ trên Trái Đất: vĩ độ Bắc–Nam, kinh độ Đông–Tây.
- **Giải thích chi tiết:** Vĩ độ từ `-90°` đến `+90°` (xích đạo là `0°`), kinh độ từ `-180°` đến `+180°` (kinh tuyến gốc Greenwich là `0°`).
- **Ví dụ trong MarketScope:** Hà Nội nằm trong khoảng vĩ độ `20.56° – 21.39°N` và kinh độ `105.28° – 106.03°E`; hệ thống dùng đúng khung này để chặn dữ liệu tọa độ sai khi Import.
- **Câu hỏi phụ:** *Có thể dùng công thức Pythagore trực tiếp trên (lat, lng) để tính diện tích km² không?* → Không chính xác vì 1 độ kinh độ thay đổi theo vĩ độ; phải chuyển sang hệ tọa độ mét `EPSG:32648` (UTM 48N) hoặc dùng `::geography` trong PostGIS.

### 11. POI là gì?
- **Trả lời ngắn:** Point of Interest – địa điểm có ý nghĩa thực tế trong một khu vực như trường học, bệnh viện, quán ăn, siêu thị, ngân hàng, trạm xe buýt.
- **Giải thích chi tiết:** Mật độ và cơ cấu POI phản ánh sức hút lưu lượng người (foot traffic) và hệ sinh thái tiện ích của khu vực.
- **Ví dụ trong MarketScope:** 10.832 POI Hà Nội được chuẩn hóa thành 10 danh mục (Ăn uống nhiều nhất với 2.822 điểm, tiếp đến Mua sắm 2.238, Giao thông 2.126...).
- **Câu hỏi phụ:** *Dữ liệu POI từ OpenStreetMap có nhược điểm gì?* → Do cộng đồng đóng góp nên không bao phủ 100% cơ sở thực tế và thường đầy đủ hơn ở khu vực nội đô so với ngoại thành — MarketScope đã ghi rõ giới hạn này trên UI.

### 12. Choropleth Map là gì?
- **Trả lời ngắn:** Là bản đồ tô màu đậm–nhạt cho từng vùng hành chính dựa trên một chỉ số thống kê.
- **Giải thích chi tiết:** Giúp mắt người nhận diện ngay sự phân bố không gian (ví dụ nội đô mật độ cao đậm màu, ngoại thành thưa dân nhạt màu) mà không cần đọc từng dòng bảng.
- **Ví dụ trong MarketScope:** `PopulationChoropleth.tsx` dùng biểu thức `step` chia 5 bậc xanh lam theo mật độ dân số (từ `< 5.000` đến `> 35.000 người/km²`), còn thiếu dữ liệu tô màu xám nhạt.
- **Câu hỏi phụ:** *Tại sao nên tô Choropleth theo **mật độ dân số** thay vì **tổng dân số**?* → Vì xã ngoại thành diện tích lớn có thể đông dân hơn phường nội đô nhỏ nhưng sống rất thưa; mật độ phản ánh mức độ tập trung khách hàng chính xác hơn.

### 13. Heatmap là gì?
- **Trả lời ngắn:** Là bản đồ nhiệt biểu diễn cường độ tập trung của các điểm dữ liệu bằng dải màu chuyển liên tục (xanh → vàng → đỏ) không phụ thuộc ranh giới hành chính.
- **Giải thích chi tiết:** Rất hữu ích khi có hàng chục nghìn tọa độ điểm dày đặc (như quán ăn, giao dịch) để phát hiện "điểm nóng" ở cấp đường phố.
- **Ví dụ trong MarketScope:** Hệ thống ưu tiên Choropleth cho dữ liệu cấp xã/phường (126 vùng) và Clustering cho điểm POI/DN để giữ số đếm chính xác; kiến trúc WeMap GL JS sẵn sàng thêm layer `type: 'heatmap'` khi cần mở rộng.
- **Câu hỏi phụ:** *Khi nào nên dùng Choropleth, khi nào dùng Heatmap?* → Choropleth cho dữ liệu tổng hợp theo ranh giới (dân số theo phường); Heatmap cho dữ liệu điểm rời rạc dày đặc.

### 14. Clustering (Gom cụm điểm) là gì?
- **Trả lời ngắn:** Là kỹ thuật gom các điểm nằm gần nhau trên màn hình thành một vòng tròn hiển thị số lượng điểm bên trong, và tách dần khi người dùng phóng to.
- **Giải thích chi tiết:** Vẽ riêng lẻ 10.000 marker DOM sẽ làm trình duyệt đơ và rối mắt. Clustering bằng thuật toán **Supercluster** gom điểm theo bán kính pixel (`clusterRadius: 48`) giúp mượt ở 60 FPS.
- **Ví dụ trong MarketScope:** Trên `/map`, 10.832 POI được gom thành các cụm `1.9k`, `934`, `578`...; click vào cụm sẽ tự động zoom tới mức tách cụm (`getClusterExpansionZoom`).
- **Câu hỏi phụ:** *Nếu người dùng muốn xem từng điểm nhỏ ngay ở mức zoom trung bình thì làm sao?* → Có nút checkbox bật/tắt **Gom cụm điểm (Clustering)** trong `MapLayerControl`.

---

## NHÓM 3: KIẾN THỨC DỮ LIỆU

### 15. Dữ liệu trong MarketScope lấy từ đâu?
- **Trả lời ngắn:** 100% từ các nguồn công khai, hợp pháp và có truy vết trong bảng `data_sources`: Nghị quyết 1656, Công văn 2896/BNV-CQĐP (2025), repo mở `vietnamese-provinces-database` và OpenStreetMap (Overpass API).
- **Giải thích chi tiết:** Không scraping trái điều khoản các trang doanh nghiệp thương mại, không bịa số liệu. Mọi tập dữ liệu đều ghi rõ ngày thu thập (`18/12/2026`), giấy phép và giới hạn.
- **Ví dụ trong MarketScope:** Xem trực tiếp tại trang **Quản lý dữ liệu (`/data`)** hoặc file `docs/DATA_SOURCES.md`.
- **Câu hỏi phụ:** *Dữ liệu địa điểm kinh doanh từ OSM có phải danh sách doanh nghiệp đăng ký không?* → Không. Hệ thống gắn rõ `entity_type = 'business_location'` và cảnh báo trên UI để không đánh đồng với doanh nghiệp có mã số thuế.

### 16. Dữ liệu được xử lý qua các bước nào?
- **Trả lời ngắn:** Qua pipeline Python 6 bước tách biệt: **Collect → Clean → Normalize → Spatial Join → Validate → Import**.
- **Giải thích chi tiết:** Mỗi bước có 1 script riêng trong `scripts/` để dễ kiểm tra, tái lập và cập nhật định kỳ mà không sửa tay.
- **Ví dụ trong MarketScope:** Script `03_clean_and_normalize.py` lọc 10.933 POI thô xuống 10.915 POI sạch (khử trùng lặp trong ô ~11m) và tính diện tích 126 xã/phường = `3.357,0 km²`.
- **Câu hỏi phụ:** *Tại sao diện tích tính từ polygon (`3.357,0 km²`) lệch nhẹ so với diện tích chính thức (`3.359,77 km²`)?* → Chênh lệch chỉ `0,08%` do độ chính xác số hóa đường biên cộng đồng và phép chiếu bản đồ; hệ thống lưu cả hai cột `area_km2_official` và `area_km2_computed` để đối chiếu.

### 17. Làm thế nào xác định một POI thuộc xã/phường nào?
- **Trả lời ngắn:** Bằng kỹ thuật **Spatial Join**: biến tọa độ `(lng, lat)` của POI thành điểm hình học `Point`, rồi kiểm tra điểm đó nằm trong polygon xã/phường nào trong 126 đơn vị.
- **Giải thích chi tiết:** Bước 1 dùng `within` / `ST_Contains`; bước 2 nếu điểm rơi đúng trên đường ranh giới thì kiểm tra bổ sung bằng `intersects` / `ST_Intersects`; bước 3 nếu vẫn không khớp thì gắn cờ `outside_hanoi = true`.
- **Ví dụ trong MarketScope:** Thực thi ở cả hai nơi: `scripts/transform/04_spatial_join.py` (GeoPandas) và `database/schema/003_functions.sql` (trigger `trg_assign_admin_unit` trong PostGIS), phát hiện đúng **83 POI** nằm ngoài biên giới Hà Nội.
- **Câu hỏi phụ:** *Tại sao không đọc tên phường từ trường `address` dạng chữ?* → Vì địa chỉ trên OSM thường thiếu, viết tắt hoặc vẫn ghi tên 526 xã/phường cũ trước 07/2025; Spatial Join theo tọa độ luôn khớp chính xác 126 xã/phường mới.

### 18. Spatial Join là gì?
- **Trả lời ngắn:** Là phép kết nối hai bảng dữ liệu dựa trên **quan hệ không gian** (chứa nhau, giao nhau, gần nhau) thay vì khóa ngoại ID thông thường.
- **Giải thích chi tiết:** Trong SQL thường ta `JOIN ON a.id = b.a_id`; trong GIS ta `JOIN ON ST_Contains(a.geom, b.geom)`.
- **Ví dụ trong MarketScope:** Hàm `reassign_admin_units()` trong `003_functions.sql` dùng Spatial Join gán `admin_unit_id` cho hàng chục nghìn POI, doanh nghiệp và đoạn đường chỉ trong vài giây.
- **Câu hỏi phụ:** *Làm sao Spatial Join chạy nhanh trên hàng chục nghìn điểm?* → Nhờ chỉ mục không gian **GIST (R-Tree)** lọc khung chữ nhật bao quanh trước khi tính toán hình học chi tiết.

### 19. PostGIS là gì?
- **Trả lời ngắn:** Là phần mở rộng (extension) không gian địa lý cho cơ sở dữ liệu PostgreSQL, bổ sung kiểu `geometry`/`geography` và hàng trăm hàm GIS.
- **Giải thích chi tiết:** Cho phép lưu trực tiếp Point/Line/Polygon trong bảng quan hệ, tạo spatial index `GIST` và chạy các truy vấn `ST_Contains`, `ST_DWithin`, `ST_Area`, `ST_Transform` ngay trong SQL.
- **Ví dụ trong MarketScope:** Toàn bộ `database/schema/` (16 bảng, 5 hàm/trigger, 3 view) và `scripts/import/06_import_postgis.py` được thiết kế chuẩn PostGIS.
- **Câu hỏi phụ:** *Hệ thống dùng các hàm PostGIS nào?* → `ST_Contains`, `ST_Intersects`, `ST_DWithin`, `ST_Area`, `ST_Transform`, `ST_MakeValid`, `ST_PointOnSurface`, `ST_SimplifyPreserveTopology`.

### 20. Vì sao phải kiểm tra tọa độ trước khi đưa vào hệ thống?
- **Trả lời ngắn:** Để loại bỏ dữ liệu rác (nhập ngược `lat`/`lng`, tọa độ `(0, 0)`, hoặc điểm nằm ngoài Hà Nội) làm sai lệch biểu đồ, bản đồ và điểm xếp hạng.
- **Giải thích chi tiết:** Chỉ cần một vài điểm bị đảo ngược tọa độ sẽ khiến bản đồ tự zoom ra giữa đại dương hoặc làm sai thống kê mật độ của phường.
- **Ví dụ trong MarketScope:** Cả pipeline Python (`05_validate_quality.py`) lẫn API `POST /api/import` đều kiểm tra tọa độ phải nằm trong khung Hà Nội (`20.56–21.39°N`, `105.28–106.03°E`).
- **Câu hỏi phụ:** *Nếu file người dùng upload có 3 dòng sai tọa độ trên 100 dòng thì hệ thống xử lý thế nào?* → Báo rõ số dòng hợp lệ (97), số dòng lỗi (3) và liệt kê chính xác số thứ tự từng dòng lỗi trên giao diện `/data`.

### 21. Dữ liệu địa giới cũ (trước 07/2025) và mới (126 xã/phường) được xử lý thế nào?
- **Trả lời ngắn:** Tuyệt đối dùng **126 xã/phường mới (NQ 1656)** làm hiện trạng; dữ liệu cũ chỉ lưu làm dữ liệu lịch sử có bảng đối chiếu (`legacy_units` & `legacy_unit_mappings`), không cộng dồn tùy tiện.
- **Giải thích chi tiết:** Nhiều phường cũ bị chia tách một phần sang 2–3 phường mới (ví dụ phường Cửa Nam cũ tách vào Hoàn Kiếm, Cửa Nam và Ba Đình). Do đó không thể cộng cơ học dân số cũ mà phải lấy số liệu chính thức theo ĐVHC mới (Công văn 2896/BNV-CQĐP).
- **Ví dụ trong MarketScope:** Khi click *Phường Hoàn Kiếm* trên `/map`, bảng chi tiết hiện rõ mục **Đối chiếu địa giới trước 01/07/2025** liệt kê 14 phường cũ liên quan.
- **Câu hỏi phụ:** *Nếu một nguồn dân số cũ cần quy đổi thì nguyên tắc là gì?* → Chỉ cộng khi ánh xạ `full` (nhập toàn bộ); trường hợp `partial` (chia tách một phần) phải có số liệu phân bổ hoặc đánh dấu `is_estimated = true` / để trống.

---

## NHÓM 4: KIẾN THỨC PHÂN TÍCH

### 22. Mật độ dân số được tính thế nào?
- **Trả lời ngắn:** $\text{Mật độ dân số} = \frac{\text{Dân số}}{\text{Diện tích (km}^2\text{)}}$ (đơn vị: người/km²).
- **Giải thích chi tiết:** Dùng `NULLIF(area_km2, 0)` để tránh lỗi chia cho 0; nếu thiếu dân số thì giữ `null` ("Chưa có dữ liệu"), không tự gán bằng 0.
- **Ví dụ trong MarketScope:** Phường Hoàn Kiếm có `105.301` người trên `1,91 km²` → mật độ `55.131 người/km²` (cao nhất Hà Nội), trong khi trung bình toàn TP là `2.622 người/km²`.
- **Câu hỏi phụ:** *Tỷ trọng dân số được tính thế nào?* → $\frac{\text{Dân số xã/phường}}{\text{Tổng dân số Hà Nội}} \times 100\%$, chỉ tính trên cùng năm thống kê (`2025`).

### 23. Mật độ POI được tính thế nào?
- **Trả lời ngắn:** $\text{Mật độ POI} = \frac{\text{Số lượng POI trong xã/phường}}{\text{Diện tích (km}^2\text{)}}$ (đơn vị: POI/km²).
- **Giải thích chi tiết:** Đo mức độ tập trung tiện ích trên mỗi km², giúp nhận ra khu vực sầm uất về dịch vụ đô thị.
- **Ví dụ trong MarketScope:** Tính sẵn trong View `v_admin_unit_stats` và hiển thị tại bảng so sánh 2 khu vực ở trang **Phân tích POI (`/poi`)**.
- **Câu hỏi phụ:** *Mật độ POI cao luôn tốt cho mọi ngành hàng không?* → Không hẳn; mật độ POI cao thường đi kèm giá thuê mặt bằng cao và cạnh tranh gay gắt, nên cần kết hợp trọng số phù hợp ở Module 6.

### 24. Mật độ doanh nghiệp được tính thế nào?
- **Trả lời ngắn:** $\text{Mật độ DN} = \frac{\text{Số doanh nghiệp / địa điểm KD trong xã/phường}}{\text{Diện tích (km}^2\text{)}}$ (đơn vị: đơn vị/km²).
- **Giải thích chi tiết:** Hệ thống tách riêng theo `entity_type` để không trộn lẫn doanh nghiệp đăng ký (trụ sở trên giấy) với cửa hàng bán lẻ thực tế.
- **Ví dụ trong MarketScope:** Trong khung *Competitive Analysis* ở `/business`, chọn ngành *Dịch vụ ăn uống* sẽ thấy Top 5 khu vực mật độ cao nhất và Top 5 khu vực mật độ thấp nhất.
- **Câu hỏi phụ:** *Tại sao một phường nhiều doanh nghiệp đăng ký nhưng ít khách vãng lai?* → Vì nhiều công ty đặt trụ sở hành chính trong tòa nhà văn phòng hoặc nhà riêng, không phải cửa hàng bán lẻ.

### 25. Weighted Scoring Model là gì?
- **Trả lời ngắn:** Là mô hình ra quyết định đa tiêu chí (MCDA): chuẩn hóa từng tiêu chí về thang `0–100`, nhân với trọng số tương ứng (tổng 100%) rồi cộng lại thành điểm tổng hợp.
- **Giải thích chi tiết:** Công thức $\text{Score}_i = \sum_{k=1}^{m} (w_k \times S_{i,k})$. Ưu điểm lớn nhất là **minh bạch 100%**, giải thích được từng con số, không phải "hộp đen".
- **Ví dụ trong MarketScope:** Triển khai tại `backend/src/services/scoring/weightedScoring.ts`, có 7 unit test tự động kiểm chứng.
- **Câu hỏi phụ:** *Tại sao nhóm dùng Weighted Scoring thay vì Machine Learning / Deep Learning?* → Vì chưa có tập dữ liệu nhãn (doanh thu/lợi nhuận thực tế của hàng nghìn cửa hàng) để huấn luyện ML; Weighted Scoring phù hợp dữ liệu hiện có và giải thích minh bạch trước người dùng.

### 26. Chuẩn hóa dữ liệu (Normalization) để làm gì?
- **Trả lời ngắn:** Để đưa các tiêu chí khác hẳn nhau về đơn vị và thang đo (ví dụ mật độ dân số hàng chục nghìn người/km² vs số trường học chỉ vài chục) về cùng một thang điểm `0–100`.
- **Giải thích chi tiết:** Nếu cộng trực tiếp số thô, tiêu chí có con số lớn (mật độ dân số) sẽ "nuốt chửng" hoàn toàn các tiêu chí nhỏ (số trường học). Min-Max Normalization $S = \frac{x - x_{\min}}{x_{\max} - x_{\min}} \times 100$ giải quyết triệt để vấn đề này.
- **Ví dụ trong MarketScope:** Khi tất cả khu vực có giá trị bằng nhau ($x_{\max} = x_{\min}$), hệ thống gán `50` (trung tính) để tránh chia cho 0.
- **Câu hỏi phụ:** *Nếu một xã/phường bị thiếu dữ liệu ở 1 tiêu chí thì xử lý thế nào?* → Không gán `0` (vì sẽ phạt oan khu vực đó); hệ thống bỏ qua tiêu chí thiếu và chia lại cho tổng trọng số các tiêu chí còn lại, đồng thời hiển thị cảnh báo.

### 27. Trọng số (Weight) có ý nghĩa gì?
- **Trả lời ngắn:** Thể hiện mức độ ưu tiên (tầm quan trọng) của từng tiêu chí đối với loại hình kinh doanh đang xét, luôn có tổng bằng `100%`.
- **Giải thích chi tiết:** Cùng một địa bàn Hà Nội nhưng tiêu chí ưu tiên của *Hiệu thuốc* (gần bệnh viện 30%, mật độ dân 35%) khác hoàn toàn *Trung tâm giáo dục* (gần trường học 30%).
- **Ví dụ trong MarketScope:** Người dùng kéo slider trên `/decision` để điều chỉnh trọng số theo chiến lược riêng; Backend dùng `zod` chặn nếu tổng trọng số $\neq 100\%$.
- **Câu hỏi phụ:** *Làm sao chọn bộ trọng số mặc định ban đầu?* → Dựa trên logic nghiệp vụ từng ngành và đặt làm **gợi ý khởi đầu**, người dùng toàn quyền tùy chỉnh và lưu nhiều kịch bản để phân tích độ nhạy.

### 28. Vì sao số lượng đối thủ có thể làm giảm điểm?
- **Trả lời ngắn:** Vì nhiều đối thủ cùng ngành tại một khu vực làm tăng mức độ cạnh tranh, chia sẻ tệp khách hàng và tăng chi phí thu hút khách — nên được gắn là **tiêu chí tiêu cực (`negative`)**.
- **Giải thích chi tiết:** Với tiêu chí tiêu cực, công thức chuẩn hóa được đảo chiều: $S = \left(1 - \frac{x - x_{\min}}{x_{\max} - x_{\min}}\right) \times 100$, nên nơi càng nhiều đối thủ thì điểm tiêu chí này càng thấp.
- **Ví dụ trong MarketScope:** Trong kịch bản *Quán cà phê*, *Đối thủ cùng ngành* chiếm trọng số `10%` theo chiều âm (`− Tiêu cực`).
- **Câu hỏi phụ:** *Có trường hợp nào nhiều đối thủ lại là tín hiệu tốt không?* → Có (hiệu ứng tụ cụm – *agglomeration*, ví dụ phố cà phê/phố thời trang hút khách đông); người dùng hoàn toàn có thể giảm trọng số *Đối thủ* về `0–5%` nếu muốn đi theo chiến lược đó.

### 29. Hạn chế của mô hình phân tích là gì?
- **Trả lời ngắn:** Không phải dự báo lợi nhuận; chưa có dữ liệu giá thuê mặt bằng, thu nhập hộ gia đình, mặt tiền/chỗ đỗ xe; và độ phủ dữ liệu OSM không đạt 100%.
- **Giải thích chi tiết:** Ngoài ra, chấm điểm cấp xã/phường mang tính vĩ mô, cần kết hợp kiểm tra vi mô bằng công cụ bán kính `500m / 1km / 3km` và khảo sát thực địa trước khi ký hợp đồng thuê mặt bằng.
- **Ví dụ trong MarketScope:** Hạn chế này được hiển thị công khai trên trang `/decision`, `/poi`, `/business` và trong bản in báo cáo.
- **Câu hỏi phụ:** *Nếu phát triển tiếp, nhóm sẽ bổ sung dữ liệu gì trước tiên?* → Dữ liệu giá thuê mặt bằng trung bình theo tuyến phố, dữ liệu thu nhập/chi tiêu hộ gia đình và danh sách doanh nghiệp đã xác minh từ nguồn chính thức.

---

## NHÓM 5: KIẾN THỨC KỸ THUẬT

### 30. React hoạt động thế nào trong MarketScope?
- **Trả lời ngắn:** React xây dựng giao diện theo mô hình **Component** tái sử dụng và cập nhật UI tự động khi dữ liệu (`state` / kết quả API) thay đổi.
- **Giải thích chi tiết:** MarketScope chia nhỏ giao diện thành App Shell (`AppLayout`), 8 trang (`pages/`), 13 component bản đồ (`components/map/`) và các component dùng chung (`UiPrimitives`), giúp bảo trì dễ dàng.
- **Ví dụ trong MarketScope:** Khi người dùng kéo thanh trọng số trên `DecisionSupportPage`, React cập nhật state `weights` → tự động gọi lại API chấm điểm → vẽ lại Top 5, Radar chart và màu 126 xã/phường trên WeMap.
- **Câu hỏi phụ:** *TanStack Query dùng để làm gì?* → Quản lý gọi API, tự động lưu cache (ví dụ không tải lại file GeoJSON 126 xã/phường mỗi lần chuyển tab) và cung cấp sẵn trạng thái `isLoading`, `isError`.

### 31. Backend có vai trò gì?
- **Trả lời ngắn:** Là tầng trung gian giữa trình duyệt và dữ liệu: tiếp nhận yêu cầu, kiểm tra hợp lệ (`zod`), truy vấn dữ liệu/PostGIS, chạy thuật toán tính điểm và trả JSON/GeoJSON/CSV chuẩn hóa.
- **Giải thích chi tiết:** Đưa logic phân tích và phân trang về Backend giúp trình duyệt không phải tải cả chục nghìn dòng cùng lúc, đảm bảo công thức tính toán thống nhất và bảo mật thông tin kết nối DB.
- **Ví dụ trong MarketScope:** `backend/src/routes/api.ts` phục vụ 23 REST API tại `http://localhost:4000/api`.
- **Câu hỏi phụ:** *Tại sao Backend có 2 chế độ `postgis` và `local_real_files`?* → Để đảm bảo kết nối đầy đủ PostgreSQL + PostGIS khi triển khai chuẩn, đồng thời vẫn chạy được 100% dữ liệu thật khi demo trên máy chưa cài PostgreSQL.

### 32. Database lưu những dữ liệu gì?
- **Trả lời ngắn:** Gồm **16 bảng + 3 View** lưu: 126 xã/phường mới, đối chiếu địa giới cũ, đường phố, POI, dân số theo năm, doanh nghiệp/điểm KD, nguồn dữ liệu, kịch bản phân tích và lịch sử import.
- **Giải thích chi tiết:** Mọi dữ liệu không gian lưu bằng kiểu PostGIS (`Point`, `MultiLineString`, `MultiPolygon` hệ `EPSG:4326`) kèm chỉ mục `GIST` và khóa ngoại trỏ về `data_sources`.
- **Ví dụ trong MarketScope:** Xem chi tiết sơ đồ ERD trong `docs/DATABASE_DESIGN.md` và mã SQL tại `database/schema/`.
- **Câu hỏi phụ:** *Tại sao dùng `pg` (SQL thuần) thay vì Prisma ORM?* → Vì Prisma chưa hỗ trợ kiểu `geometry` của PostGIS một cách tự nhiên; dùng SQL thuần giúp viết trực tiếp `ST_Contains`, `ST_DWithin` rõ ràng và dễ giải thích.

### 33. REST API là gì?
- **Trả lời ngắn:** Là kiến trúc giao tiếp giữa Frontend và Backend qua giao thức HTTP dùng các phương thức chuẩn (`GET` lấy, `POST` tạo/tính toán, `DELETE` xóa) và định dạng JSON.
- **Giải thích chi tiết:** Mỗi tài nguyên có đường dẫn rõ ràng (như `/api/pois`, `/api/scenarios/:id`) và định dạng phản hồi đồng nhất `{ success, data, meta?, error? }`.
- **Ví dụ trong MarketScope:** `GET /api/administrative-units?format=geojson` lấy 126 polygon; `POST /api/analysis/score` chạy Weighted Scoring; `DELETE /api/scenarios/:id` xóa kịch bản.
- **Câu hỏi phụ:** *Mã trạng thái HTTP 200, 201, 400, 404, 500 có nghĩa gì?* → 200 thành công, 201 tạo mới thành công, 400 lỗi dữ liệu đầu vào (ví dụ trọng số $\neq 100\%$), 404 không tìm thấy, 500 lỗi máy chủ.

### 34. Frontend lấy dữ liệu thế nào?
- **Trả lời ngắn:** Thông qua lớp `services/api.ts` (dùng `fetch`) kết hợp các hook `TanStack Query` (`hooks/useMarketData.ts`), có xử lý đầy đủ 3 trạng thái Loading, Empty và Error.
- **Giải thích chi tiết:** URL gốc của API đọc từ biến môi trường `VITE_API_BASE_URL` (mặc định `http://localhost:4000/api`), không hardcode rải rác trong từng trang.
- **Ví dụ trong MarketScope:** Trang `PoiAnalyticsPage` chỉ tải 12 bản ghi mỗi trang (`GET /api/pois?page=1&limit=12`) thay vì tải cả 10.832 dòng lên bảng HTML.
- **Câu hỏi phụ:** *CORS là gì và tại sao Backend cần bật `cors()`?* → Vì Frontend chạy ở cổng `5173` và Backend chạy ở cổng `4000` (khác origin); trình duyệt sẽ chặn request nếu Backend không cấp phép CORS.

### 35. WeMap lấy dữ liệu từ đâu?
- **Trả lời ngắn:** Dữ liệu **bản đồ nền** (tile vector đường sá, sông hồ, nhãn tiếng Việt) tải từ máy chủ WeMap (`apis.wemap.asia`) bằng `VITE_WEMAP_TOKEN`; còn **5 lớp dữ liệu thị trường** lấy từ Backend của MarketScope.
- **Giải thích chi tiết:** Đây là điểm rất quan trọng cần phân biệt rõ: WeMap chỉ là "tờ giấy nền", còn ranh giới 126 xã/phường mới, dân số, POI và điểm tiềm năng là dữ liệu riêng của MarketScope phủ lên trên.
- **Ví dụ trong MarketScope:** Biến `VITE_WEMAP_TOKEN` lưu trong file `.env` (bị chặn bởi `.gitignore`), tuyệt đối không hardcode trong source code.
- **Câu hỏi phụ:** *Làm sao chứng minh API key không bị lộ lên GitHub?* → Chạy `git status` cho thấy file `.env` hoàn toàn không được theo dõi; trên repo chỉ có file mẫu `.env.example` để trống.

### 36. Làm sao hệ thống xử lý hàng nghìn marker mà không bị giật/lag?
- **Trả lời ngắn:** Kết hợp 4 kỹ thuật: **Clustering (Supercluster)** trên WebGL GPU, **đơn giản hóa polygon** (`ST_SimplifyPreserveTopology`), **lọc theo khung nhìn (`bbox`) + mức zoom**, và **phân trang ở bảng**.
- **Giải thích chi tiết:**
  - 10.832 POI và 6.700 địa điểm KD được gom cụm trực tiếp trên GPU bằng Supercluster (`cluster: true`, `clusterRadius: 48`), không tạo thẻ HTML DOM cho từng marker.
  - 14.134 đoạn đường chỉ trả đường chính/phụ ở mức zoom thấp và chỉ tải ngõ/ngách khi zoom gần (`zoom >= 14`) kết hợp cắt theo `bbox`.
- **Ví dụ trong MarketScope:** Kiểm thử thực tế trên `/map` hiển thị mượt 126 polygon + 10.832 POI gom cụm (`1.9k`, `934`, `578`...) với `0` lỗi và tốc độ phản hồi nhanh.
- **Câu hỏi phụ:** *Nếu sau này mở rộng lên 1 triệu điểm toàn quốc thì cần nâng cấp gì?* → Chuyển từ GeoJSON tĩnh sang **Vector Tiles (MVT)** sinh trực tiếp từ PostGIS bằng `ST_AsMVT`.
