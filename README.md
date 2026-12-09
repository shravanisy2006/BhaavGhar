# BhaavGhar

**MandiSetu: Net Realization & Market Decision Engine**

> The headline mandi price is not what a farmer takes home.

Platforms like eNAM and Agmarknet show headline mandi prices. A smallholder deciding
where to sell also pays freight, loading and unloading (*hamali*), commission
(*adatiya*), mandi cess, and loses weight in transit. BhaavGhar subtracts all of that and
gives **one clear, defensible verdict**: where to sell, roughly how much you take home, and
when a higher headline price is actually a net-income trap.

Built solo for **PromptWars HackAegis, PS2: MANDISETU**.

---

## Design principles

| Principle | How it is enforced |
|---|---|
| **The LLM never does arithmetic** | Every rupee is computed by pure, unit-tested functions in `src/engine/`. Gemini only parses input and explains results. |
| **Verified vs estimated, always visible** | Market quotes carry `source`, `sourceKind`, `asOfDate`, and a freshness badge. Net realizations are labelled *estimates*. |
| **Every boundary is validated** | Zod schemas (`src/schemas/domain.ts`) guard forms, API bodies, Gemini output and live data. Unknown fields are rejected. |
| **Works offline, works without a key** | A bundled market snapshot means the demo never depends on an external API. With no Gemini key, rule-based fallbacks take over. |
| **No secrets in code** | Keys are read server-side from environment variables only (`src/lib/env.ts`), never sent to the browser. |

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript 6** (strict, `noUncheckedIndexedAccess`)
- **Tailwind CSS 4**, mobile-first
- **Zod 4** for schema validation
- **Vitest 5** for unit tests (with V8 coverage)
- **Google Gen AI SDK** (`@google/genai`), called from server routes only
- Security headers (CSP, `X-Frame-Options`, `Permissions-Policy`) in `next.config.ts`

One codebase, one `npm install`, one dev server.

## Project structure

```
src/
  app/            Next.js routes (pages + API routes)
    api/health/   Liveness check (capability flags only, no secrets)
  engine/         Pure decision logic: net realization, ranking, flip point
  data/           Market snapshot, distance matrix, defaults, freshness
  ai/             Gemini intent parser + explainer (schema-validated, with fallbacks)
  components/     Mobile-first UI components
  lib/            Server environment validation
  schemas/        Zod domain contracts shared by every layer
tests/            Vitest unit tests
```

## Getting started

Requires **Node.js 22.12+** (check with `node -v`).

```bash
npm install
cp .env.example .env.local      # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev                      # http://localhost:3000
```

The app runs fully without any keys. To enable Gemini, put your key in `.env.local`:

```
GEMINI_API_KEY=your-key-here
```

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and serve |
| `npm test` | Run all unit tests |
| `npm run test:coverage` | Tests with coverage report |
| `npm run typecheck` | TypeScript strict check |
| `npm run lint` | ESLint (Next.js + TypeScript rules) |
| `npm run check` | Typecheck + lint + test in one go |

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | No | Enables Gemini parsing and explanations |
| `GEMINI_MODEL` | No | Gemini model id (default `gemini-2.5-flash`) |
| `MARKET_DATA_MODE` | No | `snapshot` (default) or `live-with-fallback` |
| `DATA_GOV_IN_API_KEY` | No | Only for live Agmarknet data via data.gov.in |

## Build progress

- [x] Step 1: Stack and project setup
- [x] Step 2: Repository structure, config, security headers, domain schemas, tests
- [x] Step 3: Deterministic net-realization & flip-point engine
- [x] Step 4: Market data layer with provenance & staleness
- [ ] Step 5: Gemini intent parser & multilingual explainer
- [ ] Step 6: Verdict UI, sliders, local-offer check, voice input, share card
- [ ] Step 7: Final checks and full documentation

## How the engine decides

All rupee figures come from pure functions in `src/engine/`, never from the LLM.

For each mandi (the farmer takes the lot to market):

```
grade price  = min + position × (modal − min)        FAQ 1.0 · Average 0.6 · Below avg 0.25
sold qty     = quantity × (1 − transit shrinkage %)
gross        = grade price × sold qty
freight      = vehicles × (trip fixed cost + ₹/km × distance) × (your qtl ÷ load on truck)
take-home    = gross − commission % − cess % − hamali × quantity − freight
```

A local buyer's offer is simply offer × quantity (farm-gate, buyer collects).

Per-quintal deductions are itemized so that **headline − deductions = net** holds exactly,
which the tests check for every grade.

**Flip points.** For the winner and runner-up, the engine finds the value of each input at
which the runner-up would overtake, holding everything else fixed. Take-home is linear in
every cost assumption, so those thresholds are solved exactly. Lot size and shared-truck
pool size change the number of vehicles, so they are scanned in whole quintals. Example
from the tests: *Pune beats Latur only if freight drops below ₹30.16/km, or the lot (or a
shared truck) reaches 40 qtl.*

## Market data

| Piece | Where | Notes |
|---|---|---|
| Mandis | `src/data/mandis.ts` | Latur, Pune, Solapur, Akola, Nashik, Kolhapur APMCs |
| Origins + distances | `src/data/origins.ts` | 7 taluka towns; approximate road km to every mandi, bundled (no routing API) |
| Default costs | `src/data/defaults.ts` | Typical per-crop starting values for every slider; all editable |
| Snapshot | `src/data/snapshot.json` | 20 illustrative quotes, schema-validated at load |
| Live data (optional) | `src/data/agmarknet.ts` | data.gov.in Agmarknet daily prices, server-side only |

**Provenance.** Every quote carries `source`, `sourceKind` (`snapshot` / `live`), `mandiName`,
`gradeBasis`, `unit`, `minPrice`, `modalPrice`, `maxPrice` and `asOfDate`.

**Freshness** is counted in Indian calendar days: **Fresh** (0–1 days old), **Aging**
(2 days), **Stale** (more than 2 days). The snapshot is dated, so it honestly turns stale
over time rather than pretending to be current.

**Live mode with fallback.** With `MARKET_DATA_MODE=live-with-fallback` and a
`DATA_GOV_IN_API_KEY`, the server fetches today's Maharashtra quotes. Live quotes replace
snapshot quotes mandi by mandi, and each quote keeps its own source label. Any failure
(no key, timeout, HTTP error, malformed response, no matching records) falls back to the
snapshot and reports the reason; the API key never appears in logs or errors.

**Demo scenarios** (locked by `tests/data/demoScenarios.test.ts`):

- *50 qtl soybean from Ausa*: Pune shows ₹200/qtl more than Latur but pays ₹2,748 less in
  total. Pune would only win below ₹31.13/km freight or from a 65 qtl lot. A full shared
  truck (100 qtl) flips the verdict to Pune.
- *50 qtl tur from Ausa*: here the farther Pune market genuinely pays more, so the app
  says so.

## Honesty note

Net realizations are **estimates** built from reference prices and editable cost
assumptions. Actual prices depend on the day's arrivals, the buyer, and the real quality of
the lot. The bundled snapshot data is **illustrative demo data** in the Agmarknet format,
not official market records.

## License

MIT
