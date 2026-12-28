# Hanoi Market Research — Nghiên cứu thị trường Hà Nội trên bản đồ

Web nghiên cứu thị trường Hà Nội theo 126 xã/phường: bản đồ WeMap với 6 lớp dữ liệu (ranh giới thành phố, xã/phường, đường/ngõ, POI, dân số, công ty/tổ chức) kèm lớp UBND và tên địa điểm, chấm điểm địa bàn theo ngành, so sánh A/B/C, quy mô thị trường TAM/SAM/SOM, mô hình kinh doanh và hòa vốn, nghiên cứu sơ cấp lưu trên trình duyệt (IndexedDB) và chatbot "Hỏi dữ liệu" trả lời từ dữ liệu trong web.

Các tab: **Bản đồ · Chấm điểm · So sánh A/B/C · Quy mô · Mô hình · Nghiên cứu sơ cấp · Hướng dẫn**. Có chuyển giao diện tối/sáng. Case mẫu Dark store và Nhà thuốc O2O mở bằng nút case mẫu hoặc phím tắt `Ctrl+Shift+K`.

## Chạy local

Yêu cầu: Node.js 18 trở lên. Không cần `npm install` (web không có dependency).

```bash
npm start
```

Rồi mở http://localhost:8000

Nếu cổng 8000 đang bận, đổi cổng:

```powershell
# Windows PowerShell
$env:PORT=8001; npm start
```

```bash
# macOS / Linux
PORT=8001 npm start
```

rồi mở http://localhost:8001

### Token WeMap (tùy chọn)

Bản đồ dùng WeMap qua proxy phía server (`api/wemap-proxy.mjs`), token không nằm trong trang web. Khi chạy local, nếu muốn dùng token WeMap của riêng bạn, tạo file `.env.local` ở thư mục gốc (copy từ `.env.example`) và điền:

```
WEMAP_TOKEN=<token WeMap của bạn>
```

File `.env.local` đã nằm trong `.gitignore`, không commit lên GitHub. Không có token riêng, web vẫn chạy và proxy chuyển tiếp phía server sang bản production.

## Cấu trúc thư mục

```
index.html                  Trang chính (7 tab)
app.js / app.css            Logic và giao diện
api/wemap-proxy.mjs         Proxy WeMap phía server (giấu token)
assets/vendor/              WeMap GL JS SDK đóng gói sẵn
assets/*.jpg                Ảnh minh họa
data/                       Dữ liệu 126 xã/phường, POI, công ty, đường/ngõ, ranh giới
tools/dev-server.mjs        Server chạy local (npm start)
```

## Deploy

Deploy tĩnh, thư mục gốc là thư mục chứa `index.html`, giữ nguyên `api/wemap-proxy.mjs` để proxy WeMap hoạt động, không cần build command. Trên server deploy, đặt biến môi trường `WEMAP_TOKEN` nếu dùng token riêng.
