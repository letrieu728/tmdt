# Market Research Hà Nội - Nghiên cứu thị trường & chọn địa điểm kinh doanh

Web nghiên cứu thị trường cho **Hà Nội** (không phải toàn quốc), phục vụ môn Thương mại điện tử và bài toán chọn địa điểm mở điểm kinh doanh: quán cà phê, siêu thị mini, nhà hàng, nhà thuốc, thời trang, điện tử, dịch vụ, giáo dục, văn phòng, logistics/vận tải và các ngành bán lẻ/dịch vụ khác. Ứng dụng chạy hoàn toàn ở phía trình duyệt (static site), dùng **WeMap** làm nền bản đồ, tìm kiếm địa điểm và định tuyến, kết hợp dữ liệu mở đã xử lý sẵn cho **126 xã/phường** sau sắp xếp hành chính 2026.

> Nguyên tắc xuyên suốt: số liệu có nguồn và ngày kiểm chứng; dữ liệu mẫu, giả định và số chưa kiểm chứng được ghi nhãn rõ; thiếu dữ liệu thì để trống, không tự bịa số thay vào.

## Bài toán

Chọn địa điểm kinh doanh ở Hà Nội thường dựa trên cảm tính hoặc một vài con số rời rạc: dân số đông chưa chắc có khách, nhiều đối thủ chưa chắc xấu (tụ tập hút khách) hoặc tốt (bão hòa), giá thuê chào chưa phải giá chốt, và ranh giới hành chính không phải vùng thị trường tự nhiên. Web này gom các lớp bằng chứng công khai vào một luồng làm việc duy nhất để người dùng:

1. So sánh 126 xã/phường theo dân số, mật độ, POI, công ty/tổ chức, đường/ngõ và điểm cùng ngành.
2. Chấm điểm, xếp hạng địa bàn theo trọng số tự chỉnh, kiểm tra độ nhạy khi đổi trọng số.
3. Đối chiếu đối thủ, giá thuê, dấu vết đóng cửa/trả mặt bằng, ngập và giao thông.
4. Ghi lại khảo sát khách hàng, thực địa và quyết định kèm mức độ tin cậy của bằng chứng.

Kết quả đầu ra là **danh sách rút gọn có điều kiện kèm lý do và rủi ro**, không phải lời hứa doanh số.

## Tính năng theo 6 mục chính

Điều hướng chính gồm 6 mục; bên trong còn các tab chuyên sâu (Chấm điểm & Xếp hạng, So sánh A/B/C, Thực địa, Quy mô & Xu hướng, Thương mại điện tử, Dữ liệu thứ cấp, 126 xã/phường & Ngành, Dữ liệu & Giới hạn).

### 1. Tổng quan

- Hành trình 5 bước: Chọn ngành → Khám phá địa bàn → Hiểu khách hàng → So đối thủ → Chốt địa điểm.
- Chọn ngành kinh doanh và xã/phường (tìm nhanh theo tên), xem hồ sơ địa bàn: dân số 2026, mật độ, diện tích, POI, công ty/tổ chức, địa điểm kinh doanh, km đường/ngõ, Alley Index, POI/1.000 dân, điểm cùng ngành và dân/điểm cùng ngành.
- Đếm thật POI/công ty/địa điểm kinh doanh trong bán kính quanh tâm địa bàn bằng khoảng cách đường thẳng trên từng điểm pipeline, không nội suy theo diện tích.
- Danh sách rút gọn (shortlist) bấm được để mở hồ sơ địa bàn; banner quyết định cần chốt; insight thị trường có số đối chiếu.

### 2. Bản đồ

- Bản đồ WeMap toàn phần: ranh giới Hà Nội, 126 xã/phường, choropleth mật độ dân số, POI và công ty dạng cluster, 3 lớp đường/ngõ, trụ sở UBND và lớp Overture Places.
- Panel lớp bản đồ nằm cạnh bản đồ, bật/tắt từng lớp, lọc ngành, quét bán kính, popup điểm hiện tên, nhóm/loại, xã/phường, tọa độ, địa chỉ (nếu nguồn có) và nguồn dữ liệu.
- Tìm kiếm địa điểm và định tuyến bằng WeMap; ghim điểm, dịch ghim chính xác theo mét, sao chép tọa độ nhiều định dạng.

### 3. Khách hàng

