# Plan nâng cấp web Market Research Hà Nội lên 8,5-9,0

## 1. Mục tiêu điểm

Điểm hiện tại của bản Vercel:

- Market research: **7,6/10**.
- Yêu cầu môn học: **6,8/10**.
- Dữ liệu sáu lớp: **8,8/10**.
- Hiển thị sáu lớp trên WeMap: **5,0/10**.

Mục tiêu sau nâng cấp:

- Yêu cầu môn học: **8,5/10 trở lên**, hướng tới **9,0/10**.
- Market research: **8,5/10 trở lên**, hướng tới **8,8-9,0/10** nếu sửa hết lỗi hệ thống và làm rõ bằng chứng.
- Quyết định kinh doanh thật: **7,8-8,4/10** khi chưa có dữ liệu sơ cấp thật. Không hứa 9,0 cho quyết định thật nếu chưa có khảo sát, lưu lượng, giá thuê chốt hoặc doanh số.

## 2. Nguyên tắc thực hiện

- Sửa lỗi chặn điểm trước, không thêm module trùng chức năng.
- Mọi lớp dữ liệu phải nhìn thấy, bật tắt được và kiểm chứng được trên WeMap.
- Mọi nút, tìm kiếm, bộ lọc, popup, xuất dữ liệu và chuyển module phải dùng được thật.
- Thiếu dữ liệu ghi thiếu, mẫu minh họa gắn nhãn, giá chào không gọi là giá chốt.
- Không tự tạo khảo sát, lưu lượng, giá thuê giao dịch, doanh số hay bằng chứng hiện trường.
- Không sao chép giao diện, nội dung hay code của hệ thống tham khảo.
- Chỉ dùng dấu gạch ngắn `-`.
- Kiểm tra desktop, mobile, sáng, tối, mọi tab, mọi vị trí cuộn, popup, modal, chip, bảng và trạng thái tắt.

## 3. Giai đoạn 1 - sửa lỗi chặn yêu cầu môn học

### 3.1. WeMap và sáu lớp dữ liệu

Việc cần làm:

- Kiểm tra token, domain được phép, thứ tự tải SDK, style, center, zoom và sự kiện load của WeMap trên Vercel.
- Bảo đảm bản đồ mở đúng Hà Nội, không trắng, không lệch tâm, không kẹt trạng thái tải lại.
- Vẽ và bật tắt độc lập sáu lớp:
  - Ranh giới Hà Nội.
  - 126 xã/phường.
  - Đường phố và ngõ/hẻm.
  - POI 21.411.
  - Dân số theo xã/phường năm 2025.
  - Doanh nghiệp/tổ chức 1.858 có tọa độ.
- Mỗi lớp có chú giải, trạng thái đang tải, lỗi tải và số đối tượng đang hiển thị.
- Popup địa bàn hiện tên, dân số, diện tích, mật độ, POI, doanh nghiệp, đường-ngõ và địa chỉ UBND nếu có.
- Popup POI và doanh nghiệp hiện tên, nhóm hoặc ngành, địa bàn, tọa độ, địa chỉ nếu có và nguồn.
- Bộ lọc POI theo nhóm, doanh nghiệp theo ngành, bán kính 500 m, 1 km, 3 km đếm điểm thật đã tải.
- Không để popup địa bàn che popup POI/doanh nghiệp khi bấm đúng điểm.
- Bỏ hoặc sửa nhãn điều khiển Mapbox gây hiểu nhầm nếu SDK nền là WeMap.

Tiêu chí đạt:

- Mở trang là thấy bản đồ Hà Nội.
- Bật tắt từng lớp thấy thay đổi trực quan.
- Sáu lớp không đè mất chữ, chú giải và panel.
- Kiểm tra được trên desktop và mobile.

Tác động điểm: yêu cầu môn học từ 6,8 lên khoảng 8,3-8,7.

### 3.2. Điều hướng và module trắng

Việc cần làm:

- Rà soát toàn bộ cây điều hướng, bỏ mục trùng Tổng quan và mục con sai đích.
- Mục Đối thủ phải mở đúng đối thủ và giá, không mở Bằng chứng mặt bằng.
- Logistics, kinh tế đơn hàng, mô hình hoạt động và mọi module con TMĐT phải mở đúng nội dung.
- Chuyển module không để vùng chính trắng, không cần tải lại trang.
- Trạng thái module đang chọn phải khớp tiêu đề, nội dung và nút điều hướng.
- Lỗi tải module phải hiện thông báo rõ và nút thử lại, không im lặng.

Tiêu chí đạt:

