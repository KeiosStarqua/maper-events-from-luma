import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { fetchLumaEvent, type LumaEvent } from '../lib/luma.fetch'
import type { LumaExport } from '../lib/luma'

const EXAMPLE = 'https://lu.ma/event/evt-A8bMoZuCoWYFf9z'
const GITHUB = 'https://github.com/KeiosStarqua/maper-events-from-luma'

export const Route = createFileRoute('/')({ component: Home })

type Format = 'json' | 'ics'

const svg = (children: React.ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    className="size-[18px] shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

const LinkIcon = () =>
  svg(
    <>
      <path d="M10 13.5a5 5 0 0 0 7.1 0l1.9-1.9a5 5 0 0 0-7.1-7.1l-1 1" />
      <path d="M14 10.5a5 5 0 0 0-7.1 0l-1.9 1.9a5 5 0 0 0 7.1 7.1l1-1" />
    </>,
  )

const ClipboardIcon = () =>
  svg(
    <>
      <rect x="8" y="2.5" width="8" height="4" rx="1" />
      <path d="M16 4.5h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2h2" />
    </>,
  )

const DownloadIcon = () =>
  svg(
    <>
      <path d="M12 3.5v11" />
      <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
      <path d="M4.5 20.5h15" />
    </>,
  )

const CalendarIcon = () =>
  svg(
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 11h18" />
    </>,
  )

const ZapIcon = () => svg(<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />)

const LayersIcon = () =>
  svg(
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 13.5 9 5 9-5" />
    </>,
  )

const ClockIcon = () =>
  svg(
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </>,
  )

const GiftIcon = () =>
  svg(
    <>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13" />
      <path d="M12 8c-1-3.5-5.5-3.5-5.5-1.2S10 8 12 8Zm0 0c1-3.5 5.5-3.5 5.5-1.2S14 8 12 8Z" />
    </>,
  )

const ExternalIcon = () =>
  svg(
    <>
      <path d="M14 4h6v6" />
      <path d="M20 4 10.5 13.5" />
      <path d="M19 14.5v4.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1H10" />
    </>,
  )

function Home() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<LumaEvent | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), [])

  async function load(value: string) {
    if (loading) return
    if (!value.trim()) {
      setFieldError('Dán link sự kiện Luma trước đã.')
      return
    }
    setFieldError(null)
    setError(null)
    setLoading(true)
    try {
      setResult(await fetchLumaEvent(value))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không lấy được sự kiện.')
    } finally {
      setLoading(false)
    }
  }

  function focusInput() {
    const el = inputRef.current
    if (!el) return
    el.focus()
    el.setSelectionRange(el.value.length, el.value.length)
  }

  function toast(message: string) {
    setHint(message)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setHint(null), 4500)
  }

  async function paste() {
    const touch = window.matchMedia('(pointer: coarse)').matches
    try {
      if (!navigator.clipboard?.readText) throw new Error('unsupported')
      const text = (await navigator.clipboard.readText()).trim()
      if (!text) {
        focusInput()
        toast('Clipboard đang trống, copy link sự kiện trước đã.')
        return
      }
      setHint(null)
      setInput(text)
      void load(text)
    } catch {
      // Safari/Firefox không cho đọc clipboard: đưa con trỏ vào ô để người dùng dán tay.
      focusInput()
      toast(touch ? 'Nhấn giữ ô nhập rồi chọn Dán.' : 'Nhấn Ctrl/⌘ + V để dán.')
    }
  }

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-white/80 backdrop-blur-md">
        <div className="shell flex h-14 items-center gap-2">
          <a
            className="-ml-2 grid size-11 place-items-center rounded-full text-ink/80 transition-colors duration-200 hover:text-primary"
            href={GITHUB}
            target="_blank"
            rel="noreferrer"
            aria-label="Mã nguồn trên GitHub"
          >
            <svg viewBox="0 0 16 16" className="size-[18px] fill-current" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
          </a>
          <span className="text-[15px] font-bold tracking-tight">Luma Export</span>
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">Demo</span>
          <a
            className="-mr-2 ml-auto grid size-11 place-items-center rounded-full text-ink/60 transition-colors duration-200 hover:text-primary"
            href="https://lu.ma"
            target="_blank"
            rel="noreferrer"
            aria-label="Mở lu.ma"
          >
            <ExternalIcon />
          </a>
        </div>
      </header>

      <main className="shell pt-6 pb-10">
        <section className="text-center">
          <h1 className="text-[clamp(1.75rem,6.5vw,2rem)] leading-tight font-bold tracking-tight text-balance">
            Luma → Event Export
          </h1>
          <p className="mx-auto mt-2 max-w-[36ch] text-[15px] leading-relaxed text-muted">
            Dán link sự kiện Luma để lấy thông tin và tải về JSON hoặc iCal.
          </p>
        </section>

        <ul className="mt-4 flex flex-wrap justify-center gap-2">
          <li className="chip">
            <span className="text-primary">
              <ZapIcon />
            </span>
            Không cần API key
          </li>
          <li className="chip">
            <span className="text-primary">
              <LayersIcon />
            </span>
            JSON / iCal
          </li>
          <li className="chip">
            <span className="text-primary">
              <ClockIcon />
            </span>
            Nhanh
          </li>
        </ul>

        <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,400px)_minmax(0,1fr)] md:items-start">
          <section className="card" aria-labelledby="input-title">
            <h2 id="input-title" className="flex items-center gap-2 text-base font-semibold">
              <span className="text-primary">
                <LinkIcon />
              </span>
              Link sự kiện Luma
            </h2>

            <form
              noValidate
              className="mt-3"
              onSubmit={(e) => {
                e.preventDefault()
                void load(input)
              }}
            >
              <div className="relative">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value)
                    if (fieldError) setFieldError(null)
                    if (hint) setHint(null)
                  }}
                  onPaste={(e) => {
                    const text = e.clipboardData.getData('text').trim()
                    if (!/lu\.ma|luma\.com/i.test(text)) return
                    e.preventDefault()
                    setInput(text)
                    void load(text)
                  }}
                  placeholder="https://lu.ma/ten-su-kien"
                  inputMode="url"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-invalid={fieldError ? true : undefined}
                  aria-describedby={fieldError ? 'field-error' : 'field-hint'}
                  className="h-13 w-full rounded-[14px] border border-line bg-field px-3.5 text-[15px] transition-colors duration-200 placeholder:text-faint/80 focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none aria-invalid:border-error"
                />
              </div>

              {fieldError ? (
                <p id="field-error" role="alert" className="mt-2 text-center text-[13px] text-error">
                  {fieldError}
                </p>
              ) : (
                <p
                  id="field-hint"
                  role="status"
                  className={`mt-2 text-center text-[13px] ${hint ? 'font-medium text-primary' : 'text-faint'}`}
                >
                  {hint ?? 'Dán link là tự chạy. Hỗ trợ lu.ma và luma.com.'}
                </p>
              )}

              <button type="submit" className="btn btn-primary mt-3 w-full" disabled={loading}>
                <DownloadIcon />
                {loading ? 'Đang lấy…' : 'Lấy sự kiện'}
              </button>
            </form>

            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void paste()}
                disabled={loading}
                className="btn btn-secondary touch-manipulation"
              >
                <ClipboardIcon />
                Dán
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setInput(EXAMPLE)
                  void load(EXAMPLE)
                }}
                className="btn btn-secondary touch-manipulation"
              >
                Thử ví dụ
              </button>
            </div>
          </section>

          <section className="card min-w-0" aria-live="polite" aria-busy={loading}>
            <div className="flex items-center gap-2">
              <span className="text-primary">
                <CalendarIcon />
              </span>
              <h2 className="text-base font-semibold">Kết quả</h2>
              <span
                className={`ml-auto rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  loading ? 'bg-primary/10 text-primary' : result ? 'bg-success/10 text-success' : 'bg-field text-faint'
                }`}
              >
                {loading ? 'Đang lấy…' : result ? 'Đã lấy' : 'Chưa có dữ liệu'}
              </span>
            </div>

            <div className="mt-3">
              {error && (
                <p role="alert" className="mb-3 rounded-xl border border-error/25 bg-error/5 px-3 py-2 text-[13px] text-error">
                  {error}
                </p>
              )}

              {!result && loading && <Skeleton />}

              {!result && !loading && !error && (
                <div className="grid min-h-[180px] place-items-center rounded-xl border border-dashed border-line px-4 py-6 text-center">
                  <div>
                    <span className="mx-auto mb-2 grid size-11 place-items-center rounded-full bg-field text-faint">
                      <CalendarIcon />
                    </span>
                    <p className="text-[15px] font-medium">Nhập link và lấy sự kiện</p>
                    <p className="mt-0.5 text-[13px] text-faint">để xem thông tin và tải về.</p>
                  </div>
                </div>
              )}

              {result && <EventPreview event={result.event} busy={loading} />}
            </div>

            <Export result={result} />
          </section>
        </div>

        <footer className="mt-8 text-center text-[11px] leading-relaxed text-faint sm:text-xs">
          <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-pretty">
            <GiftIcon />
            Món quà gửi tặng{' '}
            <a className="font-medium text-primary transition-colors duration-200 hover:text-primary-light" href="https://maper.app" target="_blank" rel="noreferrer">
              maper.app
            </a>{' '}
            của anh Felix Beckquart
          </p>
          <p className="mt-1">import-luma.maper.taquangkhoi.com · dữ liệu công khai từ lu.ma</p>
        </footer>
      </main>
    </>
  )
}

function Skeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="mb-3 aspect-video rounded-xl bg-field" />
      <div className="mb-2 h-4 w-3/4 rounded bg-field" />
      <div className="mb-2 h-3 w-1/2 rounded bg-field" />
      <div className="h-3 w-2/3 rounded bg-field" />
    </div>
  )
}

function EventPreview({ event, busy }: { event: LumaExport; busy: boolean }) {
  const place = event.location.fullAddress || event.location.address || event.location.city

  return (
    <div className={`transition-opacity duration-200${busy ? ' opacity-60' : ''}`}>
      {event.coverUrl && <img className="mb-3 aspect-video w-full rounded-xl object-cover" src={event.coverUrl} alt="" loading="lazy" />}

      <div className="mb-2 flex flex-wrap gap-1.5">
        {event.isFree && (
          <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-[11px] font-medium text-success">Miễn phí</span>
        )}
        {event.soldOut && (
          <span className="rounded-full bg-error/10 px-2.5 py-0.5 text-[11px] font-medium text-error">Hết vé</span>
        )}
        {event.calendar?.name && (
          <span className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-muted">{event.calendar.name}</span>
        )}
        {event.categories.map((c) => (
          <span className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-muted" key={c}>
            {c}
          </span>
        ))}
      </div>

      <h3 className="text-lg leading-snug font-semibold text-balance">{event.name}</h3>

      <dl className="mt-3 grid gap-3">
        <div>
          <dt className="text-[11px] tracking-wider text-faint uppercase">Thời gian</dt>
          <dd className="mt-0.5 text-sm">
            {formatRange(event)}
            <small className="ml-1.5 text-[12px] text-faint">{event.timezone}</small>
          </dd>
        </div>
        {(place || event.location.city) && (
          <div>
            <dt className="text-[11px] tracking-wider text-faint uppercase">Địa điểm</dt>
            <dd className="mt-0.5 text-sm">
              {place || '—'}
              {event.location.mode === 'obfuscated' ? (
                <small className="mt-0.5 block text-[12px] text-faint">Luma ẩn vị trí chính xác</small>
              ) : event.location.city && event.location.country && place !== event.location.city ? (
                <small className="mt-0.5 block text-[12px] text-faint">
                  {event.location.city}, {event.location.country}
                </small>
              ) : null}
              {event.location.latitude != null && event.location.longitude != null ? (
                <a
                  className="mt-0.5 block text-[12px] font-medium text-primary transition-colors duration-200 hover:text-primary-light"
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
            <dt className="text-[11px] tracking-wider text-faint uppercase">Host</dt>
            <dd className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm">
              {event.hosts.map((h) => (
                <span className="inline-flex items-center gap-1.5" key={h.name + h.username}>
                  {h.avatarUrl && <img src={h.avatarUrl} alt="" className="size-5 rounded-full object-cover" />}
                  {h.name}
                </span>
              ))}
            </dd>
          </div>
        )}
        {event.tickets.length > 0 && (
          <div>
            <dt className="text-[11px] tracking-wider text-faint uppercase">Vé</dt>
            <dd className="mt-1">
              <ul className="grid gap-1 text-sm">
                {event.tickets.map((t) => (
                  <li className="flex items-baseline justify-between gap-3 border-b border-line pb-1 last:border-0" key={t.name}>
                    <span className="min-w-0 truncate">{t.name}</span>
                    <strong className="shrink-0 font-medium text-muted">{formatPrice(t.price, t.currency)}</strong>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>

      {event.description && (
        <details className="mt-3">
          <summary className="cursor-pointer text-[13px] font-medium text-primary transition-colors duration-200 hover:text-primary-light">
            Mô tả sự kiện
          </summary>
          <p className="mt-2 text-[13px] leading-relaxed whitespace-pre-line text-muted">{event.description}</p>
        </details>
      )}

      <a
        className="mt-2 inline-flex h-11 items-center text-[13px] font-medium text-primary transition-colors duration-200 hover:text-primary-light"
        href={event.url}
        target="_blank"
        rel="noreferrer"
      >
        Mở trên Luma ↗
      </a>
    </div>
  )
}

function Export({ result }: { result: LumaEvent | null }) {
  const [format, setFormat] = useState<Format>('json')
  const [note, setNote] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), [])

  const json = result ? JSON.stringify(result.event, null, 2) : ''
  const text = format === 'json' ? json : (result?.ics ?? '')
  const fileBase = result?.event.url.split('/').pop() || 'luma-event'
  const filename = `${fileBase}.${format === 'json' ? 'json' : 'ics'}`
  const mime = format === 'json' ? 'application/json' : 'text/calendar'

  function flash(message: string) {
    setNote(message)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setNote(null), 1800)
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      flash(`Đã copy ${format === 'json' ? 'JSON' : 'iCal'}`)
    } catch {
      flash('Không copy được, chọn và copy tay nhé.')
    }
  }

  function download() {
    const href = URL.createObjectURL(new Blob([text], { type: mime }))
    const a = document.createElement('a')
    a.href = href
    a.download = filename
    a.click()
    URL.revokeObjectURL(href)
    flash(`Đã tải ${filename}`)
  }

  return (
    <section className="mt-4 border-t border-line pt-4" aria-label="Xuất dữ liệu">
      <div className="seg" role="group" aria-label="Định dạng xuất">
        {(['json', 'ics'] as Format[]).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={format === f}
            onClick={() => setFormat(f)}
            className={`seg-btn ${format === f ? 'bg-primary text-white shadow-sm' : 'text-faint hover:text-ink'}`}
          >
            {f === 'json' ? 'JSON' : 'iCal (ICS)'}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" className="btn btn-secondary" disabled={!result} onClick={() => void copy()}>
          Copy {format === 'json' ? 'JSON' : 'iCal'}
        </button>
        <button type="button" className="btn btn-primary" disabled={!result} onClick={download}>
          Tải .{format === 'json' ? 'json' : 'ics'}
        </button>
      </div>

      <p role="status" className="mt-2 min-h-4 text-center text-[12px] text-success">
        {note}
      </p>

      {result && (
        <details className="border-t border-line pt-3">
          <summary className="cursor-pointer text-[13px] font-medium text-faint transition-colors duration-200 hover:text-ink">
            Xem dữ liệu thô
          </summary>
          <pre className="mt-2 max-h-64 overflow-auto rounded-xl bg-field p-3 text-[12px] leading-relaxed break-words whitespace-pre-wrap">
            {text}
          </pre>
        </details>
      )}
    </section>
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
