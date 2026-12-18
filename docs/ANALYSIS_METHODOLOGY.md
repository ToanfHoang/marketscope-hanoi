# ANALYSIS_METHODOLOGY – Phương pháp tính toán & Mô hình chấm điểm

> Tài liệu giải thích minh bạch mọi công thức toán học trong MarketScope để sinh viên có thể trình bày và bảo vệ trước giảng viên.

## 1. Các chỉ số thống kê cơ bản (Module 3, 4, 5)

| Chỉ số | Công thức | Ghi chú |
|---|---|---|
| **Mật độ dân số** (người/km²) | $\text{Mật độ dân số}_i = \frac{\text{Dân số}_i}{\text{Diện tích}_i}$ | Nếu thiếu dân số hoặc diện tích $= 0$, kết quả là `null` ("Chưa có dữ liệu"), **không** gán bằng `0`. |
| **Tỷ trọng dân số** (%) | $\text{Tỷ trọng}_i = \frac{\text{Dân số}_i}{\sum_{j=1}^{N} \text{Dân số}_j} \times 100\%$ | Chỉ tính trên tập các xã/phường có cùng năm thống kê (`stat_year`). Nếu khác năm, hệ thống hiển thị cảnh báo. |
| **Mật độ POI** (điểm/km²) | $\text{Mật độ POI}_i = \frac{\text{Số POI}_i}{\text{Diện tích}_i}$ | Phản ánh mức độ tập trung tiện ích trên một đơn vị diện tích. |
| **Mật độ doanh nghiệp** (đơn vị/km²) | $\text{Mật độ DN}_i = \frac{\text{Số DN}_i}{\text{Diện tích}_i}$ | Phân biệt rõ theo `entity_type` (không gộp tùy tiện doanh nghiệp đăng ký với địa điểm kinh doanh). |

## 2. Phân tích vùng xung quanh (Module 2 – Buffer Analysis)

Khi người dùng chọn 1 điểm $P(\text{lng}, \text{lat})$ trên bản đồ:
- Dùng hàm PostGIS `ST_DWithin(poi.geom::geography, P::geography, R)` với 3 mức bán kính $R \in \{500\text{ m}, 1000\text{ m}, 3000\text{ m}\}$.
- Kiểu `geography` tính khoảng cách trắc địa (geodesic distance) trên mặt cầu WGS84 bằng đơn vị **mét** (sai số < 0,5% ở phạm vi Hà Nội), chính xác hơn hẳn việc ước lượng bằng mắt hoặc dùng công thức Euclid trên kinh/vĩ độ.

## 3. Mô hình hỗ trợ quyết định – Weighted Scoring Model (Module 6)

MarketScope sử dụng **Mô hình chấm điểm có trọng số (Weighted Scoring Model / Multi-Criteria Decision Analysis – MCDA)**. Mô hình này không dùng AI "hộp đen" nên mọi con số đều truy ngược và giải thích được.

### Bước 1: Chuẩn hóa dữ liệu về thang 0 – 100 (Min-Max Normalization)

Các tiêu chí có đơn vị khác nhau (người/km², số trường học, số đối thủ...) nên không thể cộng trực tiếp. Với mỗi tiêu chí $k$ trên tập các xã/phường có dữ liệu hợp lệ, gọi $x_{\min}$ và $x_{\max}$ là giá trị nhỏ nhất và lớn nhất:

- **Tiêu chí tích cực** (giá trị càng cao càng tốt – ví dụ: mật độ dân số, số trường học, giao thông):
  $$S_{i,k} = \frac{x_{i,k} - x_{\min}}{x_{\max} - x_{\min}} \times 100$$

- **Tiêu chí tiêu cực** (giá trị càng cao càng bất lợi – ví dụ: số lượng đối thủ cùng ngành):
  $$S_{i,k} = \left(1 - \frac{x_{i,k} - x_{\min}}{x_{\max} - x_{\min}}\right) \times 100$$

### Bước 2: Xử lý các trường hợp đặc biệt (Edge Cases)

