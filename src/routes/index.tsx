import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { fetchLumaEvent, type LumaEvent } from '../lib/luma.fetch'
import type { LumaExport } from '../lib/luma'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<LumaEvent | null>(null)

  async function load(value: string) {
    if (!value.trim() || loading) return
    setLoading(true)
    setError(null)
    try {
      setResult(await fetchLumaEvent(value))
    } catch (err) {
      setResult(null)
      setError(err instanceof Error ? err.message : 'Không lấy được sự kiện.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main>
      <a
        className="gh-badge"
        href="https://github.com/KeiosStarqua/maper-events-from-luma"
        target="_blank"
        rel="noreferrer"
        aria-label="Mã nguồn trên GitHub"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
        </svg>
        <span>GitHub</span>
      </a>
      <header>
        <span className="badge">không cần API key</span>
        <h1>Luma → Event Export</h1>
        <p>Dán link sự kiện Luma để lấy thông tin và tải về JSON hoặc iCal.</p>
      </header>

      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault()
          void load(input)
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onPaste={(e) => {
            const text = e.clipboardData.getData('text')
            if (/lu\.ma|luma\.com/i.test(text)) {
              e.preventDefault()
              setInput(text)
              void load(text)
            }
          }}
          placeholder="https://lu.ma/ten-su-kien"
          spellCheck={false}
          autoFocus
        />
        <button type="submit" disabled={loading || !input.trim()}>
          {loading ? 'Đang lấy…' : 'Lấy sự kiện'}
        </button>
      </form>
      <p className="hint">Dán link là tự chạy. Hỗ trợ lu.ma và luma.com.</p>

      {error && <p className="error">{error}</p>}
      {loading && !result && <div className="skeleton" />}
      {result && <EventCard event={result.event} ics={result.ics} />}

      <footer>
        <p className="gift">
          Món quà gửi tặng{' '}
          <a href="https://maper.app" target="_blank" rel="noreferrer">
            maper.app
          </a>{' '}
          của anh Felix Beckquart
        </p>
        <p>import-luma.maper.taquangkhoi.com · dữ liệu công khai từ lu.ma</p>
      </footer>
    </main>
  )
}

function EventCard({ event, ics }: { event: LumaExport; ics: string }) {
  const json = JSON.stringify(event, null, 2)
  const fileBase = event.url.split('/').pop() || 'luma-event'
  const date = formatRange(event)
  const place = event.location.fullAddress || event.location.address || event.location.city

  function download(name: string, text: string, type: string) {
    const href = URL.createObjectURL(new Blob([text], { type }))
    const a = document.createElement('a')
    a.href = href
    a.download = name
    a.click()
    URL.revokeObjectURL(href)
  }

  return (
    <article className="card">
      {event.coverUrl && <img className="cover" src={event.coverUrl} alt="" loading="lazy" />}

      <div className="body">
        <div className="tags">
          {event.calendar?.name && <span>{event.calendar.name}</span>}
          {event.isFree && <span className="green">Miễn phí</span>}
          {event.soldOut && <span className="red">Hết vé</span>}
          {event.location.type !== 'offline' && <span>{event.location.type}</span>}
          {event.categories.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>

        <h2>{event.name}</h2>

        <dl>
          <div>
            <dt>Thời gian</dt>
            <dd>
              {date}
              <small>{event.timezone}</small>
            </dd>
          </div>
          {(place || event.location.city) && (
            <div>
              <dt>Địa điểm</dt>
              <dd>
                {place || '—'}
                {event.location.mode === 'obfuscated' ? (
                  <small>Vị trí chính xác được Luma ẩn</small>
                ) : event.location.city && event.location.country && place !== event.location.city ? (
                  <small>
                    {event.location.city}, {event.location.country}
                  </small>
                ) : null}
                {event.location.latitude != null && event.location.longitude != null ? (
                  <a
                    href={`https://www.google.com/maps?q=${event.location.latitude},${event.location.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Bản đồ
                  </a>
                ) : null}
              </dd>
            </div>
          )}
          {event.hosts.length > 0 && (
            <div>
              <dt>Host</dt>
              <dd>
                {event.hosts.map((h) => (
                  <span className="host" key={h.name + h.username}>
                    {h.avatarUrl && <img src={h.avatarUrl} alt="" />}
                    {h.name}
                  </span>
                ))}
              </dd>
            </div>
          )}
          {event.tickets.length > 0 && (
            <div>
              <dt>Vé</dt>
              <dd>
                <ul className="tickets">
                  {event.tickets.map((t) => (
                    <li key={t.name}>
                      <span>{t.name}</span>
                      <strong>{formatPrice(t.price, t.currency)}</strong>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
        </dl>

        {event.description && (
          <details className="desc">
            <summary>Mô tả sự kiện</summary>
            <p>{event.description}</p>
          </details>
        )}

        <div className="actions">
          <button type="button" onClick={() => download(`${fileBase}.json`, json, 'application/json')}>
            Tải JSON
          </button>
          <button type="button" onClick={() => download(`${fileBase}.ics`, ics, 'text/calendar')}>
            Tải .ics
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => void navigator.clipboard?.writeText(json)}
          >
            Copy JSON
          </button>
          <a className="ghost" href={event.url} target="_blank" rel="noreferrer">
            Mở trên Luma ↗
          </a>
        </div>

        <details className="raw">
          <summary>JSON đầy đủ</summary>
          <pre>{json}</pre>
        </details>
      </div>
    </article>
  )
}

function formatRange(event: LumaExport): string {
  const start = new Date(event.startAt)
  if (Number.isNaN(start.getTime())) return '—'
  const day = new Intl.DateTimeFormat('vi-VN', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: event.timezone,
  })
  const time = new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: event.timezone,
  })
  const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: event.timezone }).format(start)
  if (!event.endAt) return `${day.format(start)} · ${time.format(start)}`
  const end = new Date(event.endAt)
  const endDayKey = new Intl.DateTimeFormat('en-CA', { timeZone: event.timezone }).format(end)
  if (endDayKey !== dayKey) return `${day.format(start)} ${time.format(start)} – ${day.format(end)} ${time.format(end)}`
  return `${day.format(start)} · ${time.format(start)} – ${time.format(end)}`
}

function formatPrice(cents: number | null, currency: string | null): string {
  if (cents === null) return '—'
  if (cents === 0) return 'Miễn phí'
  try {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: currency || 'USD' }).format(cents / 100)
  } catch {
    return `${(cents / 100).toLocaleString('vi-VN')} ${currency ?? ''}`.trim()
  }
}
