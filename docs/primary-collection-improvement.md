# Nâng cấp thu thập sơ cấp - đặc tả cho Codex

## 1. Mục tiêu

Nâng cấp phần thu thập sơ cấp của web Market Research Hà Nội theo nguyên tắc phương pháp nghiên cứu chặt chẽ. Học nguyên tắc từ các hệ thống tham khảo, không sao chép giao diện, câu chữ, cấu trúc file hay code của hệ thống khác.

Hệ thống phải phân biệt rõ ba tầng:

- Công cụ thu thập: biểu mẫu, kế hoạch mẫu, kiểm tra hợp lệ, nhập và xuất dữ liệu.
- Bằng chứng sơ cấp: phiếu, quan sát, giá và lưu lượng thật do người dùng thu thập.
- Kết luận: chỉ được rút ra khi cỡ mẫu, cách chọn mẫu và chất lượng dữ liệu đủ cho mức kết luận đó.

Khi chưa có dữ liệu thật, giao diện phải hiện `n = 0` và trạng thái chưa thu thập. Không biến biểu mẫu, dữ liệu mẫu minh họa hay dữ liệu thứ cấp thành bằng chứng sơ cấp.

## 2. Hiện trạng cần giữ

Web hiện đã có:

- Phiếu khảo sát khách hàng theo tuổi, thu nhập, hành vi, mức sẵn sàng chi trả, địa bàn, hài lòng và ghi chú.
- Phân khúc khách hàng, trung bình và trung vị chi trả.
- Tính cỡ mẫu, hạn ngạch phân khúc, kiểm tra thiếu dữ liệu và mẫu trả lời trùng.
- Bảng giá đối thủ theo cửa hàng, sản phẩm, giá, đơn vị, địa bàn, ngày quan sát và nguồn.
- Đếm người và phương tiện theo thời lượng kế hoạch, quy đổi theo giờ.
- Xuất CSV/JSON, gắn nhãn dữ liệu mẫu minh họa, phân biệt thiếu dữ liệu với giá trị 0.
- Lưu cục bộ bằng IndexedDB và đồng bộ dùng chung bằng Supabase khi đã cấu hình.
- Bản đồ WeMap, dữ liệu 126 xã/phường, POI, doanh nghiệp, đường và ngõ.

Không phá các luồng trên. Không thay WeMap bằng bản đồ khác. Không ghi ghi chú nội bộ, yêu cầu cá nhân hay chữ hướng dẫn AI vào giao diện nghiệp vụ. Hướng dẫn thao tác chỉ nằm trong mục Hướng dẫn sử dụng.

## 3. Phạm vi nâng cấp

### 3.1. Khảo sát khách hàng

Bổ sung cho mỗi phiếu:

- Mã phiếu ổn định.
- Thời điểm tạo và thời điểm hoàn thành.
- Địa bàn nghiên cứu và địa bàn của người trả lời.
- Kênh thu thập: trực tiếp, trực tuyến, phỏng vấn, quan sát hoặc nguồn khác do người dùng khai.
- Trạng thái đồng ý tham gia.
- Trạng thái hợp lệ: hợp lệ, thiếu dữ liệu, cần rà soát, loại khỏi phân tích.
- Lý do gắn cờ hoặc loại phiếu.
- Phân loại bản ghi: phiếu cá nhân, dữ liệu tổng hợp, mẫu minh họa.
- Nguồn nhập: nhập tay, nhập CSV, nhập JSON hoặc đồng bộ.

Quy tắc:

- Phiếu cá nhân và dữ liệu tổng hợp không được cộng trùng trong cùng chỉ số.
- Mẫu minh họa không tham gia bất kỳ kết luận thị trường nào.
- Thiếu dữ liệu giữ là thiếu, không tự điền 0.
- Mẫu nhỏ phải hiện cảnh báo và hạn chế kết luận. Ngưỡng cảnh báo cần cấu hình được hoặc ghi rõ trong code và giao diện.
- Không suy ra toàn bộ khách hàng Hà Nội từ mẫu tự chọn.
- Khi trình bày tỷ lệ, luôn hiện cả tử số, mẫu số và `n` hợp lệ.
- Khi trình bày trung bình chi trả, hiện thêm trung vị, số phiếu có dữ liệu chi trả và số phiếu thiếu.

### 3.2. Kế hoạch lấy mẫu và tiến độ

Bổ sung kế hoạch lấy mẫu theo:

- Địa bàn.
- Nhóm khách hàng.
- Kênh thu thập.
- Khung giờ hoặc đợt thu thập nếu người dùng khai.

Mỗi ô kế hoạch cần có:

- Chỉ tiêu số phiếu hợp lệ.
- Số phiếu đã thu.
- Số phiếu hợp lệ.
- Số phiếu cần rà soát.
- Tỷ lệ hoàn thành.
- Trạng thái: chưa bắt đầu, đang thu, đạt chỉ tiêu, vượt chỉ tiêu.

Tiến độ chỉ tính trên phiếu thật. Mẫu minh họa không tính vào tiến độ.

### 3.3. Giá và thông tin đối thủ

