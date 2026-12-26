# Feedback bản Vercel - chấm market research và yêu cầu môn học

## 1. Phạm vi đánh giá

Bản được kiểm tra là bản Vercel của web Market Research Hà Nội. Đánh giá dựa trên trạng thái mở trang, chuyển module, tìm kiếm, lọc, đăng nhập demo và bật lớp bản đồ trong phiên kiểm tra. Không lấy điểm của bản Netlify hay Space áp sang bản Vercel.

## 2. Sáu tiêu chí market research

| Tiêu chí | Điểm | Căn cứ |
|---|---:|---|
| Bài toán và địa bàn | 8,7/10 | Có câu hỏi quyết định, 9 ngành, hành trình 5 bước, 126 xã/phường, dân số 8.807.523 và hồ sơ từng địa bàn. Bản đồ tải không ổn định. |
| Khách hàng và nhu cầu | 7,8/10 | Tách khách hàng sơ cấp và thứ cấp, có 29/29 chỉ số thứ cấp kèm nguồn và giới hạn. Hành vi khảo sát thật vẫn thiếu. |
| Thu thập sơ cấp | 5,8/10 | Có khung khảo sát, thực địa và kiểm tra quyết định, nhưng khảo sát thật, đếm lưu lượng và doanh số thật đều bằng 0. |
| Đối thủ, giá và mặt bằng | 7,6/10 | Có 21.411 POI, 1.858 doanh nghiệp/tổ chức, 25 tin mặt bằng HN-01 đến HN-25, trung vị giá chào khoảng 277.000 đ/m²/tháng. Mục Đối thủ điều hướng trùng, tìm đối thủ theo tên chưa hoạt động đúng. |
| Phân tích, quy mô và quyết định | 8,4/10 | Có chấm điểm kèm độ phủ, so sánh A/B/C, độ nhạy trọng số, TAM/CAC, hòa vốn và kiểm tra điều kiện bác bỏ. Một số module mở trang trắng, xuất dữ liệu bị khóa với khách. |
| Thương mại điện tử, vận hành và hệ thống | 7,2/10 | Có kênh TMĐT, đăng nhập 3 vai trò, 5 ngôn ngữ và hướng dẫn. Logistics và kinh tế đơn hàng có lúc mở trắng, dịch chưa hết, điều hướng trùng, bảng tràn và nhãn đè chữ. |

Điểm market research tổng thể: **7,6/10**.

## 3. Yêu cầu môn học

| Yêu cầu | Điểm | Đánh giá |
|---|---:|---|
| Chọn 1 tỉnh/thành phố | 10/10 | Hà Nội rõ ràng. |
| Ranh giới hành chính thành phố | 6,0/10 | Có lớp ranh giới Hà Nội nhưng chưa nhìn thấy vẽ ổn định trong phiên kiểm tra. |
| Xã/phường trong thành phố | 7,5/10 | Có đủ 126 xã/phường và bảng hồ sơ. Lớp đa giác trên bản đồ chưa kiểm chứng trực quan ổn định. |
| Hệ thống đường phố/ngõ | 7,0/10 | Có 33.799,8 km đường-ngõ và số km theo địa bàn. Lớp đường/ngõ chưa hiện ổn định. |
| Hệ thống POI | 7,5/10 | Có 21.411 POI và số POI theo địa bàn, bán kính. Điểm POI trên bản đồ chưa kiểm chứng ổn định. |
| Dân số theo xã/phường | 9,0/10 | Có dân số, mật độ, diện tích cho 126 địa bàn, tổng 8.807.523 người. Lớp màu dân số chưa hiện ổn định. |
| Doanh nghiệp có tọa độ | 6,5/10 | Có 1.858 doanh nghiệp/tổ chức và lớp doanh nghiệp. Điểm tọa độ, popup và bộ lọc chưa kiểm chứng ổn định. |
| Hiển thị bằng WeMap SDK | 4,5/10 | Bản đồ kẹt ở trạng thái chờ hoặc tải lại, có lúc chỉ hiện mảng tile lệch tâm, điều khiển còn hiện Mapbox. |

Điểm đáp ứng yêu cầu môn học: **6,8/10**.

Tách riêng:

- Dữ liệu sáu lớp: **8,8/10**.
- Hiển thị sáu lớp trên WeMap: **5,0/10**.
- Market research: **7,6/10**.
- Quyết định kinh doanh thật: khoảng **7,0/10**.

## 4. Lỗi cần sửa trước

1. WeMap trắng, tải lại, lệch tâm hoặc không vẽ đủ sáu lớp.
2. Module logistics, kinh tế đơn hàng hoặc module con TMĐT có lúc mở ra vùng nội dung trắng.
3. Mục Đối thủ điều hướng trùng sang Bằng chứng mặt bằng.
4. Tìm kiếm đối thủ theo tên không trả kết quả dù dữ liệu có đối thủ đó.
5. Dropdown tìm địa bàn mờ hoặc khó nhìn, kết quả bị khóa với khách.
6. Điều hướng trùng Tổng quan, nhãn dài đè mũi tên, bảng tràn ngang và cắt cột cuối.
7. Dịch tiếng Anh còn sót tiếng Việt trong placeholder, trạng thái và ghi chú.
8. Khách bị khóa quá nhiều thao tác đọc, lọc, xem bán kính và xuất dữ liệu cơ bản.
9. Địa chỉ trụ sở UBND còn thiếu trong hồ sơ địa bàn đang chọn.
10. Thu thập sơ cấp chưa có bằng chứng thật.

## 5. Điểm mạnh cần giữ

- Dữ liệu 126 xã/phường, dân số, mật độ, diện tích, POI, doanh nghiệp và đường-ngõ.
- Chỉ số thứ cấp có nguồn, phạm vi và giới hạn.
- Bằng chứng mặt bằng có mã tin, nguồn, ngày và giới hạn giá chào.
- Chấm điểm có độ phủ, so sánh A/B/C, độ nhạy và điều kiện bác bỏ.
- Trạng thái thiếu dữ liệu được ghi rõ, không tự biến thành 0 hoặc kết luận.
- Có kênh TMĐT, mô hình hoạt động, kinh tế đơn hàng và hướng dẫn sử dụng.

## 6. Kết luận

Nội dung và dữ liệu đã ở mức cao, nhưng bản Vercel chưa đạt mức tương ứng vì phần cốt lõi của đề là hiển thị sáu lớp trên WeMap chưa ổn định. Sửa bản đồ, điều hướng, tìm kiếm và quyền khách là điều kiện để đưa điểm môn học lên 8,5-9,0. Thu thập sơ cấp là trần còn lại của điểm market research và quyết định thật.
