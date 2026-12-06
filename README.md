# maper-events-from-luma

Dán link sự kiện Luma → xuất thông tin sự kiện ra JSON và iCal.

- Không API key, không đăng nhập, không cần Luma Plus.
- Đọc payload công khai Luma nhúng trong trang sự kiện (`__NEXT_DATA__`).
- Toàn bộ fetch chạy ở browser của người dùng, không qua server.
- Link calendar bị từ chối kèm hướng dẫn; chỉ nhận link sự kiện.

> Món quà gửi đến Felix.

## Chạy

```sh
bun install
bun run dev   # http://localhost:3000
```

```sh
bun test      # logic thuần: parse link, normalize, ICS
bun run build
```

## Cấu trúc

- `src/lib/luma.ts` — parse link, đọc payload trong HTML, chuẩn hoá, tạo ICS (thuần, không mạng).
- `src/lib/luma.fetch.ts` — fetch chạy ở browser, cache 5 phút.
- `src/routes/index.tsx` — UI, tự chạy khi dán link.
- `src/lib/luma.test.ts` — test cho phần không cần mạng.

## Giới hạn

Luma không gửi header CORS và chặn IP datacenter (403/429), nên browser lấy HTML qua `r.jina.ai`. Jina free tier giới hạn ~20 request/phút mỗi IP. Dùng cho demo/nội bộ; trước khi tích hợp thương mại nên kiểm tra điều khoản của Luma.
