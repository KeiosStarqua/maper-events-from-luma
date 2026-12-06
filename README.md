# LumaKit

<div align="center">

**Luma events, made programmable.**

Turn public Luma event pages into structured, portable data — JSON and iCalendar — entirely in the browser.

*The unofficial developer toolkit for Luma.*

[![Live demo](https://img.shields.io/badge/live_demo-import--luma.maper.taquangkhoi.com-2E50EC?style=flat-square)](https://import-luma.maper.taquangkhoi.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Bun](https://img.shields.io/badge/Bun-1.4-000000?style=flat-square&logo=bun&logoColor=white)](https://bun.sh/)
[![License: MIT](https://img.shields.io/badge/license-MIT-2E50EC?style=flat-square)](LICENSE)

**[Open the live demo →](https://import-luma.maper.taquangkhoi.com/)**

<img src="docs/preview-desktop.png" alt="LumaKit — extract a Luma event and export JSON or iCal" width="78%" />
<img src="docs/preview-mobile.png" alt="LumaKit on mobile" width="19%" />

</div>

## Why LumaKit

Event data should be easy to access, integrate, and reuse.

LumaKit bridges the gap between public event pages and developer-friendly formats, without an authenticated API integration. Paste a link, get a normalized event object, export it anywhere.

TypeScript-first · Lightweight · Unofficial

## Features

| | |
|---|---|
| **Instant extraction** | Paste a public Luma event URL — it fetches and parses immediately. |
| **Structured JSON** | A stable, normalized `LumaExport` object for your own applications. |
| **Calendar export** | Standards-compliant iCalendar, one click. |
| **Browser-based** | No backend for data: extraction runs in the visitor's browser. |
| **Lightweight caching** | Five-minute in-memory cache per tab, so re-checks stay cheap. |
| **Developer-friendly** | Extraction, normalization, and export are separate, tested modules. |

## How it works

1. Paste a public Luma event URL.
2. The browser retrieves the event page through a CORS-compatible proxy.
3. The embedded payload (`__NEXT_DATA__` → `props.pageProps.initialData.data`) is extracted and normalized.
4. Export as JSON or iCalendar.

```mermaid
flowchart LR
  UI["Browser UI<br/>routes/index.tsx"] -->|event URL| F["luma.fetch.ts<br/>fetch + 5 min cache"]
  F -->|HTTPS| P["r.jina.ai<br/>CORS proxy"]
  P -->|request| L["lu.ma event page"]
  L -->|HTML| P
  P -->|HTML| F
  F -->|HTML string| X["luma.ts<br/>parseLumaHtml"]
  X -->|payload| N["normalizeEvent"]
  N -->|LumaExport| J["JSON"]
  N -->|LumaExport| I["toICS"]
  J --> E["Export panel"]
  I --> E
```

Luma sends no CORS headers and blocks datacenter egress, so a server-side fetch fails for production traffic. Keeping the request in the browser — behind a CORS-open proxy — is what makes the tool work without an API key.

## Getting started

```sh
bun install
bun run dev        # http://localhost:3000
```

```sh
bun test           # unit tests: parsing, normalization, ICS
bun run build      # production build
bun run deploy     # build + deploy to Cloudflare Workers
```

## Install

The package name `lumakit` is reserved; the first npm release is pending. Until then, build the library locally:

```sh
bun run build:lib   # -> dist/lib (ESM + .d.ts)
```

```ts
import { fetchLumaEvent } from 'lumakit'

const { event, ics } = await fetchLumaEvent('https://lu.ma/my-event')
```

`fetchLumaEvent` runs in the browser (it goes through the proxy and caches for five minutes). For server-side or custom pipelines, use the pure functions:

```ts
import { normalizeEvent, parseLumaHtml, parseLumaInput, toICS } from 'lumakit'

const slug = parseLumaInput('https://lu.ma/my-event')
const payload = parseLumaHtml(html)          // HTML of the Luma event page
const event = normalizeEvent(payload, slug)  // -> LumaExport
const ics = toICS(event)
```

## Architecture

Network access, parsing, normalization, and presentation are independent modules.

| Module | Responsibility |
|---|---|
| `src/lib/luma.ts` | Parsing, normalization, and calendar generation. Pure, no network. |
| `src/lib/luma.fetch.ts` | Browser-side retrieval and caching. |
| `src/lib/index.ts` | Public entry point of the package. |
| `src/routes/index.tsx` | User interface. |
| `src/lib/luma.test.ts` | Unit tests for the pure layer. |

Stack: TanStack Start (React 19), Vite 8, Tailwind CSS v4, TypeScript, Bun. The Cloudflare Worker only serves the built site.

<details>
<summary><b>API surface</b></summary>

| Export | Purpose |
|---|---|
| `parseLumaInput(input)` | Accepts a `lu.ma` / `luma.com` URL or bare slug, returns the event slug. |
| `parseLumaHtml(html)` | Extracts the embedded Luma payload from page HTML. |
| `normalizeEvent(payload, slug)` | Maps the payload to `LumaExport`. |
| `toICS(event)` | Builds an iCalendar document. |
| `proseToText(node)` | Flattens Luma's ProseMirror description to plain text. |
| `fetchLumaEvent(input)` | Browser-only: fetch + parse + cache, returns `{ event, ics }`. |

</details>

## Roadmap

- A class-based client — `new Luma().events.get(url)` — alongside today's functional API.
- Calendar-wide extraction (multi-event pages).
- First npm release of `lumakit`.

## Current scope

- Individual public event URLs only. Calendar and user links are rejected with a message.
- Network requests rely on a third-party proxy and inherit its availability and rate limits (~20 requests/minute per IP).
- Obfuscated venues stay obfuscated: Luma only exposes the city and an approximate coordinate.
- The event payload is unofficial and can change without notice.
- Review Luma's terms before any commercial integration.

## A little dedication

> **A gift for Felix.**
>
> Made for [maper.app](https://maper.app). Built with curiosity, crafted with care.

## License

[MIT](LICENSE)
