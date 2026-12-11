# PROJECT_CONTEXT — ULIS LINGUAMATE-AI

## 1. Mục đích dự án

**ULIS LINGUAMATE-AI** là landing page tiếng Việt của The Synapse · Nhóm 110 dành cho sinh viên ULIS. Trang giới thiệu một mô hình hỗ trợ học ngoại ngữ gồm:

- Ghép đôi Tandem theo ngôn ngữ và lịch rảnh.
- Trợ lý AI hỗ trợ luyện Nói – Viết theo rubric học phần.
- Time-Bank/E-Badge (mô tả ý tưởng).
- Thư viện học liệu.
- Form đăng ký quan tâm cho đợt thí điểm.

Giao diện chủ yếu là HTML, CSS và JavaScript thuần; không dùng framework frontend.

---

## 2. Công nghệ và cách chạy

- **Runtime:** Node.js `>= 22.13.0` (cần vì `node:sqlite` được dùng ở môi trường local).
- **Frontend:** HTML5, CSS3, vanilla JavaScript.
- **Backend/deploy:** Cloudflare Worker-compatible module tạo thủ công khi build.
- **Database production:** Cloudflare D1 qua binding `DB`.
- **Database local:** SQLite tại `.dev/registrations.sqlite`.

### Scripts

```bash
npm run dev
npm run build
```

- `npm run dev`: build trước, khởi động server local tại `http://127.0.0.1:4173` mặc định.
- `npm run build`: tạo Worker bundle tại `dist/server/index.js`, copy config hosting và migration vào `dist/`.

Không có test runner hoặc linter được cấu hình trong `package.json`.

---

## 3. Cấu trúc thư mục chính

```text
.
├─ public/                       # Static frontend assets
│  ├─ index.html                 # Trang chủ
│  ├─ styles.css                 # CSS chính cho trang chủ và một phần CSS học liệu
│  ├─ app.js                     # Tương tác trang chủ + logic form UI
│  ├─ section.html               # Bản mô phỏng các tính năng Tandem, rubric, Time-Bank và học liệu
│  ├─ fonts.css                  # Khai báo @font-face cục bộ
│  ├─ fonts/                     # Font Be Vietnam Pro và Lora (.woff2)
│  ├─ media/                     # Ảnh .webp và video demo .mp4
│  └─ logo.svg
├─ server/
│  ├─ worker.mjs                 # Router Worker + static assets + HTTP Range cho video
│  └─ register.mjs               # Validate và lưu POST /api/registrations
├─ scripts/
│  ├─ build.mjs                  # Nhúng public assets dạng base64 vào Worker bundle
│  └─ dev.mjs                    # HTTP server local + SQLite adapter
├─ drizzle/
│  └─ 0000_registrations.sql     # Schema bảng registrations
├─ .openai/hosting.json           # Hosting project ID + D1 binding DB
├─ package.json
└─ README.md
```

---

## 4. Frontend: trang và chức năng

### `public/index.html`

Trang chủ gồm các vùng chính:

1. Header/menu điều hướng responsive.
2. Giới thiệu nhóm, kèm logo dự án bên trái và nội dung bên phải.
3. Hero dự án (`#du-an`), slogan, CTA, ảnh minh họa và thẻ ví dụ ghép đôi.
4. Thanh **“6 NGÔN NGỮ TRONG KHẢO SÁT”**.
5. Các feature cards: Tandem Match, AI Rubric Assistant, Time-Bank & E-Badge, Polyglot Library.
6. Video minh họa.
7. Thống kê khảo sát và phản hồi.
8. Form đăng ký.
9. Footer liên hệ.

Trang sử dụng SVG symbols inline (`#arrow`, `#play`, `#menu`, v.v.) và hiệu ứng lá rơi qua `.falling-leaves`.

- `public/app.js`

Chức năng hiện có:

- Toggle menu mobile, cập nhật ARIA và icon menu/close.
- Điều khiển nút play overlay cho video.
- Không cho chọn trùng ngôn ngữ `offered` và `target`.
- Hiện/ẩn các trường Tandem khi hoạt động là `tandem` hoặc `both`.
- Sinh các option giờ/phút, đổi sang giờ 24h và kiểm tra giờ kết thúc phải sau giờ bắt đầu.
- Sinh ngẫu nhiên vị trí/duration/delay cho lá rơi.
- Nút “Dùng thử” của từng feature mở phần mô phỏng tương ứng từ `section.html` trong modal trên trang chủ; không chuyển sang trang khác.

