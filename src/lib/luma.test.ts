import { describe, expect, test } from 'bun:test'
import { normalizeEvent, parseLumaHtml, parseLumaInput, proseToText, toICS } from './luma'

const fixture = {
  calendar: { api_id: 'cal-1', name: 'AI Singapore', url: 'ai-sg' },
  hosts: [{ name: 'An', username: 'an', avatar_url: 'https://x/a.png', linkedin_handle: 'an' }],
  ticket_types: [
    { name: 'Free', cents: 0, currency: 'sgd' },
    { name: 'Paid', cents: 2500, currency: 'sgd' },
    { name: 'Hidden', cents: 999, currency: 'sgd', is_hidden: true },
  ],
  cover_image: { url: 'https://x/cover.png' },
  description_mirror: {
    type: 'doc',
    content: [
      { type: 'heading', content: [{ type: 'text', text: 'Hello' }] },
      { type: 'paragraph', content: [{ type: 'text', text: 'World' }] },
    ],
  },
  guest_count: 12,
  categories: [{ name: 'AI' }],
  event: {
    api_id: 'evt-1',
    name: 'Demo, event; one',
    url: 'demo',
    start_at: '2026-12-10T10:00:00.000Z',
    end_at: '2026-12-10T12:00:00.000Z',
    timezone: 'Asia/Singapore',
    location_type: 'offline',
    geo_address_info: {
      mode: 'shown',
      address: '1 Road',
      full_address: '1 Road, Singapore',
      city: 'Singapore',
      country: 'Singapore',
      country_code: 'SG',
      place_coordinate: { latitude: 1.3, longitude: 103.8 },
    },
  },
}

describe('parseLumaInput', () => {
  test('accepts URL, host variants, query and bare slug', () => {
    expect(parseLumaInput('https://lu.ma/my-event?tk=1')).toBe('my-event')
    expect(parseLumaInput('https://luma.com/my-event/')).toBe('my-event')
    expect(parseLumaInput('  my-event  ')).toBe('my-event')
    expect(parseLumaInput('https://lu.ma/event/evt-abc')).toBe('evt-abc')
  })

  test('rejects other hosts and junk', () => {
    expect(() => parseLumaInput('https://example.com/x')).toThrow()
    expect(() => parseLumaInput('https://lu.ma/')).toThrow()
  })
})

describe('parseLumaHtml', () => {
  const html = `<html><script id="__NEXT_DATA__" type="application/json">${JSON.stringify({
    props: { pageProps: { initialData: { data: fixture } } },
  })}</script></html>`

  test('reads the event payload Luma embeds in the page', () => {
    expect(parseLumaHtml(html)?.event.name).toBe('Demo, event; one')
  })

  test('returns null for pages without an event (calendar, 404, junk)', () => {
    expect(parseLumaHtml('<html></html>')).toBeNull()
    expect(parseLumaHtml('<script id="__NEXT_DATA__" type="application/json">not json</script>')).toBeNull()
  })
})

describe('proseToText', () => {
  test('flattens paragraphs and headings', () => {
    expect(proseToText(fixture.description_mirror).trim()).toBe('Hello\nWorld')
    expect(proseToText(null)).toBe('')
  })
})

describe('normalizeEvent', () => {
  const ev = normalizeEvent(fixture, 'demo')

  test('maps core fields', () => {
    expect(ev.id).toBe('evt-1')
    expect(ev.name).toBe('Demo, event; one')
    expect(ev.timezone).toBe('Asia/Singapore')
    expect(ev.location.fullAddress).toBe('1 Road, Singapore')
    expect(ev.location.mode).toBe('shown')
    expect(ev.location.latitude).toBe(1.3)
    expect(ev.calendar?.name).toBe('AI Singapore')
    expect(ev.hosts[0].name).toBe('An')
    expect(ev.categories).toEqual(['AI'])
  })

  test('drops hidden tickets and detects free', () => {
    expect(ev.tickets).toHaveLength(2)
    expect(ev.tickets.map((t) => t.isFree)).toEqual([true, false])
    expect(ev.isFree).toBe(false)
  })
})

describe('toICS', () => {
  const ics = toICS(normalizeEvent(fixture, 'demo'), new Date('2026-12-01T00:00:00Z'))

  test('emits a UTC VEVENT with escaped text', () => {
    expect(ics).toContain('BEGIN:VEVENT')
    expect(ics).toContain('DTSTART:20261210T100000Z')
    expect(ics).toContain('DTEND:20261210T120000Z')
    expect(ics).toContain('SUMMARY:Demo\\, event\\; one')
    expect(ics).toContain('LOCATION:1 Road — 1 Road\\, Singapore')
    expect(ics.endsWith('\r\n')).toBe(true)
  })

  test('falls back to a two hour block when end is missing', () => {
    const ev = normalizeEvent({ ...fixture, event: { ...fixture.event, end_at: null } }, 'demo')
    expect(toICS(ev)).toContain('DTEND:20261210T120000Z')
  })
})
