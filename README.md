# Nhom12_RIPT1306-20261-01_LTW_CuoiKy — Hôm nay ăn gì (Sổ tay công thức nấu ăn)

Website chia sẻ công thức nấu ăn gia đình (**Nhóm 12 — Lập trình Web Cuối kỳ**), hỗ trợ tìm món theo nguyên liệu có sẵn trong tủ lạnh, đánh giá món, lập thực đơn tuần và tổng hợp danh sách đi chợ.

## Cấu trúc thư mục

```text
Nhom12_RIPT1306-20261-01_LTW_CuoiKy/
├── client/    React 19 · Vite · Redux Toolkit · Vitest + Testing Library (jsdom)
├── server/    Express 5 · MongoDB/Mongoose · node --test (unit + integration)
├── docs/      Tài liệu thiết kế, fixture mẫu và kế hoạch dự án
├── docker-compose.yml
├── .env.example
└── package.json
```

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

## Yêu cầu môi trường & Cài đặt

- **Node.js** `>= 22.12` và **npm**
- **MongoDB** (khuyên dùng Docker `docker-compose.yml` chạy MongoDB replica set `rs0` để hỗ trợ transaction đánh giá và duyệt cập nhật; hoặc MongoDB Atlas).

Chạy các lệnh sau từ thư mục gốc (PowerShell trên Windows):

```powershell
# 1. Cài đặt dependencies cho cả client và server (npm workspaces)
npm ci

# 2. Tạo file biến môi trường .env từ .env.example và sinh JWT_SECRET ngẫu nhiên
if (!(Test-Path -LiteralPath .env)) {
  $secret = node -p "require('node:crypto').randomBytes(32).toString('hex')"
  (Get-Content -Raw .env.example).Replace('replace-with-a-long-random-string', $secret) | Set-Content .env
}

# 3. Khởi động MongoDB replica set (hoặc cấu hình MONGODB_URI trong .env)
docker compose up -d --wait mongo
```

## Cách chạy script Seed dữ liệu mẫu

Cần chạy seed sau khi MongoDB đã sẵn sàng (chạy lại nhiều lần vẫn an toàn, không ghi đè tài khoản/dữ liệu đã tồn tại):

```powershell
# Chạy gộp cả seed tài khoản + danh mục & công thức mẫu từ thư mục gốc:
npm run seed
```

Hoặc chạy từng bước riêng lẻ:

```powershell
# Bước 1: Tạo tài khoản demo (member & admin)
npm run seed:accounts

# Bước 2: Khởi tạo 6 danh mục và 22 công thức mẫu ở nhiều trạng thái
npm run seed:catalog
```

> Nếu đứng trong thư mục `server/`, có thể chạy `npm run seed`, `npm run seed:accounts`, `npm run seed:catalog` tương tự.
> Lưu ý: Các script seed chặn chạy ở `NODE_ENV=production` (riêng `seed:catalog` cho phép ép chạy khi đặt `ALLOW_SEED=true`).

## Tài khoản demo cho từng vai trò

Khi cấu hình `.env` từ `.env.example` và chạy `npm run seed:accounts`, hệ thống tạo sẵn 2 tài khoản sau (nếu bỏ trống `DEMO_MEMBER_PASSWORD` / `DEMO_ADMIN_PASSWORD` trong `.env`, script sẽ tự sinh mật khẩu ngẫu nhiên và in ra màn hình console):

| Vai trò | Email đăng nhập | Mật khẩu mặc định (`.env.example`) | Phạm vi chức năng chính |
| --- | --- | --- | --- |
| **Khách (Guest)** | *(Không cần đăng nhập)* | — | Tìm kiếm, lọc công thức công khai, xem chi tiết & nhân khẩu phần, xem gợi ý thực đơn 7 ngày. |
| **Thành viên (Member)** | `demo@example.test` | `DemoMember@123` | Toàn bộ quyền Khách + lưu Yêu thích, lập thực đơn tuần & danh sách đi chợ, đăng/sửa/gửi duyệt công thức, đánh giá sao & bình luận. |
| **Quản trị viên (Admin)** | `admin@example.test` | `DemoAdmin@123` | Toàn bộ quyền Thành viên + truy cập `/quan-tri/*` duyệt/từ chối/ẩn/hiện công thức, quản lý danh mục, kiểm duyệt bình luận. |

## Chạy ứng dụng (Development)

```powershell
# Chạy đồng thời server (API) và client (Vite) từ thư mục gốc
npm run dev
```

Hoặc chạy riêng từng phần trong 2 terminal:

```powershell
# Terminal 1 — Backend (Express API, cổng mặc định 5000)
npm run dev -w server

# Terminal 2 — Frontend (Vite dev server, cổng 5173)
npm run dev -w client
```

- **Giao diện Web**: <http://localhost:5173> (khớp `CLIENT_URL` trong `.env`)
- **Kiểm tra API qua proxy Vite**: <http://127.0.0.1:5173/api/health> → `{"status":"ok","stage":"ready"}`

## Kiểm thử, Lint & Format

- **Chuẩn hóa định dạng (Prettier + EditorConfig)**:

  ```powershell
  npm run format        # Tự động format src và test (client + server)
  npm run format:check  # Kiểm tra định dạng
  ```

- **Kiểm tra tổng thể trước khi commit / mở PR**:

  ```powershell
  npm run check   # Prettier check + ESLint (server & client) + Vite production build
  npm test        # Test API (node --test) + Test giao diện Web (Vitest + Testing Library)
  ```

- **Chạy đầy đủ cả các ca kiểm thử HTTP tích hợp MongoDB thật trong `server/test`**:

  ```powershell
  $env:TEST_DEMO_LOGIN = '1'
  $env:TEST_DEMO_CATALOG = '1'
  npm test
  Remove-Item Env:TEST_DEMO_LOGIN, Env:TEST_DEMO_CATALOG
  ```

## Triển khai Production (Vercel / Render / MongoDB Atlas)

Dự án đã chuẩn bị sẵn cấu hình triển khai cho **MongoDB Atlas + Render (`server/`) + Vercel/Netlify (`client/`)**:

- [render.yaml](render.yaml): Blueprint triển khai `server/` trên Render (`healthCheckPath: /api/health`, tự lắng nghe `0.0.0.0` khi `NODE_ENV=production`, hỗ trợ nhiều origin qua `CLIENT_URL` phân tách dấu phẩy).
- [client/vercel.json](client/vercel.json) & [client/netlify.toml](client/netlify.toml): Proxy `/api/*` và `/uploads/*` về Render giúp giữ nguyên cơ chế **cùng origin** cho cookie `HttpOnly` và `X-CSRF-Token`.
- Xem hướng dẫn từng bước tại [docs/DEPLOY.md](docs/DEPLOY.md).

### Link triển khai (điền sau khi kích hoạt dịch vụ trên tài khoản nhóm)

| Thành phần | Nền tảng | Link |
| --- | --- | --- |
| **Frontend (`client`)** | Vercel / Netlify | *(Chưa gắn link — điền URL sau khi deploy theo `docs/DEPLOY.md`)* |
| **Backend (`server`)** | Render / Railway | *(Chưa gắn link — điền URL sau khi deploy theo `docs/DEPLOY.md`)* |
| **Database** | MongoDB Atlas | Cluster `bep-nha` (`mongodb+srv://...`, đã mở `0.0.0.0/0` & seed dữ liệu) |