- Thêm phản hồi khảo sát (tuổi, thu nhập, tần suất mua/dùng, mức sẵn sàng chi trả, địa bàn, mức hài lòng, ghi chú), nạp phản hồi mẫu minh họa có gắn nhãn, xuất CSV.
- Tổng hợp phân khúc theo tuổi/thu nhập/hành vi; thiết kế mẫu khảo sát: cỡ mẫu theo độ tin cậy/sai số/tỷ lệ phản hồi, hạn ngạch phân khúc, mẫu bảng hỏi sao chép/tải về.
- Quy mô thị trường TAM/SAM/SOM theo kịch bản thấp/cơ sở/cao và độ nhạy giả định.

### 4. Đối thủ

- Màn hình riêng tách khỏi bằng chứng công khai: số điểm cùng ngành tại địa bàn đang chọn, dân/điểm, top địa bàn theo điểm cùng ngành.
- Công tắc cách đọc điểm cùng ngành: tụ tập hút khách (+) hoặc cạnh tranh/bão hòa (−), áp dụng vào chấm điểm.
- Bảng giá đối thủ nhập tay kèm benchmark (thấp nhất/trung vị/trung bình/cao nhất) và vị thế giá dự kiến; chuỗi xu hướng nhập tay kèm biểu đồ và CAGR.

### 5. Bằng chứng

- Thẻ bằng chứng phân tầng: Công bố / Xác minh từ xa / Giả định / Tính toán, mỗi số kèm nguồn và ngày kiểm chứng.
- Mặt bằng tham chiếu và snapshot giá thuê sau lọc trùng, kịch bản giá chốt là giả định thương lượng ghi rõ, không gọi là giá giao dịch.
- Xác minh từ xa theo khu vực và nền tảng (dấu vết đóng cửa, trả mặt bằng, ngập, ùn tắc) ghi nhãn không phải thực địa; không scrape nền tảng, không bịa rating/menu.
- Lớp Overture Places, địa chỉ trụ sở UBND 126/126, căn cứ pháp lý ranh giới và giới hạn hình học đang vẽ.

### 6. Quyết định

- Kết luận một dòng, độ phủ dữ liệu theo xã/phường, cảnh báo thiếu ghi nhận OSM.
- Mô hình độ tin cậy quyết định theo lớp bằng chứng, trần trung thực khi thiếu khảo sát sơ cấp, thực địa, giá chốt và doanh số thật.
- Backtest proxy nội bộ và phân tích độ nhạy/đảo hạng khi đổi trọng số, scatter matrix 2×2 cầu-cung POI.
- Hòa vốn và kịch bản kinh tế, nhật ký quyết định, KPI dự báo/thực tế, tải biên bản quyết định dạng Markdown; so sánh mặt bằng A/B/C và phiếu thực địa ở các tab liên quan.

Ngoài ra: đăng nhập thường cục bộ; mọi người dùng đều điền/chỉnh sửa Khách hàng sơ cấp, Thực địa tại điểm, shortlist/A/B/C và dữ liệu làm việc trong trình duyệt, dữ liệu cục bộ IndexedDB/localStorage làm mặc định, Supabase chỉ là tùy chọn đồng bộ sau khi người dùng cấu hình thủ công và backend đã có Auth + RLS, giao diện 5 ngôn ngữ (VI/EN/ZH/KO/JA), xuất/nhập CSV/JSON dự án, báo cáo in/PDF. Đăng nhập chưa phải xác thực máy chủ.

## Dữ liệu: 6 nhóm lớp chính và lớp bổ sung

| Nhóm lớp | Nội dung | Quy mô hiện tại |
|---|---|---|
| 1. Hành chính | Ranh giới Hà Nội, 126 xã/phường (51 phường, 75 xã) | 126/126 đơn vị; dân số 8.807.523 người (2026); diện tích 3.359,84 km² |
| 2. Dân số | Choropleth mật độ, dân số/diện tích/mật độ từng đơn vị | 126/126 có dân số và diện tích 2026 |
| 3. POI | Điểm quan tâm OSM đã làm sạch, cluster trên bản đồ | 21.411 POI, 12 nhóm |
| 4. Doanh nghiệp | Công ty/tổ chức và địa điểm kinh doanh từ OSM; lớp bổ sung Overture riêng | 1.858 công ty/tổ chức OSM; 7.956 địa điểm kinh doanh; 140.487 địa điểm kinh doanh Overture confidence ≥0,60 (không cộng tổng OSM) |
| 5. Giao thông | Đường trục chính, đường phố/dân sinh, ngõ/lối nhỏ | 3.020,1 + 26.284,6 + 4.495,0 = 33.799,7 km |
| 6. Giá thuê & rủi ro | Snapshot tin thuê sau lọc trùng, dấu vết ngập/ùn tắc/đóng cửa | Mẫu 25 tin sau lọc từ 37 ứng viên (kiểm tra 24/12/2026) |

