# Hướng dẫn triển khai Production (MongoDB Atlas + Render + Vercel/Netlify)

Tài liệu này hướng dẫn triển khai **Nhom12_RIPT1306-20261-01_LTW_CuoiKy** lên môi trường production miễn phí:
- **Database**: MongoDB Atlas (`M0` Replica Set — hỗ trợ sẵn Transaction đánh giá & duyệt công thức).
- **Backend (`server/`)**: Render (hoặc Railway).
- **Frontend (`client/`)**: Vercel (hoặc Netlify), proxy `/api/*` và `/uploads/*` qua `vercel.json` / `netlify.toml` để giữ **cùng origin** cho cookie phiên `HttpOnly` và `X-CSRF-Token`.

---

## Bước 1 — Cấu hình MongoDB Atlas

1. Tạo Cluster `M0` trên MongoDB Atlas và Database User (ví dụ quyền `readWriteAnyDatabase` hoặc `readWrite` trên database `bep-nha`).
2. Vào **Security → Network Access → + ADD IP ADDRESS → ALLOW ACCESS FROM ANYWHERE (`0.0.0.0/0`)** → **Confirm** (bắt buộc để Render/Railway có thể kết nối bằng IP động).
3. Lấy Connection String dạng `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/bep-nha?retryWrites=true&w=majority`.
4. Seed dữ liệu ban đầu từ máy local (trỏ `MONGODB_URI` trong `.env` tới Atlas):
   ```powershell
   npm run seed
   ```
   *(Lưu ý: giữ nguyên `NODE_ENV` không phải `production` khi chạy seed local lên Atlas, hoặc thêm `ALLOW_SEED=true` cho `seed:catalog`.)*

---

## Bước 2 — Triển khai Backend (`server/`) lên Render

Có sẵn file Blueprint [render.yaml](../render.yaml) ở thư mục gốc.

1. Đăng nhập **Render** → **New + → Web Service** (hoặc **Blueprint** chọn repo `Nhom12_RIPT1306-20261-01_LTW_CuoiKy`).
2. Cấu hình dịch vụ:
   - **Root Directory**: `server`
   - **Runtime**: `Node` (`>= 22.12`)
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Thêm **Environment Variables**:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = `<Connection String MongoDB Atlas ở Bước 1>`
   - `JWT_SECRET` = `<Chuỗi ngẫu nhiên dài ít nhất 32 ký tự>`
   - `CLIENT_URL` = `https://<ten-app-cua-ban>.vercel.app` *(sẽ cập nhật chính xác sau Bước 3; hỗ trợ nhiều domain cách nhau bởi dấu phẩy)*
4. Sau khi deploy xong, ghi lại URL backend của Render (ví dụ `https://nhom12-ltw-cuoiky-api.onrender.com`) và kiểm tra `GET https://<render-url>/api/health` trả về `{"status":"ok","stage":"ready"}`.

*(Lưu ý: gói Free của Render dùng ổ đĩa tạm thời nên ảnh tải mới lên `/uploads` có thể mất khi service sleep/redeploy; toàn bộ ảnh công thức mẫu nằm sẵn trong `client/public/images/` sẽ được phục vụ ổn định qua CDN Vercel.)*

---

## Bước 3 — Triển khai Frontend (`client/`) lên Vercel (hoặc Netlify)

1. Mở [client/vercel.json](../client/vercel.json) (hoặc [client/netlify.toml](../client/netlify.toml)), thay `https://nhom12-ltw-cuoiky-api.onrender.com` bằng **đúng URL Render ở Bước 2**, rồi commit & push lên GitHub.
2. Đăng nhập **Vercel** → **Add New… → Project** → chọn repo `Nhom12_RIPT1306-20261-01_LTW_CuoiKy`.
3. Cấu hình dự án:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Bấm **Deploy** và lấy URL Frontend (ví dụ `https://nhom12-ltw-cuoiky.vercel.app`).
5. Quay lại **Render → Environment Variables**, cập nhật `CLIENT_URL` = đúng URL Vercel vừa tạo (không có dấu `/` ở cuối) rồi **Save & Redeploy**.

---

## Bước 4 — Kiểm tra nghiệm thu sau triển khai

1. Mở URL Vercel → xác nhận danh mục và danh sách món ăn tải thành công.
2. Đăng nhập với tài khoản Thành viên (`demo@example.test`) → thử **Lưu yêu thích**, **Thực đơn tuần**, **Đánh giá 1–5 sao**.
3. Đăng nhập với tài khoản Quản trị viên (`admin@example.test`) → mở `/quan-tri/cong-thuc`, kiểm tra duyệt bài và quản lý loại món.
