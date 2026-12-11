# ULIS LINGUAMATE-AI

Landing page tiếng Việt của The Synapse · Nhóm 110. Giao diện dùng HTML, CSS và JavaScript. Form đăng ký gửi dữ liệu tới Worker và lưu trong bảng `registrations` của Cloudflare D1. Nhóm liên hệ người đăng ký theo email đã cung cấp.

## Chạy trên máy

Cần Node.js 22.13 trở lên và trình duyệt. Chạy `npm run dev` từ thư mục dự án rồi mở `http://127.0.0.1:4173`. Biểu mẫu chạy với SQLite trên máy tại `.dev/registrations.sqlite`. Khởi động lại lệnh sau khi sửa nội dung hoặc giao diện.

## Chỉnh sửa nội dung

- `public/index.html` chứa nội dung, thông tin liên hệ và khu vực phản hồi sau trải nghiệm.
- `public/styles.css` và `public/app.js` chứa giao diện và tương tác. Trang `public/section.html` là bản mô phỏng các tính năng Tandem, rubric mẫu, Time-Bank và học liệu.
- `public/media/` chứa ảnh minh họa và video giới thiệu.
- `server/register.mjs` xử lý đăng ký và `drizzle/` chứa cấu trúc dữ liệu.
- Chạy `npm run build` để tạo Worker tại `dist/server/index.js`.

Ảnh bìa là ảnh minh họa được tạo bằng AI. Nhóm 110 có thể bổ sung phản hồi đã xác minh ở phần “Phản hồi sau trải nghiệm” sau đợt thí điểm.