### Lưu ý quan trọng về form hiện tại

`app.js` chặn submit HTML, validate client-side, reset form và hiển thị cố định “Gửi đăng ký thành công!”. Form hiện không gửi dữ liệu đến API/database.

Các trường Tandem UI (`location`, `meeting_time`, `meeting_end`) hiện **chưa được backend/schema lưu**. Không tự giả định là chúng đã được persist.

---

## 5. Backend và dữ liệu

### `server/worker.mjs`

- Route `POST /api/registrations` gọi `handleRegistration()`.
- Chỉ cho phép `GET`/`HEAD` với static assets còn lại.
- Có ETag, cache headers, `nosniff`, Referrer Policy.
- Hỗ trợ HTTP Range (`206`) cho file MP4.
- CSP cho HTML: `default-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`.

### `server/register.mjs`

- Chỉ nhận `POST` JSON cùng origin.
- Giới hạn body tối đa 4096 bytes.
- Validate tên, email, offered/target khác nhau, activity hợp lệ và consent.
- Ngôn ngữ hợp lệ: `anh`, `phap`, `trung`, `duc`, `nhat`, `han`.
- Activity hợp lệ: `tandem`, `ai`, `both`.
- Insert có `ON CONFLICT (email, activity) DO NOTHING`.

### `drizzle/0000_registrations.sql`

Bảng `registrations` gồm:

- `id`, `name`, `email`, `offered`, `target`, `activity`, `created_at`.
- Ràng buộc: `offered <> target`; `(email, activity)` là duy nhất.

---

## 6. Design system và quy tắc UI

### Font

- Sans chính: **Be Vietnam Pro** (`--sans`).
- Serif/italic nhấn mạnh: **Lora** (`--serif`).
- Font được self-host trong `public/fonts/`, khai báo qua `public/fonts.css`.

### Màu chính

Các CSS variables nằm đầu `public/styles.css`:

- `--green`: xanh lá đậm chủ đạo.
- `--deep`: xanh đậm cho section video.
- `--leaf`: xanh lá cho chữ nhấn mạnh/italic.
- `--orange`: cam đất làm accent.
- `--paper`, `--white`, `--ivory`: các màu nền sáng.
- `--muted`: màu text phụ.
- `--line`: màu viền nhẹ.

### Nền và phong cách hiện tại

- **Toàn trang chủ dùng một ảnh nền duy nhất:** `public/media/anhnenmoi.webp` qua `body::before` trong `public/styles.css`.
- Không thêm lại `nen-hero.webp` vào `.hero`; ảnh này đã được bỏ khỏi CSS để phần đầu trang không có nền riêng khác với toàn website.
- Các section chính (header, hero, features, survey, registration, footer) dùng nền trong suốt để nền chung xuyên qua.
- Section giới thiệu là khối đầu tiên sau header, với `logomoi.webp` bên trái và nội dung bên phải trên desktop. Hero dự án đứng sau phần giới thiệu, có `id="du-an"` để mục menu “Dự án” cuộn đến đúng vị trí; logo giữ nguyên tỷ lệ và không lấn nội dung.
- Toàn bộ các khối nội dung chính và footer hiện dần khi người dùng cuộn tới, bằng `IntersectionObserver`; hiệu ứng được tắt khi người dùng bật `prefers-reduced-motion`.
- Section `.demo` có lớp xanh đậm bán trong suốt để giữ độ tương phản chữ.
- Có animation lá rơi; luôn tôn trọng `prefers-reduced-motion`.
- Các card và khu vực tương tác có hover nâng nhẹ trên thiết bị có hover/pointer fine.

### Responsive

- Breakpoints chính: `1080px`, `840px`, `465px`, `350px`.
- Từ `840px` trở xuống, hero/demo/register chuyển thành 1 cột, menu chuyển mobile và thanh ngôn ngữ chuyển wrap.
- Không ép `white-space: nowrap` cho text dài trên mobile trừ khi có xử lý breakpoint rõ ràng.

### Thanh 6 ngôn ngữ

- Desktop: `.languages ul` là grid 6 cột bằng nhau; text căn giữa; dấu chấm được đặt giữa các cột bằng pseudo-element.
- Mobile/tablet nhỏ: chuyển `flex-wrap`; mỗi dấu chấm nằm trước ngôn ngữ kế tiếp.
- Giữ cấu trúc HTML hiện tại (`p` + `ul` + 6 `li`) trừ khi có yêu cầu nội dung mới.