- Bấm lần lượt mọi mục và mục con, không có trang trắng.
- Không có hai mục khác tên mở cùng một nội dung ngoài chủ đích đã ghi rõ.
- Quay lại, tải lại và đổi ngôn ngữ không làm mất module đang xem một cách khó hiểu.

Tác động điểm: market research tăng khoảng 0,3-0,5.

### 3.3. Tìm kiếm và quyền khách

Việc cần làm:

- Tìm xã/phường hiện dropdown rõ, bấm được, chọn xong cập nhật hồ sơ, bản đồ và thẻ tổng quan.
- Tìm đối thủ theo tên trả đúng kết quả nếu dữ liệu có, ví dụ chuỗi cà phê, siêu thị, nhà thuốc.
- Tìm ngành mở đúng preset hoặc module liên quan.
- Khách được xem, tìm, lọc, bật lớp bản đồ, xem hồ sơ, so sánh cơ bản và xem nguồn.
- Chỉ khóa thao tác sửa, xóa, nhập dữ liệu và xuất nâng cao nếu thật sự cần phân quyền.
- Nút bị khóa phải ghi lý do ngắn và không làm chữ mờ khó đọc.
- Đăng nhập demo không làm mất ngành, địa bàn, ngôn ngữ hoặc shortlist đang chọn.

Tiêu chí đạt:

- Tìm địa bàn và đối thủ đều có kết quả nhìn thấy và bấm được.
- Khách hoàn thành được luồng khám phá chính mà không cần đăng nhập.
- Analyst/Admin sửa và xuất được đúng quyền đã công bố.

Tác động điểm: yêu cầu môn học và market research tăng khoảng 0,2-0,4.

## 4. Giai đoạn 2 - nâng chất lượng market research

### 4.1. Đối thủ, giá và mặt bằng

Việc cần làm:

- Tách rõ đối thủ trực tiếp, đối thủ gián tiếp, POI xung quanh và bằng chứng mặt bằng.
- Bảng đối thủ có tên, ngành, địa bàn, khoảng cách hoặc bán kính, kênh bán, sản phẩm, khẩu phần, giá, ngày quan sát, nguồn và mức kiểm chứng.
- Chỉ so giá cùng sản phẩm, khẩu phần, đơn vị và điều kiện tương đương.
- Giá khuyến mãi, combo, phí giao hàng và giá thường tách nhãn.
- Mặt bằng hiện giá chào, giá/m², diện tích, mặt tiền nếu có, ngày tin, tuổi tin, nguồn và kịch bản đàm phán.
- Dấu hiệu tập trung đối thủ phải có nút chuyển đổi diễn giải: cụm cầu đã được chứng minh hoặc bão hòa cạnh tranh.

Tiêu chí đạt:

- Người dùng trả lời được ai là đối thủ, bán gì, giá nào, ở đâu, nguồn nào và mức tin cậy ra sao.
- Không trộn giá khác khẩu phần hoặc khác điều kiện.

Tác động điểm: tiêu chí đối thủ từ 7,6 lên khoảng 8,6-9,0.

### 4.2. Khách hàng và nhu cầu

Việc cần làm:

- Giữ 29 chỉ số thứ cấp kèm nguồn, thời gian, phạm vi và giới hạn.
- Phân khúc khách theo địa bàn, tuổi, thu nhập, hành vi, kênh mua và nhu cầu nếu dữ liệu cho phép.
- Tách rõ số liệu Hà Nội, số liệu toàn quốc dùng làm bối cảnh và giả định của mô hình.
- Mọi biểu đồ khách hàng ghi `n`, nguồn và mức suy luận được phép.
- Không suy nhu cầu theo xã/phường từ tỷ lệ toàn quốc.

Tiêu chí đạt:

- Mỗi nhận định khách hàng truy được về nguồn hoặc giả định.
- Phần chưa có khảo sát thật được ghi rõ là khoảng trống.

Tác động điểm: tiêu chí khách hàng từ 7,8 lên khoảng 8,5-8,8.

### 4.3. Thu thập sơ cấp

Thực hiện theo đặc tả `docs/primary-collection-improvement.md`.

Ưu tiên:

- Phiếu khách có mã, thời điểm, địa bàn, kênh thu thập, đồng ý tham gia, trạng thái hợp lệ và loại bản ghi.
- Kế hoạch lấy mẫu và tiến độ theo địa bàn, nhóm khách, kênh và khung giờ.
- Giá đối thủ theo khẩu phần, kênh bán và mức kiểm chứng.
- Lưu lượng theo thời gian đếm thực tế, tách người qua, người dừng, người vào và đơn hàng.
- Nhập CSV/JSON có xem trước xung đột và chống cộng trùng.
- Mẫu nhỏ khóa kết luận mạnh.

