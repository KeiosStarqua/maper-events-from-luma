# AGENTS.md

## Domain

- Production: `import-luma.maper.taquangkhoi.com`
- Local: `http://localhost:3000`

Brand is **maper** (one "p"), matching `maper.app`. Do not "fix" it to "mapper" in copy.

## What this is

Demo web: paste a public Luma event URL → shows the event and exports JSON / iCal. Target consumer is the Maper "New event" form (name, place, start/end, description, categories, hosts).

Product name is **LumaKit**, npm package `lumakit` (not published yet); the GitHub repo keeps the name `maper-events-from-luma`.

No API key, no login, no Luma Plus. Source is the public event page: Luma embeds the full payload in `<script id="__NEXT_DATA__">` → `props.pageProps.initialData.data`, which `parseLumaHtml()` extracts. Calendar and user links are rejected: only event links are accepted.

## Never fetch Luma from a server

Hard rule. All Luma access happens in the visitor's browser (`src/lib/luma.fetch.ts`), never in a server function, route loader, worker, or build step:

- Luma sends no CORS headers, so a browser cannot read the page directly.
- Luma blocks datacenter/Cloudflare egress with 403/429, so a server fetch — from the Worker or anywhere else — fails for production traffic.

So the browser fetches `https://r.jina.ai/<event page>` with `x-respond-with: html`, which is CORS-open and returns Luma's raw HTML, then `parseLumaHtml()` + `normalizeEvent()` run locally. The 5-minute cache in `src/lib/luma.fetch.ts` is per-tab, in memory.

Consequence: the deployed Worker only serves the built site. There is no `createServerFn` and no `api.lu.ma` fallback; do not add them back. Jina's free tier allows ~20 requests/minute per IP.

## Stack

TanStack Start (React 19) + Vite 8 + TypeScript, run with Bun. Styling: Tailwind CSS v4 via `@tailwindcss/vite`; colors and spacing follow `DESIGN.md` (maper.app palette). No auth, no database, no external services.

```sh
bun install
bun run dev      # localhost:3000
bun test         # pure logic: URL parsing, normalize, ICS
bun run build
```

**Never start the dev server ourselves** (including `bun run dev`, `vite dev`, or background copies). The user starts it when they want it. Verification is done with `bun test`, `tsc`, and `bun run build` only.

## Layout

- `src/lib/luma.ts` — parse link, parse the HTML payload, normalize, build ICS. Pure, no network.
- `src/lib/luma.fetch.ts` — browser-side fetch of the event page through r.jina.ai, in-memory cache.
- `src/lib/index.ts` — public entry of the published package (the root package is also the npm package; `bun run build:lib` emits `dist/lib` ESM + `.d.ts`, `files` whitelists only that).
- `src/routes/index.tsx` — UI; auto-fetches on paste of a lu.ma/luma.com link.
- `src/lib/luma.test.ts` — tests for the pure layer.

## Export contract

`src/lib/luma.ts` `LumaExport` maps to the Maper form as: `name`, `location` (address/fullAddress/city/country/lat/lng), `startAt`/`endAt` (UTC ISO) + `timezone`, `description` (ProseMirror flattened to text), `categories`, `hosts`, plus tickets.

Caveat: when `location.mode === 'obfuscated'`, Luma hides the venue; only city and an approximate coordinate are available. Do not invent an address. `mode === 'shown'` has venue name, full address and exact coordinates.

Keep UI copy in Vietnamese.