### Hero/slogan

- Hero desktop ưu tiên cột text rộng hơn một chút để slogan không rớt chữ cuối dòng.
- `.slogan` được `white-space: nowrap` từ `841px` trở lên; mobile được phép wrap.
- Không giảm font slogan chỉ để ép một dòng nếu còn có thể chỉnh spacing/grid hợp lý.

---

## 7. Những thay đổi đã thực hiện gần đây

1. Dọn các CSS override chính: đưa giá trị cuối cùng vào rule gốc thay vì để nhiều block cuối file đè nhau.
2. Chỉnh thanh 6 ngôn ngữ: khoảng cách rõ hơn với tiêu đề; 6 mục và dấu chấm cân đối hơn trên desktop, wrap tốt hơn trên mobile.
3. Chỉ dùng nền `anhnenmoi.webp` xuyên suốt trang chủ; bỏ nền `nen-hero.webp` riêng của Hero.
4. Nới cột text Hero và gap giữa 2 cột; giữ slogan “Chia sẻ kỹ năng · Kết nối thông minh · Học tập linh hoạt” trên một dòng ở desktop.
5. Đưa section giới thiệu lên đầu trang và đặt `logomoi.webp` ở cột bên cạnh; bỏ section logo toàn màn hình.

---

## 8. Quy tắc bắt buộc khi sửa code trong task mới

1. **Đọc trước khi sửa.** Kiểm tra đúng HTML/CSS/JS có liên quan và search selector/ID trước khi thay đổi.
2. **Giới hạn phạm vi.** Chỉ sửa file/khu vực được yêu cầu; không refactor diện rộng khi task chỉ là chỉnh giao diện nhỏ.
3. **Giữ vanilla stack.** Không thêm framework, package hoặc thư viện nếu chưa có yêu cầu rõ ràng.
4. **Không phá logic form.** Khi sửa form, phải hiểu cả `app.js`, `server/register.mjs` và migration. Nếu triển khai gửi API thật, phải đồng bộ frontend JSON với validation/schema backend.
5. **Giữ accessibility.** Duy trì `aria-*`, `alt`, `label`, trạng thái focus và hỗ trợ keyboard/Escape cho menu.
6. **Giữ responsive.** Mọi thay đổi layout desktop phải kiểm tra các breakpoint `1080px`, `840px`, `465px` và nội dung tiếng Việt dài.
7. **Tôn trọng reduced motion.** Không thêm animation bắt buộc; dùng/giữ `prefers-reduced-motion` nếu tạo hiệu ứng.
8. **Không thêm ảnh nền thứ hai cho Hero.** Trang chủ chỉ dùng `./media/anhnenmoi.webp` làm nền toàn trang, trừ khi người dùng thay đổi yêu cầu này.
9. **Tránh CSS override mới.** Sửa rule gốc ở gần nhóm component tương ứng; không thêm block “fix” ở cuối `styles.css` nếu có thể tích hợp vào rule hiện có.
10. **Cẩn thận với CSS học liệu cũ.** Một số rule `.library-*` trong `styles.css` có thể không còn được trang hiện tại sử dụng; không xóa hàng loạt nếu chưa xác minh yêu cầu.
11. **Sau khi sửa:** đọc lại phần thay đổi, search selector để phát hiện rule trùng/mâu thuẫn, và chạy `npm run build` hoặc `npm run dev` nếu môi trường có Node.js.
12. **Cập nhật context khi cần.** Sau mỗi task có thay đổi đáng kể về cấu trúc, chức năng, logic hoặc thiết kế, tự cập nhật file này. Không cần cập nhật cho chỉnh sửa nhỏ như căn lề, khoảng cách, cỡ chữ hoặc lỗi chính tả. Giữ tài liệu ngắn gọn, chính xác; thay hoặc xóa thông tin lỗi thời thay vì tích lũy lịch sử dài.

---

## 9. Điểm cần cải thiện nếu có task phù hợp

- Dọn các CSS học liệu cũ/không dùng sau khi kiểm tra kỹ visual regression.
- Xóa thẻ đóng `</label>` dư sau checkbox consent trong `public/index.html` nếu được yêu cầu chỉnh HTML form.
- Khai báo rõ biến `--section-divider` trong `:root` nếu tiếp tục dùng cho đường viền header/language band.