Giới hạn thật:

- Công cụ tốt không thay bằng chứng thật.
- Khi `n = 0`, tiêu chí thu thập sơ cấp không thể đạt 9,0 theo nghĩa hoàn thành nghiên cứu.
- Khảo sát 20-30 phản hồi tự chọn chỉ là thăm dò, không đại diện Hà Nội.

Tác động điểm:

- Chỉ sửa công cụ: tiêu chí thu thập sơ cấp từ 5,8 lên khoảng 6,8-7,4.
- Có dữ liệu thật nhỏ nhưng rõ nguồn gốc: lên khoảng 7,8-8,4.
- Muốn gần 9,0 cần mẫu, lưu lượng và kiểm chứng hiện trường đủ tốt.

### 4.4. Phân tích, quy mô và quyết định

Việc cần làm:

- Chấm điểm hiện trọng số, độ phủ, dữ liệu thiếu và lý do từng địa bàn.
- Độ nhạy trọng số hiện khoảng hạng, tần suất vào nhóm đầu và nguy cơ đảo hạng.
- So sánh A/B/C dùng cùng ngành, cùng bán kính và cùng bộ tiêu chí.
- TAM/SAM/SOM ghi nguồn giả định, kịch bản thấp, cơ sở, cao và điều kiện bác bỏ.
- Kinh tế đơn hàng tách giá bán, biên gộp, phí sàn, thanh toán, giao hàng, đóng gói, hoàn hàng, thuê, nhân sự và vận hành.
- Hòa vốn hiện đơn/ngày, biên an toàn và giả định nào làm kết quả đổi dấu.
- Memo quyết định xuất được, gồm địa bàn chọn, bằng chứng, rủi ro, việc kiểm chứng tiếp theo và điều kiện dừng.

Tiêu chí đạt:

- Người dùng giải thích được vì sao địa bàn đứng đầu và điều gì làm thứ hạng thay đổi.
- Không có một bộ giả định kinh tế đơn hàng trùng ở nhiều module.

Tác động điểm: tiêu chí phân tích từ 8,4 lên khoảng 8,8-9,1.

### 4.5. Thương mại điện tử và vận hành

Việc cần làm:

- Kênh TMĐT so sánh sàn, mạng xã hội, website, cửa hàng và giao nhanh theo phí, chuyển đổi, hoàn hàng, logistics và kiểm soát khách hàng.
- Logistics hiện bán kính phục vụ, thời gian giao ước tính, ngõ hẹp, điểm lấy hàng, rủi ro ngập và chi phí giao.
- Mô hình hoạt động nối khách hàng, giá trị, kênh, quan hệ khách, logistics, đối tác, doanh thu, chi phí và rủi ro.
- Mọi số vận hành chưa đo phải ghi giả định minh họa.

Tiêu chí đạt:

- Chuỗi từ nhu cầu đến đơn hàng, giao hàng, doanh thu, chi phí và rủi ro đọc liền mạch.
- Không trình bày giả định như số vận hành thật.

Tác động điểm: tiêu chí TMĐT và hệ thống từ 7,2 lên khoảng 8,5-8,8.

## 5. Giai đoạn 3 - hoàn thiện hệ thống và trình bày

Việc cần làm:

- Sửa nhãn điều hướng đè mũi tên, bảng tràn, cột cuối bị cắt, toast đè nội dung và tiêu đề bị highlight bất thường.
- Dịch đủ 5 ngôn ngữ cho điều hướng, placeholder, trạng thái, cảnh báo và nút chính. Tên địa bàn và dữ liệu người dùng giữ nguyên.
- Địa chỉ UBND hiện đủ trong hồ sơ nếu dữ liệu đã có. Tọa độ UBND thiếu phải ghi thiếu, không tự đặt điểm.
- Dữ liệu chính không chỉ hiện 5 dòng tổng. Cần trạng thái nguồn, độ phủ, lần cập nhật, nhập, xuất và kiểm định.
- Supabase hiện trạng thái kết nối, đồng bộ, lỗi và dữ liệu cục bộ dự phòng.
- Đăng nhập demo ghi rõ là demo. Muốn gọi là bảo mật thật cần Supabase Auth và phân quyền phía máy chủ.
- Kiểm tra tương phản mọi ô, chip, nhãn trên ảnh, popup, modal, bảng, biểu đồ và trạng thái tắt.
- Kiểm tra hiệu năng tải lớp đường-ngõ và POI, dùng lazy load hoặc rút gọn hình học hiển thị nhưng giữ số tổng pipeline.

