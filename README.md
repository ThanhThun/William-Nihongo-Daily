# Nihongo Daily MVC v2 — Lộ Trình Học Tiếng Nhật 30 Ngày

Ứng dụng học tiếng Nhật chạy trực tiếp trên trình duyệt (không cần cài đặt server), tách rõ kiến trúc MVC gồm 2 phân hệ độc lập điều hướng bằng URL.

## Cấu trúc thư mục

```text
nihongo-daily-mvc-v2/
├── index.html          # Khung ứng dụng chính, nạp CSS và 4 tầng MVC
├── css/
│   └── style.css       # Giao diện Washi & Indigo (#/app), Dark Studio (#/admin) & Custom Dropdown
├── js/
│   ├── model.js        # Dữ liệu 30 ngày từ Google Sheet, ẩn/hiện giáo trình & bài học, Import Excel/Sheet
│   ├── view.js         # Component Custom Dropdown (nd-dropdown), AppView & AdminView
│   ├── controller.js   # Router URL-only, xử lý sự kiện, TTS ja-JP & BroadcastChannel sync
│   └── app.js          # Khởi chạy ứng dụng
└── README.md
```

## Cách sử dụng

1. Giải nén tệp `nihongo-daily-mvc-v2.zip`.
2. Nhấn đúp mở tệp `index.html` bằng trình duyệt (Chrome, Edge, Safari, Firefox).
3. Phân biệt 2 trang bằng đường dẫn trên thanh địa chỉ (đã ẩn hoàn toàn nút chuyển qua lại trên giao diện):
   - **Trang Học Viên:** `.../index.html#/app` (mở mặc định)
   - **Trang Quản Trị Admin:** `.../index.html#/admin` (tự gõ đổi `#/app` thành `#/admin` trên thanh URL)

## Điểm mới ở phiên bản v2

1. **Chế độ Ẩn Giáo Trình & Ẩn Bài Học Chưa Hoàn Thành trong Admin (`#/admin`):**
   - Công tắc bật/tắt **Công khai / Đang ẩn** cho từng phiên bản giáo trình (`30 ngày ver1`, `30 ngày ver2`...).
   - Công tắc bật/tắt cho **từng ngày học** bên trong giáo trình, kèm nút thao tác nhanh **Ẩn bài chưa hoàn thành** và **Hiện tất cả**.
   - Tự động đồng bộ thời gian thực sang tab `#/app` qua `BroadcastChannel` + `localStorage`.
2. **Custom Dropdown (`nd-dropdown`) hoàn toàn mới:**
   - Thay thế toàn bộ `<select>` mặc định ở cả `#/app` (Washi & Indigo) và `#/admin` (Dark Studio).
   - Hỗ trợ thanh tìm kiếm nhanh trong danh sách dài, hiển thị phụ đề số thẻ/tuần, nhãn trạng thái, dấu tick mục đang chọn và đóng bằng phím `Esc` hoặc bấm ra ngoài.
3. **Trọn bộ dữ liệu 30 ngày từ Google Sheet:**
   - Đã nạp đủ 30 ngày lộ trình học Hiragana & Katakana cùng bộ thẻ chi tiết và hội thoại thực tế chuẩn văn hóa Nhật cho Ngày 1, Ngày 2, Ngày 3.