Bổ sung cho mỗi dòng đối thủ:

- Tên cửa hàng hoặc thương hiệu.
- Địa bàn và vị trí nếu có.
- Sản phẩm hoặc dịch vụ.
- Khẩu phần, quy cách hoặc đơn vị chuẩn hóa.
- Giá bán.
- Kênh bán: tại cửa hàng, giao hàng, sàn thương mại điện tử, mạng xã hội hoặc kênh khác.
- Ngày và thời điểm quan sát.
- Nguồn kiểm chứng.
- Mức kiểm chứng: quan sát trực tiếp, menu hoặc bảng giá công khai, nền tảng bán hàng, nguồn thứ cấp, chưa kiểm chứng.
- Trạng thái hoạt động nếu người dùng xác nhận được.
- Ghi chú điều kiện giá: khuyến mãi, giờ thấp điểm, combo, phí giao hàng hoặc điều kiện khác.

Quy tắc so sánh:

- Chỉ so trực tiếp các dòng cùng sản phẩm, cùng khẩu phần hoặc quy cách, cùng đơn vị và điều kiện giá tương đương.
- Giá khác khẩu phần phải tách nhóm hoặc chuẩn hóa minh bạch theo đơn vị khối lượng, thể tích hay số lượng.
- Giá khuyến mãi không được trộn với giá thường mà không ghi nhãn.
- Giá niêm yết không phải mức sẵn sàng chi trả.
- Dòng thiếu khẩu phần, đơn vị, ngày hoặc nguồn phải bị gắn cờ chất lượng.

### 3.4. Lưu lượng hiện trường

Thay cách quy đổi chỉ dựa trên thời lượng kế hoạch bằng thời gian đếm thực tế.

Mỗi phiên đếm cần có:

- Mã phiên.
- Địa điểm và địa bàn.
- Thời điểm bắt đầu và kết thúc.
- Thời lượng kế hoạch.
- Thời lượng thực tế.
- Trạng thái: đang đếm, tạm dừng, hoàn thành, hủy.
- Số người đi qua.
- Số người dừng lại nếu đếm được.
- Số người vào cửa hàng hoặc điểm bán nếu đếm được.
- Số phương tiện.
- Số đơn hàng quan sát được nếu có bằng chứng riêng.
- Điều kiện quan sát: thời tiết, sự kiện, giờ cao điểm, ngày thường hoặc cuối tuần nếu người dùng khai.
- Ghi chú và nguồn bằng chứng.

Quy tắc:

- Không tự giả định phiên đếm kéo dài 15 phút hay bất kỳ thời lượng nào.
- Quy đổi theo giờ chỉ dùng thời lượng thực tế đã hoàn thành.
- Phiên chưa hoàn thành phải ghi rõ là số đếm dở dang.
- Người đi qua không tự chuyển thành khách vào cửa hàng hoặc đơn hàng.
- Tỷ lệ dừng, tỷ lệ vào và tỷ lệ mua chỉ tính khi có tử số và mẫu số quan sát thật.
- Nhiều phiên tại cùng địa điểm phải xem được theo khung giờ và ngày, không gộp mất ngữ cảnh.

### 3.5. Nhập, xuất và xử lý xung đột

Bổ sung luồng nhập CSV/JSON có xem trước:

- Đọc file và kiểm tra cấu trúc trước khi ghi.
- Hiện số bản ghi mới, trùng, xung đột, thiếu trường bắt buộc và không hợp lệ.
- Cho chọn theo từng nhóm hoặc từng bản ghi: giữ bản hiện tại, dùng bản nhập, gộp trường không xung đột, bỏ qua.
- Không ghi đè im lặng.
- Sau khi nhập, hiện báo cáo kết quả và danh sách bản ghi bị bỏ qua kèm lý do.
- Xuất dữ liệu kèm metadata: loại bản ghi, trạng thái hợp lệ, nguồn, thời điểm, địa bàn và nhãn mẫu minh họa.

Nhận diện trùng cần dựa trên mã ổn định khi có. Nếu không có mã, dùng tổ hợp trường nghiệp vụ và hiện để người dùng xác nhận, không tự xóa.

### 3.6. Kiểm tra hợp lệ và chất lượng dữ liệu

Tạo một lớp kiểm tra dùng chung cho khảo sát, đối thủ và lưu lượng:

- Thiếu trường bắt buộc.
- Giá trị ngoài miền hợp lệ.
- Thời gian kết thúc trước thời gian bắt đầu.
- Thời lượng thực tế bằng 0 hoặc không khớp mốc thời gian.
- Bản ghi trùng hoặc gần trùng.
- Mẫu trả lời lặp bất thường.
- Giá thiếu khẩu phần, đơn vị, nguồn hoặc ngày quan sát.
- Phiếu thiếu đồng ý tham gia hoặc thiếu kênh thu thập.
- Dữ liệu tổng hợp có nguy cơ cộng trùng với phiếu cá nhân.

Mỗi cảnh báo cần có mức độ, lý do và hành động sửa. Không tự sửa dữ liệu gốc khi chưa có xác nhận của người dùng.