Tiêu chí đạt:

- Không chữ mờ, không ô đè chữ, không bảng cắt cột quan trọng.
- Không lỗi console trong luồng chính.
- Mobile dùng được toàn bộ luồng khám phá.

Tác động điểm: hệ thống và trình bày tăng khoảng 0,3-0,6.

## 6. Thứ tự ưu tiên

1. WeMap sáu lớp.
2. Điều hướng module trắng và mục sai đích.
3. Tìm kiếm địa bàn và đối thủ.
4. Quyền khách và trạng thái nút khóa.
5. Đối thủ, giá, khẩu phần và mặt bằng.
6. Thu thập sơ cấp theo đặc tả riêng.
7. Phân tích, độ nhạy, memo quyết định.
8. TMĐT, logistics, mô hình hoạt động.
9. Dịch, tương phản, bảng, hiệu năng và dữ liệu chính.

Không thêm tính năng mới trước khi xong ba mục đầu.

## 7. Điểm kỳ vọng sau từng giai đoạn

| Mốc | Market research | Yêu cầu môn học | Điều kiện |
|---|---:|---:|---|
| Hiện tại | 7,6 | 6,8 | Bản Vercel đang lỗi bản đồ và điều hướng |
| Xong giai đoạn 1 | 8,2-8,5 | 8,5-8,8 | WeMap sáu lớp ổn định, không module trắng, tìm kiếm dùng được |
| Xong giai đoạn 2 | 8,5-8,8 | 8,7-9,0 | Đối thủ, khách hàng, phân tích, TMĐT và công cụ sơ cấp hoàn thiện |
| Xong giai đoạn 3 | 8,7-9,0 | 8,9-9,2 | Giao diện, dịch, dữ liệu, đồng bộ và kiểm thử toàn diện đạt |
| Có bằng chứng sơ cấp thật | 8,8-9,2 | 9,0-9,3 | Mẫu, lưu lượng và kiểm chứng hiện trường rõ nguồn gốc |

## 8. Hạn chế thực sự khó

- **Bằng chứng sơ cấp thật:** cần người trả lời, đếm lưu lượng và kiểm chứng tại điểm. Phần mềm không tự tạo được.
- **Giá thuê chốt và doanh số thật:** tin rao là giá chào, nền tảng công khai hiếm khi có giá giao dịch và doanh số cửa hàng.
- **Độ phủ OSM:** POI và doanh nghiệp thiên lệch trung tâm, mặt phố, thiếu ngõ và ngoại thành. Số doanh nghiệp trên bản đồ chỉ khoảng 0,44% số doanh nghiệp đăng ký, dùng để so mật độ tương đối, không phải tổng thị trường.
- **Ranh giới chính thức:** dữ liệu hình học đang dựa trên nguồn mở, chưa phải bản đồ địa chính chính thức nếu chưa có file GIS được cấp.
- **Tọa độ UBND:** địa chỉ có thể đủ hơn tọa độ. Không được tự suy tọa độ khi chưa đối chiếu.
- **Token WeMap:** token phía trình duyệt có thể bị xem trong mã nguồn. Muốn an toàn hơn cần token giới hạn domain hoặc proxy phía máy chủ.
- **Đăng nhập và phân quyền thật:** demo phía client không phải bảo mật máy chủ. Cần Supabase Auth, chính sách RLS theo người dùng và kiểm thử quyền.
- **Đại diện mẫu:** khảo sát trực tuyến hoặc mẫu tiện lợi không tự thành mẫu đại diện Hà Nội dù giao diện đẹp.
- **Dự báo nhu cầu theo xã/phường:** dân số và POI là proxy, không phải cầu mua thật theo ngành.

## 9. Kiểm thử cuối

- Mở bản deploy mới, không dùng cache cũ.
- Bật tắt sáu lớp WeMap và bấm popup từng loại.
- Bấm mọi mục điều hướng và module con.
- Tìm địa bàn, ngành và đối thủ.
- Đổi ngành, ngôn ngữ, vai trò và địa bàn.
- Kiểm tra shortlist, chấm điểm, A/B/C, độ nhạy, TAM/SAM/SOM, kinh tế đơn hàng và memo.
- Nhập file trùng, xung đột, thiếu trường và xuất lại.
- Kiểm tra desktop, mobile, sáng, tối, cuộn hết từng tab.
- Ghi lại điểm sau sửa theo cùng hai khung, không đổi tiêu chí để làm đẹp điểm.
