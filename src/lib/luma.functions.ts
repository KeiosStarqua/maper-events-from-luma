import { createServerFn } from '@tanstack/react-start'
import { normalizeEvent, parseLumaInput, toICS } from './luma'
import type { LumaExport } from './luma'

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
const TTL = 5 * 60 * 1000
const cache = new Map<string, { at: number; body: LumaResult }>()

export type LumaResult =
  | { ok: true; event: LumaExport; ics: string }
  | { ok: false; error: string }

export const getLumaEvent = createServerFn({ method: 'GET' })
  .validator((data: { url?: string }) => {
    if (typeof data?.url !== 'string' || data.url.length > 500) throw new Error('Link không hợp lệ.')
    return { url: data.url }
  })
  .handler(async ({ data }): Promise<LumaResult> => {
    let slug: string
    try {
      slug = parseLumaInput(data.url)
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Link không hợp lệ.' }
    }

    const hit = cache.get(slug)
    if (hit && Date.now() - hit.at < TTL) return hit.body

    const isEventId = slug.startsWith('evt-')
    const endpoint = isEventId
      ? `https://api.lu.ma/event/get?event_api_id=${encodeURIComponent(slug)}`
      : `https://api.lu.ma/url?url=${encodeURIComponent(slug)}`

    try {
      const res = await fetch(endpoint, {
        headers: { accept: 'application/json', 'user-agent': UA, referer: 'https://lu.ma/' },
        signal: AbortSignal.timeout(15_000),
      })
      if (res.status === 429) return { ok: false, error: 'Luma đang giới hạn truy cập, thử lại sau ít phút.' }
      if (res.status === 301) {
        return { ok: false, error: 'Link này trỏ tới trang user/calendar, không phải sự kiện. Mở sự kiện cụ thể rồi dán link.' }
      }
      if (res.status === 404) return { ok: false, error: 'Không tìm thấy sự kiện này trên Luma.' }
      if (!res.ok) return { ok: false, error: `Luma trả lỗi ${res.status}.` }

      const json = (await res.json()) as { kind?: string; data?: unknown }
      const payload = isEventId ? json : json.data
      if (!isEventId && json.kind !== 'event') {
        return {
          ok: false,
          error:
            json.kind === 'calendar'
              ? 'Đây là link calendar, không phải sự kiện. Mở một sự kiện cụ thể rồi dán link đó.'
              : 'Link này không phải sự kiện Luma.',
        }
      }

      const event = normalizeEvent(payload, slug)
      const body: LumaResult = { ok: true, event, ics: toICS(event) }
      cache.set(slug, { at: Date.now(), body })
      return body
    } catch (err) {
      const timedOut = err instanceof Error && err.name === 'TimeoutError'
      return { ok: false, error: timedOut ? 'Luma phản hồi quá chậm, thử lại nhé.' : 'Không gọi được Luma.' }
    }
  })