### 3.7. Tổng hợp và trình bày bằng chứng

Tạo phần tổng hợp thu thập sơ cấp gồm:

- Số phiếu thật, hợp lệ, cần rà soát, bị loại và mẫu minh họa.
- Tiến độ theo kế hoạch lấy mẫu.
- Số dòng giá đối thủ theo mức kiểm chứng và nhóm khẩu phần.
- Số phiên lưu lượng hoàn thành, tổng thời lượng thực tế và các khung giờ đã đo.
- Các khoảng trống bằng chứng còn lại.
- Mức kết luận được phép: chưa có bằng chứng, thăm dò, mô tả mẫu đã thu, hoặc đủ điều kiện phân tích sâu hơn theo tiêu chí đã ghi.

Không dùng điểm tổng hợp để che trạng thái bằng chứng. Nếu có điểm, phải tách điểm công cụ thu thập khỏi điểm bằng chứng thực tế.

## 4. Yêu cầu giao diện

- Giữ hệ giao diện hiện tại, điều hướng 5 nhóm và mục con theo nhóm.
- Chữ luôn tương phản rõ trên nền, kể cả chip, nhãn, popup, modal, bảng và trạng thái tắt.
- Không để ô, nhãn, biểu đồ hoặc panel đè lên chữ.
- Kiểm tra desktop, mobile, sáng và tối, mọi tab liên quan và mọi vị trí cuộn.
- Bảng rộng phải cuộn trong khung riêng, không làm tràn ngang toàn trang.
- Nút, bộ lọc, nhập file, xuất file và trạng thái lỗi phải dùng được thật.
- Chỉ dùng dấu gạch ngắn `-` trong giao diện và tài liệu.
- Thuật ngữ giữ chuẩn market research, ngắn và nhất quán.

## 5. Yêu cầu dữ liệu và đồng bộ

- Tương thích ngược với dữ liệu hiện có trong IndexedDB và Supabase.
- Bản ghi cũ thiếu trường mới phải đọc được và được gắn trạng thái thiếu metadata, không làm hỏng trang.
- Không lưu thông tin định danh không cần thiết của người trả lời.
- Không đưa khóa bí mật, token hoặc thông tin đăng nhập vào code, tài liệu hay commit.
- Nếu thay đổi schema Supabase, cập nhật `supabase/schema.sql`, ghi rõ cách chạy lại an toàn và giữ chính sách quyền hiện tại trừ khi có yêu cầu riêng.
- Mọi thay đổi phải giữ khả năng chạy khi chưa cấu hình Supabase bằng dữ liệu cục bộ.

## 6. Kiểm thử chấp nhận

Codex cần tự kiểm tra tối thiểu các trường hợp sau:

1. Chưa có dữ liệu thật: hiện `n = 0`, không hiện kết luận thị trường.
2. Nạp mẫu minh họa: mẫu được gắn nhãn, không tính vào tiến độ và kết luận.
3. Thêm phiếu thật hợp lệ: tiến độ và tổng hợp cập nhật đúng.
4. Thêm phiếu thiếu chi trả hoặc địa bàn: giữ trạng thái thiếu, không thành 0.
5. Nhập file có bản ghi trùng và xung đột: hiện xem trước, không ghi đè trước khi chọn cách xử lý.
6. Có cả phiếu cá nhân và dữ liệu tổng hợp: chỉ số không cộng trùng.
7. Giá đối thủ khác khẩu phần: tách nhóm hoặc chuẩn hóa có ghi rõ công thức.
8. Giá khuyến mãi và giá thường: không trộn không nhãn.
9. Đếm lưu lượng dừng giữa chừng: dùng thời lượng thực tế và ghi phiên chưa hoàn thành.
10. Người đi qua lớn hơn người vào và đơn hàng: ba chỉ số tách riêng, không tự suy diễn.
11. Mẫu nhỏ: hiện cảnh báo và khóa kết luận mạnh.
12. Dữ liệu cũ thiếu trường mới: trang vẫn mở, bản ghi được gắn cờ metadata.
13. Xuất rồi nhập lại: dữ liệu, trạng thái hợp lệ và nhãn mẫu minh họa được giữ.
14. Desktop và mobile: không tràn ngang, không đè chữ, chữ không mờ.
15. Mọi nút trong phạm vi sửa đều bấm được và không sinh lỗi console.

## 7. Ngoài phạm vi

- Không tự tạo phản hồi khảo sát, lưu lượng, giá thuê chốt, doanh số hay bằng chứng hiện trường.
- Không coi khảo sát 20-30 phản hồi tự chọn là mẫu đại diện.
- Không thêm module khảo sát trùng chức năng với module hiện có.
- Không sao chép giao diện, nội dung hay code của hệ thống tham khảo.
- Không đổi hướng sản phẩm thành một ngành duy nhất. Web vẫn là bản tổng quan cho nhiều trường hợp kinh doanh, thực phẩm cận hạn chỉ là một preset.
- Không deploy khi chưa được yêu cầu riêng. Sau khi sửa, báo rõ file đã đổi, kiểm thử đã chạy và giới hạn còn lại.