Lớp bổ sung: **trụ sở UBND** (địa chỉ 126/126 theo Thông báo 729/TB-UBND ngày 25/6/2026; tọa độ OSM townhall khớp đúng tên 74/126, phần còn lại để trống) và **Overture Places** (359.861 địa điểm trong polygon 126 xã/phường; lớp địa điểm kinh doanh đầy đủ 140.487 điểm confidence ≥0,60, lớp vẽ nhanh là mẫu 6.000 điểm).

## Pipeline dữ liệu Geofabrik/OSM

Số liệu bản đồ chính lấy từ pipeline xử lý file OSM PBF Việt Nam của Geofabrik, tải và xử lý ngày 24/12/2026 (kích thước PBF và mã kiểm tra ghi trong `data/processed/summary.json`):

- Lọc điểm/đường trong ranh giới Hà Nội, gán xã/phường bằng polygon 126 đơn vị, loại điểm ngoài Hà Nội và bản ghi trùng (số loại ghi trong `summary.json`).
- POI sạch: **21.411** điểm thuộc 12 nhóm (giao thông 4.672; mua sắm 2.860; bán lẻ thiết yếu 1.432; ăn uống 3.497; giáo dục 2.440; di tích/văn hóa 1.242; tài chính 1.141; giải trí 1.135; dịch vụ 903; lưu trú 827; y tế 544; hành chính 718).
- Công ty/tổ chức: **1.858**; địa điểm kinh doanh: **7.956**. Đây là số ghi nhận trong OSM, không phải tổng đăng ký doanh nghiệp.
- Đường/ngõ: trục chính **3.020,1 km**, đường phố/dân sinh **26.284,6 km**, ngõ/lối nhỏ **4.495,0 km**; tổng **33.799,7 km**.
- Overture Places release 2026-12-16.0, trích lại toàn bộ ngày 27/12/2026: **359.861** địa điểm nằm trong polygon 126 xã/phường. Lớp mẫu vẽ 6.000 điểm vẫn giữ để xem nhanh theo ngành; lớp địa điểm kinh doanh đầy đủ nằm ở mục dưới.
- Mở rộng tọa độ địa điểm kinh doanh: từ toàn bộ Overture Places trong polygon 126 xã/phường, chỉ giữ 10 nhóm ngành kinh doanh, confidence ≥0,60, loại điểm đã đóng cửa và giảm trùng tên gần nhau theo ô 25 m, vẫn có thể còn bản ghi trùng hoặc cụm tọa độ chung. Kết quả **140.487 điểm ở 126/126 xã/phường**, trong đó **53.547 điểm confidence ≥0,80**, tại `data/processed/business-premises-overture-hanoi.csv.gz`. Đây là địa điểm kinh doanh quan sát được gồm cả hộ kinh doanh/chi nhánh/điểm bán, không phải danh sách 164.783 doanh nghiệp đang hoạt động và **không cộng vào 1.858 công ty/tổ chức OSM**. Overture Places công bố theo CDLA-Permissive-2.0, Apache-2.0 hoặc CC0-1.0 tùy nguồn đóng góp; xem https://docs.overturemaps.org/guides/places/.

Dân số/diện tích 126 đơn vị theo hồ sơ sắp xếp hành chính 2026 (Nghị quyết 1656/NQ-UBTVQH15); đối chiếu điều tra giữa kỳ 01/4/2024 và dân số trung bình 2026 chênh dưới 1,4% do khác thời điểm và khái niệm.

## WeMap SDK

