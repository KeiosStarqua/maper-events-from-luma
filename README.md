# mapper-events-from-luma

Dán link sự kiện Luma → xuất thông tin sự kiện ra JSON và iCal.

- Không API key, không đăng nhập, không cần Luma Plus.
- Dùng endpoint công khai mà chính website lu.ma gọi (`api.lu.ma/url`).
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

- `src/lib/luma.ts` — parse link, chuẩn hoá payload Luma, tạo ICS.
- `src/lib/luma.functions.ts` — server function gọi Luma (cache 5 phút).
- `src/routes/index.tsx` — UI, tự chạy khi dán link.
- `src/lib/luma.test.ts` — test cho phần không cần mạng.

## Giới hạn

Endpoint `api.lu.ma` là API nội bộ của website Luma, không có cam kết ổn định. Dùng cho demo/nội bộ; trước khi tích hợp thương mại nên kiểm tra điều khoản của Luma.
