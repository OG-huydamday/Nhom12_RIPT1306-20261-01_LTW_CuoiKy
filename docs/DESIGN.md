# Thiết kế giao diện — Hôm nay ăn gì

## Hệ thiết kế hiện hành (`apps/web/src/theme.css`)

Giao diện lấy ảnh món ăn làm điểm nhấn trên nền kem ấm (`#FFF8EE`) và chữ nâu sẫm (`#2B1A12`). Thương hiệu hiển thị chính thức là **Hôm nay ăn gì** (tên workspace nội bộ ban đầu là `bep-nha`), dùng token màu thô và alias ngữ nghĩa (`--color-*`) trong [apps/web/src/theme.css](../apps/web/src/theme.css).

| Hạng mục | Quy chuẩn đang áp dụng | Token CSS |
| --- | --- | --- |
| Nền / bề mặt | `#FFF8EE` / `#FFFFFF` (nhấn nhẹ `#F6ECE0`) | `--color-page`, `--color-surface`, `--color-surface-soft` |
| Chữ chính / phụ | `#2B1A12` / `#6B5449` | `--color-text`, `--color-text-muted` |
| Nút chính (CTA) | Vàng xoài `#FFB703` (hover `#ECA600`), chữ nâu `--ink` `#2B1A12` | `--color-primary`, `--color-primary-hover`, `--color-primary-text` |
| Màu thương hiệu & Nhấn / Lỗi | Đỏ cà chua `#C8361D` (đậm `#A52813`) đi kèm biểu tượng & chữ | `--brand`, `--color-danger`, `--color-danger-dark` |
| Màu trạng thái phụ | Xanh lá `#1F7A4D` (thành công / tủ lạnh), Xanh cổ vịt `#0F6E7A` (thông tin), Tím mọng `#8E2C6B` | `--color-success`, `--color-info`, `--berry` |
| Viền & ô nhập | Viền khung `#DFD3C6`, viền ô nhập `#8A7266` | `--color-border`, `--color-input-border` |
| Bo góc thành phần | Thẻ, nút, ô nhập: `6px`; huy hiệu / nhãn: `999px` | `--radius-card`, `--radius-btn`, `--radius-input`, `--radius-pill` |
| Font chữ | Tiêu đề: `Baloo 2`; Nội dung: `Be Vietnam Pro` (fallback `system-ui`, `sans-serif`) | `--heading-font`, `--body-font` |
| Bố cục & Khoảng cách | Khung chính `max-width: 1120px`, nút & mục chạm cao tối thiểu `44px`, ảnh món tỉ lệ `4:3` | `.wrap`, `--shadow-card` |

## Bản đồ màn hình

| Đường dẫn | Thành phần chính | Phụ trách / Trạng thái |
| --- | --- | --- |
| `/` | Hero tìm tên món & cụm đĩa gợi ý, 6 ô danh mục, khối chọn nguyên liệu *Tủ lạnh còn gì?*, lưới công thức nổi bật 3×3 (lọc mùa/danh mục/yêu thích nhanh) và khối **Lập thực đơn cả tuần** 7 ngày | Đã triển khai |
| `/kham-pha` | Tìm theo tên, nguyên liệu (debounce), loại món, thời gian tối đa, độ khó, phân trang và bộ lọc tủ lạnh | Đã triển khai |
| `/cong-thuc/:id` | Ảnh bìa, tác giả, thời gian, độ khó, nhân khẩu phần `1–50`, đánh dấu bước nấu, lưu yêu thích, nút *Cập nhật công thức* (cho tác giả) và đánh giá `1–5` sao | Đã triển khai |
| `/cong-thuc/moi` và `/cong-thuc/:id/sua` | Form ảnh, tên, mô tả, loại món, nguyên liệu & bước động, lưu nháp hoặc gửi duyệt; cập nhật món đã duyệt phải qua quản trị duyệt & reset đánh giá về 0 | Đã triển khai |
| `/cong-thuc-cua-toi` | Hồ sơ cá nhân, thẻ lọc theo trạng thái (`Nháp`, `Chờ duyệt`, `Bị từ chối`, `Đã duyệt`), thao tác sửa/cập nhật/gửi duyệt/xóa | Đã triển khai |
| `/dang-nhap`, `/dang-ky` | Form tài khoản cookie phiên + CSRF, quay lại trang trước sau xác thực | Đã triển khai |
| `/yeu-thich` | Bộ sưu tập món đã lưu của tài khoản (giữ nguyên qua các lần cập nhật món), bỏ lưu, mở chi tiết | Đã triển khai |
| `/thuc-don` | Lập thực đơn `7 ngày × 3 bữa` (Sáng, Trưa, Tối), bộ chọn món phân trang `<` `>`, chỉnh khẩu phần, tổng hợp danh sách đi chợ | Đã triển khai |
| `/quan-tri/*` | Hàng đợi duyệt bài (badge yêu cầu cập nhật & mục thay đổi), duyệt/từ chối kèm lý do, ẩn/hiện món, quản lý loại món, kiểm duyệt bình luận | Đã triển khai |

## Quy ước khung trang chủ & màn hình chính

```text
┌──────────────────────────────────────────────────────────────────────┐
│ [Logo] Hôm nay ăn gì   Trang chủ  Khám phá  Thực đơn  ... [Đăng nhập]│
├──────────────────────────────────────────────────────────────────────┤
│ Hôm nay, nấu món gì?            │  [Đĩa món lớn]  [Đĩa phụ 1]        │
│ [Tìm theo tên món] [Tìm món →]  │                 [Đĩa phụ 2]        │
├──────────────────────────────────────────────────────────────────────┤
│ Khám phá theo danh mục (6 thẻ pastel + ảnh tròn món đặc trưng)       │
├──────────────────────────────────────────────────────────────────────┤
│ Tủ lạnh còn gì? [+ Thịt gà] [+ Trứng gà] [+ Cà chua] ... [Tìm ngay]  │
├──────────────────────────────────────────────────────────────────────┤
│ Công thức gợi ý hôm nay (3×3 thẻ, lọc mùa, tim yêu thích nhanh)      │
├──────────────────────────────────────────────────────────────────────┤
│ Lập thực đơn cả tuần (chọn T2–CN, xem 3 bữa & tóm tắt đi chợ)        │
└──────────────────────────────────────────────────────────────────────┘
```

- Trang `Khám phá` giữ bộ lọc qua URL query (`?q=`, `?ingredients=`, `?category=`), dùng `useDebounce` (~350ms) và `AbortController`; khi không có kết quả vẫn giữ bộ lọc và cung cấp nút xóa lọc.
- `Thực đơn tuần` tính danh sách đi chợ nhất quán từ khẩu phần từng ô bữa; khi tác giả cập nhật công thức đã công khai và được quản trị viên duyệt, công thức vẫn giữ nguyên ID trong `Yêu thích` và `Thực đơn tuần`, trong khi sao và bình luận được đặt lại về 0.

## Điều kiện giao diện & kiểm thử responsive

- Kiểm thử ở `360 px` (mobile 1 cột, hamburger menu `.bar nav.open`, thanh trạng thái 2×2), `768 px` (tablet 1–2 cột, `.hero` 1 cột) và `1280 px` (desktop 3 cột).
- Mọi nút và control tương tác đạt tối thiểu `44×44 px`, tương phản chữ/nền `>= 4.5:1`, văn bản dài dùng `overflow-wrap: anywhere`, hỗ trợ `@media (prefers-reduced-motion: reduce)`.
- Kiểm thử tự động giao diện chạy qua `npm test` (`Vitest` + `@testing-library/react` trong `apps/web/test/`).
