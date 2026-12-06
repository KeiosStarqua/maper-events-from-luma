export type LumaExport = {
  id: string;
  name: string;
  url: string;
  startAt: string;
  endAt: string | null;
  timezone: string;
  location: {
    type: string;
    mode: string | null;
    address: string | null;
    fullAddress: string | null;
    city: string | null;
    country: string | null;
    countryCode: string | null;
    latitude: number | null;
    longitude: number | null;
  };
  hosts: {
    name: string;
    username: string | null;
    bio: string | null;
    avatarUrl: string | null;
    linkedin: string | null;
    twitter: string | null;
    instagram: string | null;
    website: string | null;
  }[];
  calendar: { id: string; name: string | null; url: string | null } | null;
  coverUrl: string | null;
  description: string;
  tickets: {
    name: string;
    price: number | null;
    currency: string | null;
    isFree: boolean;
    spotsRemaining: number | null;
  }[];
  isFree: boolean;
  soldOut: boolean;
  guestCount: number | null;
  categories: string[];
};

/** Extracts the event payload Luma embeds in its event page (`__NEXT_DATA__`). */
export function parseLumaHtml(html: string): any | null {
  const match = /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/.exec(html)
  if (!match) return null
  try {
    const data = JSON.parse(match[1])?.props?.pageProps?.initialData?.data
    return data?.event ? data : null
  } catch {
    return null
  }
}

/** Accepts a lu.ma/luma.com URL or a bare slug, returns the URL slug. */
export function parseLumaInput(input: string): string {
  const raw = input.trim();
  if (!raw) throw new Error('Nhập link Luma trước đã.');

  let slug = raw;
  if (/^https?:\/\//i.test(raw)) {
    let u: URL;
    try {
      u = new URL(raw);
    } catch {
      throw new Error('Link không hợp lệ.');
    }
    if (!/(^|\.)(lu\.ma|luma\.com)$/i.test(u.hostname)) {
      throw new Error('Chỉ hỗ trợ link lu.ma hoặc luma.com.');
    }
    slug = u.pathname.split('/').filter(Boolean).pop() ?? '';
  }

  slug = slug.replace(/[?#].*$/, '');
  if (!/^[A-Za-z0-9_-]+$/.test(slug)) throw new Error('Link không hợp lệ.');
  return slug;
}

/** Flattens a ProseMirror doc into plain text. */
export function proseToText(node: any): string {
  if (!node) return '';
  if (typeof node === 'string') return node;
  const text: string = typeof node.text === 'string' ? node.text : '';
  const children: string = Array.isArray(node.content) ? node.content.map(proseToText).join('') : '';
  const block = node.type === 'paragraph' || node.type === 'heading' ? '\n' : '';
  return text + children + block;
}

function money(cents: number | null): number | null {
  return typeof cents === 'number' ? cents : null;
}

export function normalizeEvent(data: any, slug: string): LumaExport {
  const event = data.event ?? {};
  const geo = event.geo_address_info ?? {};
  const coordinate = event.coordinate ?? geo.place_coordinate ?? {};

  const tickets = (Array.isArray(data.ticket_types) ? data.ticket_types : [])
    .filter((t: any) => !t.is_hidden)
    .map((t: any) => {
      const price = t.type === 'free' ? 0 : money(t.cents ?? t.min_cents);
      return {
        name: t.name ?? 'Vé',
        price,
        currency: t.currency ? String(t.currency).toUpperCase() : null,
        isFree: price === 0,
        spotsRemaining: typeof t.spots_remaining === 'number' ? t.spots_remaining : null,
      };
    });

  const description =
    (typeof data.description === 'string' && data.description.trim()) ||
    proseToText(data.description_mirror)
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

  return {
    id: event.api_id ?? data.api_id ?? '',
    name: event.name ?? '',
    url: event.url ? `https://lu.ma/${event.url}` : `https://lu.ma/${slug}`,
    startAt: event.start_at ?? data.start_at ?? '',
    endAt: event.end_at ?? data.end_at ?? null,
    timezone: event.timezone ?? 'UTC',
    location: {
      type: event.location_type ?? 'offline',
      mode: geo.mode ?? null,
      address: geo.address ?? null,
      fullAddress: geo.full_address ?? null,
      city: geo.city ?? geo.city_state ?? null,
      country: geo.country ?? null,
      countryCode: geo.country_code ?? null,
      latitude: typeof coordinate.latitude === 'number' ? coordinate.latitude : null,
      longitude: typeof coordinate.longitude === 'number' ? coordinate.longitude : null,
    },
    hosts: (Array.isArray(data.hosts) ? data.hosts : []).map((h: any) => ({
      name: h.name ?? [h.first_name, h.last_name].filter(Boolean).join(' '),
      username: h.username ?? null,
      bio: h.bio_short ?? null,
      avatarUrl: h.avatar_url ?? null,
      linkedin: h.linkedin_handle ?? null,
      twitter: h.twitter_handle ?? null,
      instagram: h.instagram_handle ?? null,
      website: h.website ?? null,
    })),
    calendar: data.calendar
      ? {
          id: data.calendar.api_id ?? '',
          name: data.calendar.name ?? null,
          url: data.calendar.url ? `https://lu.ma/${data.calendar.url}` : null,
        }
      : null,
    coverUrl: data.cover_image?.url ?? event.cover_url ?? null,
    description,
    tickets,
    isFree: tickets.length > 0 && tickets.every((t: { isFree: boolean }) => t.isFree),
    soldOut: Boolean(data.sold_out),
    guestCount: typeof data.guest_count === 'number' ? data.guest_count : null,
    categories: (Array.isArray(data.categories) ? data.categories : [])
      .map((c: any) => c.name)
      .filter(Boolean),
  };
}

function icsEscape(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function icsDate(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

/** RFC 5545 line folding. */
function fold(line: string): string {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 73) {
    out.push(rest.slice(0, 73));
    rest = ' ' + rest.slice(73);
  }
  out.push(rest);
  return out.join('\r\n');
}

export function toICS(ev: LumaExport, now = new Date()): string {
  const start = ev.startAt ? new Date(ev.startAt) : now;
  const end = ev.endAt ? new Date(ev.endAt) : new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const location = [ev.location.address, ev.location.fullAddress].filter(Boolean).join(' — ');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//maper-events-from-luma//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${ev.id || ev.url}@lu.ma`,
    `DTSTAMP:${icsDate(now.toISOString())}`,
    `DTSTART:${icsDate(start.toISOString())}`,
    `DTEND:${icsDate(end.toISOString())}`,
    `SUMMARY:${icsEscape(ev.name)}`,
    `URL:${ev.url}`,
    ...(location ? [`LOCATION:${icsEscape(location)}`] : []),
    ...(ev.description ? [`DESCRIPTION:${icsEscape(ev.description)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}
