# DESIGN.md — Maper

Design system lấy từ [maper.app](https://maper.app/) (landing page + app bản đồ), để áp vào dự án này khi cần giao diện trông "cùng nhà".

- Nguồn: CSS/JS build thật của maper.app (`assets/index-*.css`, `LandingSection-*.css`, theme Vuetify), ảnh chụp PWA chính thức (`/screenshots/mobile-home.png`, `mobile-map.png`, `desktop-map.png`).
- Stack gốc: Vue 3 + Vuetify 4 (Material 3), Google Maps, PWA. Light theme; theme dark khai báo nhưng dùng đúng bảng màu đó, không có bảng tối riêng.
- Tính cách: xanh dương tươi, bo tròn nhiều, chữ tròn (Gotham Rounded) cho tiêu đề, emoji làm biểu tượng chức năng, bong bóng trắng nổi trên bản đồ.

## 1. Logo & nhận diện

- Mark: pin bản đồ bo tròn, một màu xanh `#2E70EC`, kèm chữ "Maper" cùng màu, kiểu chữ tròn (Gotham Rounded), medium weight.
- Header landing: logo + wordmark cao 50px, kèm nút "Get Started" pill.
- Favicon/mask icon: `#2E70EC`. PWA `theme-color` và `background_color`: `#FFFFFF`.
- Không dùng logo nhiều màu, không gradient cho mark.

## 2. Bảng màu

| Token | Giá trị | Dùng cho |
|---|---|---|
| `primary` | `#2E50EC` | CTA, link, icon active, gradient bắt đầu |
| `primary-light` | `#6284FD` | gradient kết thúc, icon, highlight |
| `primary-soft` | `#F8F9FF` | nền section/footer, chip nhạt |
| `secondary` | `#424242` | chữ phụ đậm |
| `success` | `#2E7D32` | trạng thái "Checked in", tag xanh |
| `error` | `#D32F2F` | lỗi, tag đỏ |
| `warning` | `#8A6200` | cảnh báo |
| `info` | `#0277BD` | thông tin |
| nền | `#FFFFFF` | toàn bộ mặt phẳng chính |
| chữ chính | `#000000` (87–100%) | tiêu đề, nội dung |
| chữ phụ | `rgba(0,0,0,.72)` | lead, mô tả |
| chữ mờ | `rgba(0,0,0,.60)` | meta, caption |
| viền | `rgba(0,0,0,.13)` | viền bubble/card trên bản đồ |

Quy tắc: nền sáng, xanh dương là màu nhấn duy nhất; xám chỉ để phân cấp chữ; đỏ/xanh lá chỉ mang nghĩa trạng thái, không trang trí.

## 3. Typography

- Heading/display: **Gotham Rounded** (`font-family: main`), fallback `sans-serif`. Không có bản bold thật — đậm bằng `font-weight: 700` của trình duyệt khi cần (landing heading dùng 700).
- Body/UI: **Roboto**, fallback `sans-serif`.
- Scale (Material 3, đúng như build):

| Class | Size / line-height / weight |
|---|---|
| `display-medium` | 45px / 1.156 / 400 |
| `display-small` | 36px / 1.222 / 400 |
| `headline-large` | 32px / 1.25 / 400 |
| `headline-medium` | 28px / 1.286 / 400 |
| `headline-small` | 24px / 1.333 / 400 |
| `title-large` | 22px / 1.273 / 400 |
| `title-medium` | 16px / 1.5 / 500 |
| `body-large` | 16px / 1.5 / 400 |
| `body-medium` | 14px / 1.43 / 400 |
| `label-large` | 14px / 1.43 / 500 |

- Hero H1 mobile: `display-small`; desktop: `display-medium`, gradient text, `mb-5` (20px).
- Landing heading: `headline-large`, `font-weight: 700`, `letter-spacing: -0.5px`, căn giữa, `text-wrap: balance`.
- Lead: 1.15rem / 1.7 (hero), 1.05rem / 1.6 (section), màu `rgba(0,0,0,.72)`, max-width 34–36rem.
- Nút: 600 weight, `letter-spacing: .5px`, sentence case, không viết hoa toàn bộ.

## 4. Khoảng cách, bo góc, đổ bóng

- Nhịp: 4px. Landing dùng 8/16/24/32/40/56/72/96.
- Section landing cách nhau `96px` (mobile `72px`); footer padding-top `80px`, bottom `40px`.
- Bo góc: `8px` (`rounded-lg`), `24px` (`rounded-xl`), `9999px` (pill), `50%` (avatar/nút tròn).
- Nút và chip luôn pill; card và sheet dùng 16–24px; input bo 14px, nền `#F5F6FA`.
- Bóng:
  - Nổi trên bản đồ: `0 2px 4px rgba(0,0,0,.1), 0 4px 8px rgba(0,0,0,.1)`.
  - Menu/popover: `0 1px 2px #1c202e0f, 0 8px 16px -6px #1c202e1f, 0 20px 40px -14px #1c202e29`.
  - CTA gradient: `0 10px 20px rgba(46,80,236,.3)`, hover `0 15px 30px rgba(46,80,236,.4)`.
- Viền bubble trên bản đồ: 1px trái/phải + 2px đáy `rgba(0,0,0,.133)`; đuôi 14×14px xoay 45°.

## 5. Gradient & trang trí

- Nút chính: `linear-gradient(135deg, #2E50EC, #6284FD)`, chữ trắng, hover nhấc lên `translateY(-3px)`, icon mũi tên trượt `translateX(5px)`.
- Gradient text (H1, H2 CTA): `linear-gradient(135deg, #2E50EC, #6284FD 80%)` + `background-clip: text`.
- Hình tròn mờ trang trí nền: `radial-gradient(circle, #2E50EC→#6284FD)`, `opacity: .06`, kích thước 300–600px, đặt lệch ra ngoài mép.
- CTA section: nền `linear-gradient(135deg, #F8F9FF, #F0F3FF)`, bo 24px, padding 56/24, có lớp radial `rgba(46,80,236,.03)`.
- Footer: nền `#F8F9FF`, radial nhạt ở 2 góc; link hover chuyển `#2E50EC`.
- Top bar landing: trắng 70% + `backdrop-filter: saturate(50%) blur(8px)`.

## 6. Bố cục

**Landing page** (dọc, một cột nội dung max ~1200px):

1. Top bar dính: logo trái, nav giữa ("How it works", "Popular maps", "Features"), "Login" text + "Get Started" pill phải.
2. Hero 2 cột (mobile 1 cột): trái H1 gradient + lead + 2 CTA + danh sách tick "Free · Nothing to install · Maps open without an account"; phải 2 mockup điện thoại nghiêng, chồng nhau, đổ bóng.
3. "How it works": 3 bước đánh số 1–2–3, mỗi bước icon + tiêu đề + mô tả.
4. "Popular maps": lưới card map (ảnh bìa, tên, thành phố, mô tả, chip thống kê emoji + số).
5. "Features": lưới 2–3 cột, mỗi mục emoji trong ô vuông bo 16px nền gradient xanh 10%.
6. CTA "Start your map" trên nền gradient nhạt.
7. "Shaped with feedback from": hàng avatar tròn + tên + link LinkedIn.
8. Footer nền `#F8F9FF`.

**App bản đồ** (toàn màn hình, bản đồ là nền):

- Bản đồ chiếm hết; mọi UI là lớp nổi màu trắng.
- Trên trái: pill tên map (icon + tên, truncate).
- Phải: cột nút tròn trắng (tạo place, chat, event, layer, zoom…) — icon xám, badge đỏ/xanh khi có mới.
- Dưới cùng: thanh tìm kiếm pill trắng, placeholder xám ("Search, or sign in to…"), icon camera (quét QR) + lịch (sự kiện) trái, tìm + gửi phải.
- Marker: emoji trong đĩa trắng tròn có bóng; nhãn tên dạng pill trắng bên cạnh khi hover/chọn.
- Bubble sự kiện: thẻ trắng bo tròn, dòng ngày giờ xanh, tiêu đề đậm, host có avatar + tên.
- Chat: bong bóng trắng bo tròn xếp chồng góc dưới, tên đậm + thời gian xám, nội dung, link xanh, bubble "Checked in" kèm tên địa điểm.
- Sheet chi tiết địa điểm: cao tối đa `min(90dvh, calc(100dvh - 72px))`, trượt từ đáy 0.3s ease, có ảnh bìa, chip hành động ("Check in", "Directions", "Share"), danh sách sự kiện.

## 7. Thành phần

- **Button primary**: pill, gradient, chữ trắng, 600, icon phải; size large = cao 44px, padding 0 20px; `text-none`.
- **Button secondary**: pill, nền `rgba(46,80,236,.05)`, viền `rgba(46,80,236,.3)`, chữ `#2E50EC`; hover nền `.1`, viền `.5`.
- **Button text**: chữ `#2E50EC`, không nền; dùng cho "Login".
- **Chip/tag**: pill nhỏ, nền xám rất nhạt hoặc trắng viền mảnh, chữ 14px; chip trạng thái dùng `#2E7D32` / `#D32F2F`.
- **Badge**: chấm/đếm nhỏ góc trên phải nút tròn.
- **Card**: nền trắng, bo 16–24, viền 1px hoặc bóng nhẹ, ảnh bìa `object-fit: cover`.
- **Input**: nền `#F5F6FA`, bo 14, không viền, focus ring xanh `#2E50EC` (2px, inset).
- **Skeleton**: khối bo 16, shimmer ngang 1–1.2s lặp, tông xám nhạt trên nền trắng.
- **Empty/error**: câu ngắn + hành động; lỗi dùng màu `--error` trên nền đỏ rất nhạt.
- **Avatar**: tròn, ảnh fallback chữ cái đầu trên nền xanh nhạt.
- **Toast/offline pill**: pill trắng giữa trên cùng: "Offline — showing what Maper last saw".

## 8. Motion

- Vào trang: `opacity 0 → 1`, `translateY(30px) → 0`, 0.6s ease, so le 0.1 / 0.3 / 0.5s cho các mục trong cùng nhóm; chỉ chạy một lần khi cuộn tới (IntersectionObserver, threshold 0.2).
- Hover nút: transform + shadow 0.3s ease; icon mũi tên trượt.
- Bottom sheet: height 0.3s ease; message enter/leave 0.3s `cubic-bezier(.4,0,.2,1)`.
- `prefers-reduced-motion: reduce`: tắt hết animation/transition (0.01ms), hiện nội dung ngay.

## 9. Icon & emoji

- Icon hệ thống: Material Design Icons (`mdi`), nét mảnh, size 20–24, màu `rgba(0,0,0,.6)` hoặc `#2E50EC`.
- Emoji là ngôn ngữ hình ảnh chính của nội dung: mỗi địa điểm, mỗi feature có một emoji; emoji đặt trong ô tròn/vuông bo 16px nền gradient xanh 10% (landing) hoặc đĩa trắng 40–52px (bản đồ).
- Không trộn icon vector và emoji trong cùng một danh sách.

## 10. Giọng văn

- Tiếng Anh, câu ngắn, động từ mệnh lệnh, sentence case, không dấu chấm than.
- Nói thẳng lợi ích: "Make a map together", "Free", "Nothing to install", "Anyone can open the map, and you decide who adds to it."
- Xưng "you", gọi nhóm là "your group / your friends / your community".
- Chính tả Anh–Anh ("favourite", "Cafés").
- Lỗi thì nói việc cần làm, không đổ lỗi: "Camera access was refused. Allow it for this site in your browser settings, then come back."

## 11. Accessibility

- Mọi nút icon có `aria-label`; vùng trang trí có `aria-hidden="true"`.
- `:focus-visible` rõ ràng; chỉ bỏ outline ở phần tử có xử lý focus riêng (`route-focus-target`, `.anchor`).
- `scroll-margin-top: 96px` cho anchor để không bị top bar che.
- Gradient text có fallback `forced-colors` về `LinkText`.
- Tương phản: chữ phụ tối thiểu `rgba(0,0,0,.60)` trên trắng; không dùng chữ xám nhạt trên nền màu.
- Hit target ≥ 44px trên mobile (nút tròn nổi ~48px).

## 12. Nên / Không nên

Nên: nền trắng, một màu nhấn xanh, pill, bóng mềm, emoji trong đĩa tròn, chữ tròn cho tiêu đề, ảnh chụp thật của sản phẩm.

Không nên: nền tối, nhiều màu nhấn, viền dày, bo góc nhỏ kiểu 4px, đổ bóng cứng, gradient cầu vồng, icon line trộn emoji, chữ hoa toàn bộ, copy dài dòng.

## 13. Token CSS

```css
:root {
  color-scheme: light;
  --primary: #2e50ec;
  --primary-light: #6284fd;
  --primary-soft: #f8f9ff;
  --gradient: linear-gradient(135deg, #2e50ec, #6284fd);
  --secondary: #424242;
  --success: #2e7d32;
  --error: #d32f2f;
  --warning: #8a6200;
  --info: #0277bd;
  --bg: #ffffff;
  --text: #000000;
  --text-muted: rgba(0, 0, 0, 0.72);
  --text-faint: rgba(0, 0, 0, 0.6);
  --line: rgba(0, 0, 0, 0.13);
  --radius-sm: 8px;
  --radius: 16px;
  --radius-lg: 24px;
  --radius-pill: 9999px;
  --shadow-float: 0 2px 4px rgba(0, 0, 0, 0.1), 0 4px 8px rgba(0, 0, 0, 0.1);
  --shadow-menu: 0 1px 2px #1c202e0f, 0 8px 16px -6px #1c202e1f, 0 20px 40px -14px #1c202e29;
  --font-display: 'Gotham Rounded', ui-rounded, system-ui, sans-serif;
  --font-body: 'Roboto', system-ui, sans-serif;
}
```

Gotham Rounded là font thương mại, không nhúng vào repo. Nếu không có license: thay bằng `Nunito` hoặc `Quicksand` (cùng kiểu tròn, tải được từ Google Fonts) và giữ nguyên scale.

## 14. Checklist khi làm UI mới

- [ ] Nền trắng, chỉ một màu nhấn xanh `#2E50EC`.
- [ ] Tiêu đề lớn dùng font tròn; body Roboto; scale theo bảng ở mục 3.
- [ ] Nút/chip pill; card bo 16–24; bóng mềm, không viền dày.
- [ ] CTA chính gradient + hover nhấc lên; CTA phụ nền xanh 5% + viền xanh 30%.
- [ ] Emoji cho mọi mục nội dung dạng danh sách.
- [ ] Mobile: 1 cột, section cách 72px, hit target ≥ 44px.
- [ ] Có skeleton khi tải, lỗi nói cách sửa, empty state có hành động.
- [ ] Tôn trọng `prefers-reduced-motion`, focus-visible, aria-label.