- **WeMap là bắt buộc** cho nền bản đồ, tìm kiếm địa điểm và định tuyến; không có nền dự phòng OSM/Google Maps. Thiếu token, token sai/hết quyền hoặc không tải được CDN thì bản đồ, tìm kiếm trên bản đồ và định tuyến bị khóa, các module phân tích còn lại vẫn dùng được.
- Web dùng WeMap GL JS đóng gói trong `assets/vendor/` và gọi dịch vụ WeMap bằng access token người dùng tự nhập, chỉ lưu trong localStorage của trình duyệt. Bản sửa đã bỏ token mặc định hard-code. Token cũ từng nằm trong repo/site công khai phải được thu hồi/đổi ở WeMap trước khi dùng lại; không chia sẻ token qua kênh công khai.
- Popup và thẻ chi tiết địa điểm của WeMap được định dạng lại để chữ luôn rõ trên nền sáng, kể cả khi hệ điều hành ở chế độ tối; ảnh mặc định chung của thẻ địa điểm bị ẩn để tránh hiểu nhầm là ảnh thật của địa điểm.

## Kiến trúc file

```text
tmdt/
├── index.html                  # Toàn bộ ứng dụng: giao diện, CSS, logic, dữ liệu nhúng
├── assets/                     # 8 ảnh thật Hà Nội (hero, panel, banner tab) - xem mục Ảnh thật
├── README.md                   # Tài liệu này
├── supabase/
│   └── schema.sql              # Schema + RLS policy dán vào Supabase SQL Editor
└── data/
    └── processed/
        ├── summary.json                    # Thống kê pipeline Geofabrik/OSM
        ├── ward-summary.csv                # Bảng tổng hợp pipeline theo 126 xã/phường
        ├── ward-canonical.json             # Nguồn số duy nhất cho hồ sơ/popup/bảng/A-B-C
        ├── boundary-coverage.csv           # Độ phủ ranh giới
        ├── hanoi-126-boundaries.geojson    # Polygon 126 xã/phường (OSM)
        ├── hanoi-city-boundary.geojson      # Polygon ranh giới thành phố
        ├── poi-clean.csv                   # 21.411 POI đã làm sạch
        ├── companies.csv                   # 1.858 công ty/tổ chức OSM
        ├── business-locations.csv          # 7.956 địa điểm kinh doanh OSM
        ├── roads-main-lite.geojson.gz      # Đường trục chính rút gọn để hiển thị
        ├── roads-street-lite.geojson.gz    # Đường phố/dân sinh rút gọn, lazy-load từ zoom 11
        ├── roads-alley-lite.geojson.gz     # Ngõ/lối nhỏ rút gọn, lazy-load từ zoom 12
        ├── overture-summary.json           # Phương pháp và số Overture Places
        ├── overture-category-summary.csv   # Số theo ngành Overture
        ├── overture-places-sample.csv      # Mẫu vẽ 6.000 điểm Overture
        ├── business-premises-overture-hanoi.csv.gz # 140.487 địa điểm kinh doanh Overture, không cộng tổng OSM
        └── rent-snapshot-2026-12-24.csv    # Snapshot giá thuê 24/12/2026
```

Ứng dụng là static site một file HTML chính, không cần build step. Mặc định dữ liệu nhập tay lưu IndexedDB/localStorage trong trình duyệt; `index.html` không còn cắm sẵn Project URL/anon key Supabase và không tự đồng bộ khi khách mở trang. Xuất JSON ở tab Dữ liệu & Giới hạn dùng để sao lưu hoặc chuyển thiết bị.

## Cơ sở dữ liệu dùng chung (Supabase)

Bảng trên Supabase: `shortlist_items` (danh sách rút gọn + ghi chú theo địa bàn), `user_sources` (nguồn dữ liệu người dùng thêm), `activity_log` (nhật ký thao tác, chỉ ghi thêm), `imported_datasets` (dữ liệu import, payload giới hạn 512 KB), `app_settings` (ngành/địa bàn đang chọn). Mọi bảng bật Row Level Security. Bản `supabase/schema.sql` đã sửa theo hướng authenticated-only: anon không có quyền; người dùng đã đăng nhập ghi dữ liệu cộng tác, cài đặt và nhật ký. Giới hạn độ dài/kích thước nằm trong schema.

