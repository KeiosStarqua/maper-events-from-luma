# AGENTS.md

## Domain

- Production: `import-luma.maper.taquangkhoi.com`
- Local: `http://localhost:3000`

Brand is **maper** (one "p"), matching `maper.app`. Do not "fix" it to "mapper" in copy.

## What this is

Demo web: paste a public Luma event URL → shows the event and exports JSON / iCal. Target consumer is the Maper "New event" form (name, place, start/end, description, categories, hosts).

No API key, no login, no Luma Plus. Data comes from the public endpoints lu.ma's own site calls:

- `GET https://api.lu.ma/url?url=<slug>` → `{ kind: 'event' | 'calendar' | ... , data }`
- `GET https://api.lu.ma/event/get?event_api_id=<evt-...>` → event payload
- `301` on `/url` means the slug redirects to a user page; reject with a message
- Calendar links are rejected: only event links are accepted

These endpoints are unofficial and rate-limited. Keep the 5-minute server-side cache in `src/lib/luma.functions.ts`; send a browser-like User-Agent.

## Stack

TanStack Start (React 19) + Vite 8 + TypeScript, run with Bun. No auth, no database, no external services.

```sh
bun install
bun run dev      # localhost:3000
bun test         # pure logic: URL parsing, normalize, ICS
bun run build
```

## Layout

- `src/lib/luma.ts` — parse link, normalize payload, build ICS. Pure, no network.
- `src/lib/luma.functions.ts` — `createServerFn` that fetches Luma (proxy + cache).
- `src/routes/index.tsx` — UI; auto-fetches on paste of a lu.ma/luma.com link.
- `src/lib/luma.test.ts` — tests for the pure layer.

## Export contract

`src/lib/luma.ts` `LumaExport` maps to the Maper form as: `name`, `location` (address/fullAddress/city/country/lat/lng), `startAt`/`endAt` (UTC ISO) + `timezone`, `description` (ProseMirror flattened to text), `categories`, `hosts`, plus tickets.

Caveat: when `location.mode === 'obfuscated'`, Luma hides the venue; only city and an approximate coordinate are available. Do not invent an address. `mode === 'shown'` has venue name, full address and exact coordinates.

Keep UI copy in Vietnamese.
