# USER_GUIDE – Hướng dẫn sử dụng MarketScope

> Hướng dẫn thao tác theo đúng hành trình nghiên cứu thị trường **13 bước** (User Journey) trên MarketScope (`http://localhost:5173`).

---

## Hành trình nghiên cứu thị trường (13 bước)

1. **Truy cập Dashboard (`/`):** Lần đầu mở ứng dụng, hộp thoại *Onboarding* xuất hiện giới thiệu nhanh 3 bước; bấm **Bắt đầu khám phá** (có thể mở lại bất cứ lúc nào từ nút **Hướng dẫn** trên Header).
2. **Xem tổng quan Hà Nội:** Quan sát 6 thẻ KPI thật (`3.359,77 km²`, `8.807.523 người`, `126 ĐVHC`, `10.832 POI`, `6.700 địa điểm KD`, mật độ TB `2.622 ng/km²`), 4 nhận định tự động (*Market Insights*) và 5 biểu đồ tổng hợp.
3. **Mở Bản đồ thị trường (`/map`):** Click **Bản đồ thị trường** trên Sidebar trái.
4. **Bật/tắt các lớp dữ liệu:** Ở bảng điều khiển bên trái, tick chọn/bỏ chọn 5 lớp:
   - *1. Ranh giới hành chính* (126 xã/phường NQ 1656)
   - *2. Đường phố, ngõ, ngách*
   - *3. Địa điểm POI* (kèm bộ lọc 10 danh mục và chế độ gom cụm *Clustering*)
   - *4. Dân số (Choropleth)* – tô 5 bậc màu theo mật độ dân số
   - *5. Doanh nghiệp / Địa điểm KD*
5. **Chọn một xã/phường:** Click trực tiếp lên polygon (hoặc gõ tên vào thanh tìm kiếm để bản đồ tự `flyTo`).
6. **Xem thông tin chi tiết:** Bảng bên phải hiển thị diện tích, dân số 2025, mật độ, số POI/DN và mục **Đối chiếu địa giới trước 01/07/2025**. Bạn cũng có thể bật **Phân tích vùng xung quanh**, chọn bán kính **500m / 1km / 3km** rồi click một điểm trên bản đồ để đếm tiện ích xung quanh vị trí dự kiến mở cửa hàng.
7. **Mở 3 trang Analytics (`/population`, `/poi`, `/business`):** Xem phân bố chi tiết dân cư, 10 danh mục POI và mức độ cạnh tranh theo từng ngành nghề.
8. **So sánh các khu vực:**
   - Tại *Phân tích dân cư*: bấm nút **+ So sánh** (tối đa 5 xã/phường).
   - Tại *Phân tích POI*: chọn 2 khu vực A và B để đối chiếu trực tiếp cho bài toán mở Quán cà phê.
   - Tại *Phân tích doanh nghiệp*: chọn 1 ngành trong khung *Competitive Analysis* để thấy Top 5 nơi cạnh tranh cao và Top 5 nơi còn ít đối thủ.
9. **Vào Hỗ trợ quyết định (`/decision`):** Click **Hỗ trợ quyết định** trên Sidebar.
10. **Chọn loại hình kinh doanh:** Chọn 1 trong 7 mô hình (Quán cà phê, Cửa hàng tiện lợi, Nhà hàng, Hiệu thuốc, Trung tâm giáo dục, Cửa hàng thời trang, hoặc Ngành nghề tùy chỉnh).
11. **Điều chỉnh trọng số:** Kéo các thanh trượt sao cho **Tổng trọng số = 100%** (hoặc bấm nút **Tự cân bằng tổng về đúng 100%**).
12. **Xem bảng xếp hạng & bản đồ tiềm năng:** Quan sát Top 5 xã/phường kèm câu giải thích tự động; click từng xã/phường để xem biểu đồ **Radar** phân rã từng tiêu chí và vị trí trên bản đồ 126 xã/phường.
13. **Lưu kịch bản & Xuất/In báo cáo:** Đặt tên và bấm **Lưu** để lưu kịch bản lên Backend (có thể mở lại hoặc xóa sau này); bấm **Xuất CSV** để tải bảng 126 xã/phường hoặc bấm **In báo cáo phân tích** (`Ctrl+P`) để in/xuất PDF.

---

## Quản lý dữ liệu, Import & Export (`/data`)

- **Xem chất lượng dữ liệu:** Theo dõi tổng bản ghi, lỗi hình học, số điểm ngoài Hà Nội và trùng lặp của từng dataset.
- **Kiểm định file mới (Import):** Chọn loại dataset → bấm **Chọn file .CSV hoặc .GeoJSON** → Backend tự kiểm tra cú pháp và phạm vi tọa độ Hà Nội (`20.56–21.39°N`, `105.28–106.03°E`) rồi trả danh sách dòng lỗi nếu có.
- **Xuất CSV:** Bấm nút **CSV** ở bất kỳ trang nào; file xuất ra dùng chuẩn `UTF-8 BOM` nên mở bằng Microsoft Excel không bị lỗi font tiếng Việt.

---

## Gợi ý kịch bản Demo 5 phút trước giảng viên

1. **Phút 1 (`/`):** Giới thiệu bài toán, cấu trúc mới 126 xã/phường Hà Nội (NQ 1656), chỉ rõ các con số thật trên Dashboard.
2. **Phút 2 (`/map`):** Demo WeMap thật + 126 polygon + bật Choropleth + click *Phường Hoàn Kiếm* chỉ mục đối chiếu 14 phường cũ + bật **Phân tích bán kính 1km** tại 1 ngã tư.
3. **Phút 3 (`/population`, `/business`):** Demo so sánh 3 xã/phường và *Competitive Analysis* ngành Ăn uống.
4. **Phút 4 (`/decision`):** Đổi từ *Quán cà phê* sang *Hiệu thuốc* hoặc kéo tăng trọng số *Đối thủ*, chỉ cho giảng viên thấy bảng xếp hạng & Radar đổi theo thời gian thực + bấm **Lưu kịch bản**.
5. **Phút 5 (`/data` & Backend `npm test`):** Chỉ bảng chất lượng dữ liệu, minh bạch nguồn & giới hạn mô hình.