Trạng thái bản core27 ngày 26/12/2026: bản local đóng zip để deploy Vercel Production, chưa áp schema mới lên Supabase cloud. Web mặc định chạy cục bộ. Muốn đồng bộ thật phải hoàn thiện Supabase Auth, chạy schema mới trong SQL Editor, rồi cấu hình URL/anon key thủ công trong trình duyệt. Chỉ dán anon key không còn đủ để đọc/ghi nếu schema mới đã áp dụng.

Giới hạn bảo mật, đọc kỹ: chỉ dùng anon key ở client, tuyệt đối không đưa service_role key vào web hay GitHub. Đăng nhập trong web vẫn là phiên cục bộ phía client, chưa phải Supabase Auth; đồng bộ mặc định tắt cho tới khi cấu hình xong. Policy cloud cũ có thể vẫn mở cho anon cho tới khi schema mới được áp dụng, nên không lưu dữ liệu nhạy cảm vào các bảng này.

## Cách chạy và deploy

Chạy cục bộ (khuyến nghị qua HTTP server để trình duyệt tải được CSV/GeoJSON trong `data/`):

```bash
cd tmdt-ban-sua-25-12
python3 -m http.server 8000
# Mở http://localhost:8000
```

Mở trực tiếp `index.html` bằng `file://` vẫn xem được phần lớn giao diện, nhưng một số trình duyệt chặn tải file dữ liệu cục bộ, khi đó các lớp đếm từ CSV sẽ báo chưa tải được thay vì dùng số ước lượng.

Deploy khi được duyệt: đóng gói `index.html`, `README.md`, `assets/`, `data/processed/` thành zip với `index.html` ở gốc zip; kèm `supabase/schema.sql` nếu cần tài liệu backend. Thiếu `assets/` sẽ mất ảnh thật, thiếu `data/processed/` sẽ mất lớp dữ liệu. Không cần biến môi trường hay bước build. Thư viện WeMap GL JS đã đóng gói trong `assets/vendor/`; vẫn cần mạng cho font và dịch vụ bản đồ/tìm kiếm/định tuyến WeMap.

## Nguồn, giới hạn và tính trung thực

