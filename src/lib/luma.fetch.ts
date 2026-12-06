import { normalizeEvent, parseLumaHtml, parseLumaInput, toICS } from './luma.js'
import type { LumaExport } from './luma.js'

export type LumaEvent = { event: LumaExport; ics: string }

const TTL = 5 * 60 * 1000
const cache = new Map<string, { at: number } & LumaEvent>()

// Never fetch Luma from a server: its egress IPs get 403/429 and the page sends no CORS headers.
// The visitor's browser fetches through r.jina.ai (CORS-open, returns the raw HTML) instead.
export async function fetchLumaEvent(input: string): Promise<LumaEvent> {
  const slug = parseLumaInput(input)
  const hit = cache.get(slug)
  if (hit && Date.now() - hit.at < TTL) return hit

  const pageUrl = slug.startsWith('evt-')
    ? `https://luma.com/event/${encodeURIComponent(slug)}`
    : `https://luma.com/${encodeURIComponent(slug)}`

  let res: Response
  try {
    res = await fetch(`https://r.jina.ai/${pageUrl}`, {
      headers: { 'x-respond-with': 'html' },
      signal: AbortSignal.timeout(30_000),
    })
  } catch (err) {
    const timedOut = err instanceof Error && err.name === 'TimeoutError'
    throw new Error(timedOut ? 'Luma phản hồi quá chậm, thử lại nhé.' : 'Không gọi được Luma, kiểm tra mạng rồi thử lại.')
  }

  if (res.status === 429) throw new Error('Bị giới hạn truy cập, thử lại sau ít phút.')
  if (!res.ok) throw new Error(`Không lấy được trang Luma (${res.status}).`)

  const payload = parseLumaHtml(await res.text())
  if (!payload) throw new Error('Link này không phải trang sự kiện cụ thể. Mở đúng sự kiện rồi dán lại link.')

  const event = normalizeEvent(payload, slug)
  const entry = { at: Date.now(), event, ics: toICS(event) }
  cache.set(slug, entry)
  return entry
}