| Trường hợp | Cách xử lý minh bạch |
|---|---|
| **Tất cả xã/phường có giá trị bằng nhau** ($x_{\max} = x_{\min}$) | Không chia cho 0; gán $S_{i,k} = 50$ (mức trung tính) cho tất cả đơn vị và ghi chú trên UI rằng tiêu chí này không tạo khác biệt. |
| **Một xã/phường bị thiếu dữ liệu ở tiêu chí $k$** ($x_{i,k} = \text{null}$) | **Không tự biến thành điểm 0.** Hệ thống đánh dấu `missing: true` ở tiêu chí đó và **chuẩn hóa lại trọng số** trên các tiêu chí còn lại có dữ liệu: $\text{Score}_i = \frac{\sum_{k \in \text{valid}} w_k \cdot S_{i,k}}{\sum_{k \in \text{valid}} w_k}$, đồng thời hiển thị cảnh báo *"Thiếu dữ liệu ở X tiêu chí"*. |
| **Thiếu toàn bộ tiêu chí** ($\sum_{k \in \text{valid}} w_k = 0$) | Trả về `total_score = null`, không xếp hạng đơn vị này. |
| **Không có bản ghi nào trong DB cho 1 tiêu chí** (toàn bộ bằng 0) | Áp dụng quy tắc $x_{\max} = x_{\min} = 0 \Rightarrow S_{i,k} = 50$ và cảnh báo dữ liệu trống. |

### Bước 3: Tính điểm tổng hợp

$$\text{Score}_i = \sum_{k=1}^{m} \left(\frac{w_k}{100} \times S_{i,k}\right), \quad \text{với } \sum_{k=1}^{m} w_k = 100$$

Kết quả `Score` nằm trong đoạn $[0, 100]$. Các xã/phường được sắp xếp giảm dần theo `Score`.

### Bước 4: Sinh lời giải thích tự động

Với mỗi xã/phường trong Top 5, hệ thống tìm:
- 2 tiêu chí có **đóng góp điểm lớn nhất** ($w_k \times S_{i,k}$ cao nhất).
- Tiêu chí có điểm thấp nhất (điểm cần lưu ý).
- Từ đó ghép thành câu giải thích tiếng Việt bám sát dữ liệu thực tế (ví dụ: *"Phường X đạt 81,4 điểm nhờ mật độ dân số cao (92/100) và nhiều POI giáo dục (86/100), trong khi mức độ cạnh tranh ghi nhận ở mức trung bình (54/100)."*).

## 4. Bộ tiêu chí & trọng số mặc định cho 7 loại hình kinh doanh

Người dùng có thể thay đổi bất kỳ trọng số nào (hệ thống đảm bảo tổng luôn bằng 100%).

| Loại hình | Tiêu chí tích cực (mặc định %) | Tiêu chí tiêu cực (mặc định %) |
|---|---|---|
| **1. Quán cà phê** | Mật độ dân số (30), Trường học (15), Doanh nghiệp/VP (15), Giao thông (15), POI ăn uống/giải trí (15) | Đối thủ quán cà phê (10) |
| **2. Cửa hàng tiện lợi** | Mật độ dân số (35), Giao thông (20), Trường học (15), Doanh nghiệp/VP (15) | Đối thủ tiện lợi/siêu thị nhỏ (15) |
| **3. Nhà hàng** | Mật độ dân số (25), Doanh nghiệp/VP (20), POI mua sắm/giải trí (20), Giao thông (15), Lưu trú (10) | Đối thủ nhà hàng (10) |
| **4. Hiệu thuốc** | Mật độ dân số (35), Cơ sở y tế/bệnh viện (30), Giao thông (15), Tổng POI (5) | Đối thủ hiệu thuốc (15) |
| **5. Trung tâm giáo dục** | Mật độ dân số (30), Trường học (30), Giao thông (20), Tổng POI (10) | Đối thủ trung tâm/đào tạo (10) |
| **6. Cửa hàng thời trang** | Mật độ dân số (25), POI mua sắm (25), POI ăn uống/giải trí (20), Giao thông (15) | Đối thủ thời trang (15) |
| **7. Ngành nghề tùy chỉnh** | Người dùng tự chọn tiêu chí từ danh sách có sẵn và gán trọng số | Tùy chọn |

## 5. Giới hạn của mô hình (Bắt buộc hiển thị trong báo cáo)

1. **Không phải dự báo lợi nhuận:** Điểm cao chỉ phản ánh mức độ phù hợp theo các tiêu chí địa lý – thị trường đã chọn, không đảm bảo doanh thu hay lợi nhuận.
2. **Chưa bao gồm các yếu tố vi mô:** Giá thuê mặt bằng, mặt tiền, chỗ đỗ xe, sức mua/thu nhập hộ gia đình và chất lượng vận hành chưa có trong dữ liệu công khai.
3. **Độ phủ dữ liệu mở:** Dữ liệu POI và địa điểm kinh doanh từ OpenStreetMap phụ thuộc cộng đồng đóng góp, có thể thiếu một số cửa hàng thực tế ngoài đời.
4. **Ranh giới hành chính:** Tính toán theo cấp xã/phường (126 đơn vị) mang tính tổng quan; người dùng nên kết hợp công cụ **Phân tích bán kính 500m / 1km / 3km** trên Market Map để kiểm tra vi mô tại vị trí dự kiến.