- **OSM thiên lệch độ phủ:** trung tâm và mặt phố được ghi nhận dày hơn ngõ nhỏ và ngoại thành. Địa bàn ít POI/công ty được gắn nhãn "Ít dữ liệu OSM"; điểm thấp có thể do thiếu ghi nhận, không kết luận ngay thị trường yếu.
- **Công ty OSM không phải sổ doanh nghiệp:** 1.858 công ty/tổ chức tương đương khoảng 1,128% quy mô 164.783 doanh nghiệp đang hoạt động cuối 2025 (Ban Chỉ đạo Tổng điều tra kinh tế TP Hà Nội năm 2026, kết quả sơ bộ; truy cập 27/12/2026, https://tcnnld.vn/news/detail/73708/Doi-thoai-thuong-luong-tap-the-Nen-tang-xay-dung-quan-he-lao-dong-hai-hoa-o-Ha-Noi.html); đây là mốc đối chiếu quy mô, không phải tỷ lệ bao phủ sổ đăng ký. Số 422.212 đăng ký lũy kế đến 30/09/2025 chỉ là bối cảnh.
- **Overture Places là địa điểm, không phải đăng ký doanh nghiệp;** mẫu vẽ 6.000 thiên về confidence cao và ngành lớn, không đếm tổng theo phường/ngành từ mẫu. Tập địa điểm kinh doanh Overture trích toàn bộ trong polygon 126 xã/phường có 140.487 điểm confidence ≥0,60 sau giảm trùng tên gần nhau theo ô 25 m, vẫn có thể còn bản ghi trùng hoặc cụm tọa độ chung, trong đó 53.547 điểm confidence ≥0,80; đây là địa điểm kinh doanh quan sát được, không phải danh sách 164.783 doanh nghiệp đăng ký.
- **Giá thuê là giá chào** từ tin đăng đã lọc trùng; kịch bản chốt −10%/−20% là giả định thương lượng, không phải giá giao dịch đã quan sát. Ngày ghi là ngày kiểm tra nếu trang danh mục không hiện ngày đăng gốc.
- **Xác minh từ xa không phải thực địa:** dấu vết báo chí/nền tảng chỉ để lập danh sách kiểm tra; chưa đếm người, chưa phỏng vấn, chưa thu rating/menu theo quán có ngày dấu vết.
- **Hình học ranh giới đang vẽ là OSM/Geofabrik,** chưa phải file GIS chính thức mở; căn cứ pháp lý là Nghị quyết 1656/NQ-UBTVQH15 và bản đồ số 126 xã/phường trên iHanoi. Khi ký thuê hoặc làm pháp lý phải đối chiếu hồ sơ địa giới chính thức.
- **Chưa có dữ liệu sơ cấp:** khảo sát thật, đếm lưu lượng thực địa, giá chốt và doanh số thật đều đang trống; mô hình độ tin cậy trong web phản ánh trần này thay vì thổi phồng điểm.
- **Đăng nhập vẫn là demo phía client:** Mọi người dùng đều điền/chỉnh sửa Khách hàng sơ cấp, Thực địa tại điểm, shortlist/A/B/C, số mô hình và dữ liệu làm việc. Đây chưa phải xác thực máy chủ; dữ liệu nhập tay mặc định ở trình duyệt và mất nếu xóa dữ liệu trình duyệt mà chưa xuất JSON.
- Số liệu phụ trợ toàn quốc (TMĐT, giao đồ ăn, chuỗi bán lẻ) được ghi rõ phạm vi Việt Nam, không tách thành số Hà Nội khi nguồn không tách.

## Điểm mạnh

- Phủ đủ 126 xã/phường với dân số, mật độ, POI, công ty, đường/ngõ và điểm cùng ngành trong một luồng so sánh thống nhất.
- Đếm thật theo bán kính trên từng điểm pipeline; chấm điểm minh bạch trọng số, có độ nhạy và đảo hạng.
- Phân tầng bằng chứng và ghi nhãn mẫu/giả định/xác minh từ xa ngay tại chỗ, kèm nguồn và ngày kiểm chứng.
- Bản đồ WeMap nhiều lớp bật/tắt được, popup rõ chữ, giao diện sáng tương phản cao ở cả chế độ sáng/tối của hệ điều hành, dùng được trên laptop và mobile.
- Chạy static không cần tự vận hành máy chủ; dữ liệu cục bộ mặc định, xuất/nhập CSV/JSON, Supabase là tùy chọn sau Auth + RLS.

## Điểm yếu

- Độ phủ OSM/Overture không đều; ngoại thành và ngõ nhỏ dễ bị đánh giá thấp do thiếu ghi nhận.
- Chưa có khảo sát sơ cấp, thực địa, giá chốt và doanh số thật nên chưa đủ căn cứ hứa điểm quyết định cao.
- Giá thuê mẫu còn nhỏ và lẫn phân khúc; giá đối thủ, xu hướng và TAM/SAM/SOM phụ thuộc giả định nhập tay.
- Một file HTML lớn, nhiều module chồng lớp theo đợt bổ sung: khó bảo trì, kiểm thử tự động còn hạn chế.
- Phụ thuộc WeMap và token: mất quyền truy cập WeMap là mất bản đồ/tìm kiếm/định tuyến.
- Đăng nhập demo phía client chưa thay được Supabase Auth, sao lưu tập trung có kiểm soát.

## Hướng phát triển

1. Thu thập dữ liệu sơ cấp: khảo sát theo hạn ngạch, đếm lưu lượng thực địa theo khung giờ, hỏi giá thuê và điều kiện mặt bằng tại shortlist.
2. Bổ sung giá chốt/doanh số thật (ẩn danh) để hiệu chỉnh mô hình chấm điểm và hòa vốn.
3. Thay hình học OSM bằng GIS ranh giới chính thức khi có file mở; cập nhật pipeline theo lịch và ghi phiên bản dữ liệu.
4. Tách `index.html` thành module (giao diện, bản đồ, chấm điểm, dữ liệu) kèm kiểm thử tự động cho tính toán và tương phản.
5. Supabase Auth + policy cho người dùng đã đăng nhập trên database dùng chung hiện có; sao lưu định kỳ và nhật ký thay đổi chi tiết hơn.
6. Thu thập dấu vết nền tảng hợp lệ theo điều khoản (ngày dấu vết, số đánh giá, menu/giá) và ảnh đường phố có ngày chụp cho từng mặt bằng ứng viên.

## Ảnh thật Hà Nội (assets/)

Từ 25/12/2026 giao diện dùng ảnh thật thay tranh vẽ: nền hero Tổng quan là Hồ Hoàn Kiếm, panel hồ sơ địa bàn là phố cổ, và banner đầu các tab Khách hàng (cà phê vỉa hè), Đối thủ (cửa hàng tiện lợi WinMart+), Bằng chứng (chợ Đồng Xuân), Quyết định (cầu Long Biên), Thương mại điện tử (giao hàng xe máy), Dữ liệu thứ cấp (Văn Miếu). Ảnh tải về `assets/` cạnh `index.html` (chỉ nén/cắt khung hiển thị, không sửa nội dung), chữ trên ảnh có lớp phủ tương phản và caption đậm. Đây là ảnh minh họa địa danh/khu vực, không phải ảnh của từng mặt bằng hay địa bàn đang chọn. Khi đóng gói deploy phải kèm thư mục `assets/` cùng `index.html`; thiếu ảnh thì trang tự ẩn khung ảnh, các module còn lại vẫn chạy. Credit đầy đủ cũng nằm trong footer web (mục "Nguồn ảnh thật Hà Nội").

| Ảnh | File | Credit | Trang nguồn (page_url) | File ảnh gốc (media_url) |
|---|---|---|---|---|
| Hồ Hoàn Kiếm (nền hero Tổng quan) | `assets/ho-hoan-kiem.jpg` | Bem photography, CC BY 2.0, Wikimedia Commons | https://mapcarta.com/27412884 | https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Ho_Hoan_Kiem_%2813574475044%29.jpg/960px-Ho_Hoan_Kiem_%2813574475044%29.jpg.webp |
| Phố cổ Hà Nội (panel hồ sơ địa bàn) | `assets/pho-co-ha-noi.jpg` | Wikimedia Commons | https://www.yovotrip.com/destinations/hanoi | https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Old_Quarter%2C_Hanoi_%285678877743%29.jpg/960px-Old_Quarter%2C_Hanoi_%285678877743%29.jpg |
| Chợ Đồng Xuân (tab Bằng chứng) | `assets/cho-dong-xuan.jpg` | Wikimedia Commons | https://es.wikipedia.org/wiki/Han%C3%B3i | https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Hanoi_cho_dong_xuan.jpg/960px-Hanoi_cho_dong_xuan.jpg |
| Cầu Long Biên (tab Quyết định) | `assets/cau-long-bien.jpg` | Wikimedia Commons (Panoramio) | https://en.wikipedia.org/wiki/Long_Bien_Bridge | https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/Long_Bi%C3%AAn_Bridge_-_panoramio.jpg/960px-Long_Bi%C3%AAn_Bridge_-_panoramio.jpg |
| Văn Miếu (tab Dữ liệu thứ cấp) | `assets/van-mieu.jpg` | Lascar, Wikimedia Commons | https://revoucher.vn/bao-tang-my-thuat-viet-nam | https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Lascar_Entrance_to_The_Temple_of_Literature_%28Van_Mieu%29_%284550989230%29.jpg/1280px-Lascar_Entrance_to_The_Temple_of_Literature_%28Van_Mieu%29_%284550989230%29.jpg |
| Phố cà phê Hà Nội (tab Khách hàng) | `assets/pho-ca-phe-ha-noi.jpg` | Local Vietnam | https://localvietnam.com/hanoi/instagram-spots-cafes-hanoi/ | https://localvietnam.com/wp-content/uploads/2024/07/hanoi-street-coffee-1-1024x685.jpg |
| Cửa hàng tiện lợi WinMart+ (tab Đối thủ) | `assets/cua-hang-tien-loi-winmart.jpg` | Bnews (TTXVN) | https://bnews.vn/doanh-nghiep-tieu-dung-ban-le-viet-lien-tuc-but-pha/269712.html | https://image.bnews.vn/MediaUpload/Org/2022/11/24/wcm-da-chuyen-doi-60-cua-hang-winmart-thanh-cua-hang-win-20221124093806.jpg |
| Giao hàng Hà Nội (tab Thương mại điện tử) | `assets/giao-hang-ha-noi.jpg` | Người Đưa Tin | https://www.nguoiduatin.vn/ha-noi-shipper-tat-bat-sau-khi-quan-an-chi-duoc-ban-mang-ve-204515614.htm | https://nguoiduatin.mediacdn.vn/media/pham-trong-tung/2021/05/26/shipper-loc.jpg |

## Ghi chú kiểm tra tương phản (24/12/2026)

Bản trước từng ghi nhận quét tương phản ngày 24/12/2026. Bản sửa local 25/12/2026 ép giao diện sáng dễ đọc kể cả khi hệ điều hành ở chế độ tối và được kiểm tra lại bằng trình duyệt local trước khi đóng gói; không dùng ghi nhận cũ để khẳng định mọi tab hiện tại đều đạt WCAG.
## Phân cụm địa bàn, tra cứu tên cũ - tên mới, catchment, chất lượng POI

- Trạng thái và nguồn dữ liệu hành chính: Nghị quyết 1656/NQ-UBTVQH15, ranh giới OSM/Geofabrik đối chiếu iHanoi, pipeline 24/12/2026, trụ sở UBND địa chỉ 126/126 và tọa độ 74/126.
- Tra cứu tên quận/huyện/phường/xã/thị trấn cũ sang đơn vị mới sau sáp nhập 2026, ghi rõ là gợi ý tra cứu và đối chiếu văn bản chính thức khi cần.
- Phân cụm 126 xã/phường thành 4 cụm theo mật độ dân số, kèm POI ghi nhận; POI và điểm kinh doanh trên 10.000 dân là proxy hoạt động kinh tế, không phải thu nhập thật.
- Vùng phục vụ catchment 500 m - 1 km - 3 km: dân số và POI ước lượng hình học theo mật độ trung bình, thời gian di chuyển thẳng ước lượng, không thay định tuyến WeMap.
- Chất lượng POI: 12 nhóm danh mục, địa chỉ 7.590/21.411, thương hiệu chưa tách, trạng thái hoạt động chưa xác minh, ngày pipeline không phải ngày xác minh từng điểm.
- Bản đồ nền, tìm kiếm và định tuyến vẫn bắt buộc dùng WeMap SDK, không nền dự phòng.


## Sơ đồ mục sau gộp

Điều hướng: Địa bàn - Thị trường - Lựa chọn - Vận hành - Hệ thống. Kinh tế đơn hàng gộp về Mô hình hoạt động. Giá đối thủ gộp về Đối thủ & Giá. Khách hàng phân vai sơ cấp - thứ cấp. Bằng chứng mặt bằng tách chỉ số thứ cấp và quản trị dữ liệu. Bản đồ nền WeMap.


## Bản core27 26/12/2026

Bản này sửa từ mã GitHub `letrieu728/tmdt`; core27 làm rõ UBND/Overture là lớp bổ sung ngoài 6 lớp chính, một hệ điều hướng chính, bảng cuộn không cắt cột, ngày nguồn thống nhất theo ngôn ngữ và dịch EN/ZH/KO/JA cho màn hình/toast/popup/ngành. Phạm vi là tổng quan thương mại điện tử/chọn địa điểm Hà Nội cho mọi ngành. Khảo sát khách hàng, audit điểm bán, phỏng vấn đối tác, đếm lưu lượng và pilot vẫn là biểu mẫu/trạng thái 0 cho tới khi nhóm thu thập thật; giao diện không biến dữ liệu trống thành kết quả.


## Deploy Netlify voi proxy WeMap

1. Deploy thu muc nay len Netlify (gom `netlify.toml` va `netlify/functions/wemap-proxy.mjs`).
2. Trong Netlify: Site configuration > Environment variables, tao bien `WEMAP_TOKEN` va dan token WeMap vao do. Khong ghi token vao code, Git hay file zip.
3. Redeploy. Khi mo web tren ten mien Netlify, ban do san sang sau khi redeploy.
4. Chay local bang `MO-WEB-LOCAL.bat` thi khong co ham proxy phia may chu, nen ban do WeMap chi tai day du tren ban deploy co bien moi truong `WEMAP_TOKEN`; web khong co o nhap token va khong chua token trong code/zip.


## Deploy Vercel voi proxy WeMap

1. Import/deploy thu muc nay len Vercel (ham proxy o `api/wemap-proxy.mjs`).
2. Trong Vercel: Project > Settings > Environment Variables, tao bien `WEMAP_TOKEN` cho Production va Preview, dan token WeMap vao do.
3. Redeploy. Mo web tren ten mien Vercel sau khi redeploy.

Core35: identity và tổng lấy từ ward-canonical.json; MapController giữ một trạng thái style/tile.
