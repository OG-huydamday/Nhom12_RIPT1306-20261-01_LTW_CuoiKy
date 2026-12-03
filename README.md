# Hôm nay ăn gì — Sổ tay công thức nấu ăn

Website chia sẻ công thức nấu ăn gia đình, tìm món theo nguyên liệu có sẵn trong tủ lạnh, đánh giá món, lập thực đơn tuần và tổng hợp danh sách đi chợ.

## Tính năng đã triển khai

- **Trang chủ & Khám phá**:
  - Tìm kiếm công thức theo tên món, nguyên liệu sẵn có (*Tủ lạnh còn gì?*), danh mục, độ khó, thời gian nấu và lọc theo mùa.
  - Xem chi tiết công thức với tính năng nhân khẩu phần động (`1–50` người) và đánh dấu tiến độ từng bước nấu.
  - Khối **Lập thực đơn cả tuần** ở trang chủ hiển thị thực đơn đã xếp của tài khoản (hoặc gợi ý 7 ngày cho khách).
- **Sổ tay cá nhân & Cộng đồng**:
  - Đăng ký, đăng nhập bằng cookie phiên (`HttpOnly`) kèm bảo vệ `CSRF` (`X-CSRF-Token`) cho các thao tác ghi.
  - Lưu bộ sưu tập **Món yêu thích** và trang **Công thức của tôi** (phân theo Nháp / Chờ duyệt / Bị từ chối / Đã duyệt).
  - Tạo, sửa bản nháp, tải ảnh minh họa (`/api/uploads`) và gửi duyệt công thức; **cập nhật công thức sau khi đã duyệt** yêu cầu quản trị viên phê duyệt lại (khi duyệt cập nhật sẽ giữ nguyên món trong sổ tay Yêu thích/Thực đơn đã lưu của mọi người, đồng thời đặt lại sao và đánh giá cũ về 0).
- **Thực đơn tuần & Đi chợ**:
  - Lập thực đơn `7 ngày × 3 bữa` (Sáng, Trưa, Tối) dùng Redux Toolkit, tự cộng gộp nguyên liệu trùng tên & đơn vị ra danh sách đi chợ.
- **Đánh giá & Quản trị (`/quan-tri/*`)**:
  - Gửi đánh giá `1–5` sao kèm bình luận (cập nhật điểm trung bình trong MongoDB transaction).
  - Bảng quản trị kiểm duyệt công thức (so sánh bản cập nhật vs bản đang công khai, duyệt/từ chối kèm lý do, ẩn/hiện), quản lý danh mục loại món và kiểm duyệt bình luận.

## Cài đặt & chạy local

Yêu cầu Node.js `>= 22.12` và MongoDB (replica set nếu chạy transaction đánh giá / duyệt cập nhật). Chạy từ thư mục gốc trên PowerShell:

```powershell
npm ci
if (!(Test-Path -LiteralPath .env)) {
  $secret = node -p "require('node:crypto').randomBytes(32).toString('hex')"
  (Get-Content -Raw .env.example).Replace('replace-with-a-long-random-string', $secret) | Set-Content .env
}
docker compose up -d --wait mongo
npm run seed:accounts
npm run seed:catalog -w @bep-nha/api
npm run dev
```

- **Web**: <http://localhost:5173> (khớp `CLIENT_URL` trong `.env`).
- **API qua proxy Vite**: <http://127.0.0.1:5173/api/health> → `{"status":"ok","stage":"ready"}`.
- **Tài khoản mẫu**: `npm run seed:accounts` tạo `demo@example.test` (thành viên) và `admin@example.test` (quản trị viên). Có thể đặt trước `DEMO_MEMBER_PASSWORD` và `DEMO_ADMIN_PASSWORD` trong `.env`; chạy lại seed giữ nguyên mật khẩu và dữ liệu hiện có.
- **Dữ liệu mẫu**: `seed:catalog` khởi tạo **6 danh mục** và **22 công thức** ở nhiều trạng thái (`published`, `pending`, `rejected`, `draft`, `hidden`, `deleted`) phục vụ trải nghiệm và kiểm thử.

## Kiểm thử, Lint & Format

- **Chuẩn hóa định dạng (Prettier + EditorConfig)**:

  ```powershell
  npm run format        # Tự động format src và test (API + Web)
  npm run format:check  # Kiểm tra định dạng
  ```

- **Kiểm tra tổng thể trước khi commit / mở PR**:

  ```powershell
  npm run check   # Prettier check + ESLint (API & Web) + Vite production build
  npm test        # Test API (node --test) + Test giao diện Web (Vitest + Testing Library)
  ```

- Để chạy cả các ca kiểm thử HTTP tích hợp MongoDB thật trong `apps/api/test`:

  ```powershell
  $env:TEST_DEMO_LOGIN = '1'
  $env:TEST_DEMO_CATALOG = '1'
  npm test
  Remove-Item Env:TEST_DEMO_LOGIN, Env:TEST_DEMO_CATALOG
  ```

## Cấu trúc thư mục

```text
apps/
├── api/   Express 5 · MongoDB/Mongoose · node --test (unit + integration)
└── web/   React 19 · Vite · Redux Toolkit · Vitest + Testing Library (jsdom)
docs/      Tài liệu thiết kế, fixture mẫu và kế hoạch dự án
```
