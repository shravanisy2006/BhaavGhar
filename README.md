# BhaavGhar

**MandiSetu: Net Realization & Market Decision Engine**

> The headline mandi price is not what a farmer takes home.

Built solo for **PromptWars HackAegis, PS2: MANDISETU**.

![BhaavGhar on desktop: Latur APMC recommended, Pune flagged as a price trap](docs/screenshots/desktop.png)

---

## The problem

Platforms like eNAM and Agmarknet show **headline mandi prices**. A smallholder choosing
where to sell also pays freight, loading and unloading (*hamali*), commission (*adatiya*),
mandi cess, and loses weight in transit. A mandi 300 km away that shows ₹200/qtl more can
easily pay **less** once the truck is paid for. Small lots make it worse, because a
truck costs the same whether it is full or not.

## What BhaavGhar does

It turns a price list into **one clear, defensible decision**:

- **Single verdict:** where to sell, the estimated net ₹/qtl, and the total in hand.
- **Trap reveal:** names any mandi whose higher advertised price actually pays less.
- **Local buyer counter-check:** take the adatiya's farm-gate offer, or the minimum to ask for.
- **Flip points:** exactly what would change the answer (*"Pune wins only if truck hire
  drops below ₹31.1/km, or your lot reaches 65 qtl"*).
- **Shared truck / FPO split:** pooling quintals splits the truck bill and can flip the verdict.
- **Live cost sliders:** freight, trip cost, truck size, hamali, commission, cess, transit
  loss. The verdict updates instantly.
- **Grade adjustment:** good, average/moist or below-average lots are priced within the
  day's min–modal band, clearly marked as the farmer's own estimate.
- **Voice or text, in English, हिंदी or मराठी**, with confirmation chips before anything is computed.
- **WhatsApp share card:** a plain-text summary with the date stamp and estimate disclaimer.

| The headline trap, on a phone | Marathi: moist onion from Niphad | A slider at its flip point |
|---|---|---|
| ![Headline trap verdict on mobile](docs/screenshots/mobile-trap.png) | ![Marathi verdict on mobile](docs/screenshots/mobile-marathi.png) | ![Freight slider pulsing at the flip point](docs/screenshots/flip-point.png) |

---

## Quick start

Requires **Node.js 22.12+** (`node -v`).

```bash
npm install
cp .env.example .env.local      # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev                      # http://localhost:3000
```

The app runs fully **without any API keys** (bundled market snapshot, rule-based parsing,
template explanations). To enable Gemini, set `GEMINI_API_KEY` in `.env.local`.

## 3-minute demo script

1. **The trap.** The page opens on the *Headline trap* scenario: 50 qtl soybean from Ausa. The verdict is **Latur APMC,
   ≈ ₹4,234/qtl**. Pune shows ₹200/qtl more but pays **₹2,749 less**, so it is flagged
   as a price trap.
2. **Why.** *Compare markets* opens on Pune: its ₹4,650 peels down through ₹284/qtl of truck cost to ₹4,179, below the dashed line of Latur's net.
   "What would change the answer" says Pune wins only below **₹31.1/km** truck hire, or from **65 qtl**.
3. **Flip point.** Drag *Truck hire* towards ₹31/km: the slider turns terracotta and pulses as it nears the flip point. Cross it and the verdict card pulses and flips to Pune. Then reset.
4. **Shared truck.** Open the *Shared truck / FPO* pill with 100 qtl: the bill is split, and Pune now pays more.
5. **Local offer.** Open *Adatiya offer* and enter 4150: "Too low. Ask for at least ₹4,234/qtl."
6. **Voice / Hindi.** In *Say it or type it*, say or type *"मेरे पास ५० क्विंटल सोयाबीन है, औसा से, व्यापारी का भाव 4150 है"*.
   The fields fill in immediately, chips confirm them, and the whole app switches to Hindi.
7. **Scenario pills.** Tap *Adatiya offer*, *Shared truck*, *Far mandi wins* and *Moist onion* in turn to show each story in one tap.
8. **Honesty.** Point at the badges: *Demo prices (illustrative)* and the freshness badge.
   Then *Rewrite with AI*: Gemini rewords the summary, but any number it invents is rejected.
9. **Share.** The WhatsApp card carries the verdict, date stamp and disclaimer.
10. **Counter-example.** The *Far mandi wins* pill (tur): from Ausa, the farther Pune market really does pay
   more, and the app says so. It is not biased towards the nearest mandi.

---

## Architecture

```mermaid
flowchart LR
  U[Farmer: voice / text / form] --> UI[Next.js UI<br/>src/components]
  UI -->|sentence| P[/POST /api/parse/]
  P --> S[sanitize] --> G1{Gemini?}
  G1 -->|yes| GP[Gemini JSON<br/>strict Zod schema]
  G1 -->|no / invalid| RP[Rule parser<br/>en / hi / mr]
  GP --> CH[Confirmation chips]
  RP --> CH
  UI -->|commodity| M[/GET /api/market/]
  M --> D[Data layer<br/>snapshot or live Agmarknet<br/>+ provenance + freshness]
  CH --> E[Deterministic engine<br/>src/engine, runs in browser]
  D --> E
  E --> V[Verdict, traps, local check,<br/>flip points]
  V --> T[Template explanation<br/>en / hi / mr]
  V -->|Explain with AI| X[/POST /api/decide/]
  X --> E2[Engine re-run on server] --> F[Facts sheet] --> G2[Gemini rephrase]
  G2 --> NG{Number guard}
  NG -->|all numbers grounded| OUT[AI explanation]
  NG -->|invented number| T
```

**Separation of concerns**

```
src/
  schemas/      Zod domain contracts shared by every layer (strict, no unknown fields)
  engine/       Pure, deterministic money logic: no I/O, no React, no LLM
  data/         Mandis, origins + distance matrix, default costs, snapshot, freshness, live fetch
  ai/           Sanitizer, rule parser, facts sheet, templates, number guard, Gemini adapter
  lib/          Env validation, HTTP helpers, rate limit, formatting, form state, scenarios, waterfall + flip-gauge helpers
  app/          Next.js page + API routes (parse, decide, market, health)
  components/   Mobile-first UI and animations; renders engine output, never computes rupees itself
tests/          175 Vitest unit tests (engine, data, AI, API routes, helpers)
```

The engine is plain TypeScript, so the **same code** runs in the browser (instant sliders) and
on the server (`/api/decide` recomputes everything and never trusts a client-sent verdict).

---

## How the engine decides

Every rupee comes from pure functions in `src/engine/`, never from the LLM.

For each mandi (the farmer takes the lot to market):

```
grade price  = min + position × (modal − min)        FAQ 1.0 · Average 0.6 · Below avg 0.25
sold qty     = quantity × (1 − transit shrinkage %)
gross        = grade price × sold qty
freight      = vehicles × (trip fixed cost + ₹/km × distance) × (your qtl ÷ load on truck)
take-home    = gross − commission % − cess % − hamali × quantity − freight
```

A local buyer's offer is offer × quantity (farm gate, the buyer collects).

Per-quintal deductions are itemized so that **headline − deductions = net** holds exactly,
which the tests check for every grade. Ties are broken deterministically (nearer, then by id).

**Flip points.** For the winner and the runner-up, the engine finds the value of each input
at which the runner-up would overtake, holding everything else fixed. Take-home is linear in
every cost assumption, so those thresholds are solved exactly. Lot size and shared-truck
size change the number of vehicles (a step function), so they are scanned in whole quintals.

## Market data

| Piece | Where | Notes |
|---|---|---|
| Mandis | `src/data/mandis.ts` | Latur, Pune, Solapur, Akola, Nashik, Kolhapur APMCs |
| Origins + distances | `src/data/origins.ts` | 8 taluka towns; approximate road km to every mandi, bundled (no routing API) |
| Default costs | `src/data/defaults.ts` | Typical per-crop starting values for every slider; all editable |
| Snapshot | `src/data/snapshot.json` | 20 illustrative quotes across 5 crops, schema-validated at load |
| Live data (optional) | `src/data/agmarknet.ts` | data.gov.in Agmarknet daily prices, server-side only |

- **Provenance.** Every quote carries `source`, `sourceKind` (`snapshot` / `live`),
  `mandiName`, `gradeBasis`, `unit` (₹/quintal), `minPrice`, `modalPrice`, `maxPrice`, `asOfDate`.
- **Freshness** in Indian calendar days: **Fresh** (0–1 days), **Aging** (2), **Stale** (more than 2),
  with a warning badge. The snapshot is dated, so it honestly turns stale over time.
- **Live with fallback.** With `MARKET_DATA_MODE=live-with-fallback` and a `DATA_GOV_IN_API_KEY`,
  live quotes replace snapshot quotes mandi by mandi, each keeping its own source label.
  Any failure (no key, timeout, HTTP error, malformed response, no matching records) falls
  back to the snapshot and reports why. The API key never appears in logs or errors.

## AI layer (Gemini) and guardrails

Gemini does exactly two jobs, and the app works fully without it.

| Job | With Gemini | Without a key, or if Gemini fails |
|---|---|---|
| Read a farmer's sentence into fields | `src/ai/intentParser.ts` | Rule parser (`src/ai/ruleParser.ts`) |
| Explain the verdict in plain language | `src/ai/explainer.ts` | Templates in en/hi/mr (`src/ai/templates.ts`) |

1. **No arithmetic by the model.** Engine results become a *facts sheet* of pre-formatted values; Gemini may only rephrase it.
2. **Number guard.** Every number in Gemini's text (Western or Devanagari digits) must already be in the facts sheet. One invented number rejects the whole answer.
3. **Strict schemas.** Gemini answers in JSON against a schema generated from Zod, then is re-validated with `.strict()` schemas. Extra fields (e.g. an injected `netPrice`) are rejected.
4. **Untrusted input.** Farmer text is normalized, stripped of control characters and angle brackets, length-capped, wrapped in `<farmer_message>` tags, and declared as data in the system prompt.
5. **Confirm before compute.** Parsed fields are shown as chips. Numbers the model inferred from words (पचास → 50) are flagged "check".
6. **The disclaimer is never AI-written.** The caution line (estimate, date, staleness, demo-data label) always comes from the template.

Default model: `gemini-3.6-flash` (configurable with `GEMINI_MODEL`).

## Design: warm, light, problem-first

An editorial, sunlit look rather than a SaaS dashboard: cream canvas (`#FAF8F3`), white and
parchment cards with 1px `#E5DEC9` borders, earth-charcoal ink (`#1A2218`), **harvest forest
green** (`#1E5631`) for the winning choice, **terracotta** (`#C85A17`, darkened to `#9E4210`
for small text contrast) for traps, costs and staleness, and **sage** (`#4A6352`) for metadata.
Serif display headings, tabular numbers.

**Layout: five blocks, nothing repeated.**

1. **Verdict** (top on phones): best market, estimated net ₹/qtl and total in hand, **one**
   line of gain (or the trap it beats), the local-offer answer if one was entered, and **one**
   flip-point line.
2. **What are you selling?** A *Say it or type it* bar (voice or text) fills the real form
   fields straight away. Then just **three steps**: crop, quantity (quintals), selling from.
   Quality/moisture, adatiya offer and shared truck sit behind *Optional* pills.
3. **Your costs:** three sliders (truck hire ₹/km, hamali ₹/qtl, commission & cess %), with
   trip cost, truck capacity and weight loss under *More cost settings*, plus *Reset defaults*.
   A slider glows and says so when it nears its flip point.
4. **Compare markets:** one list (reference price vs your net), and **one** breakdown chart
   for the selected market, with a dashed line at the best market's net.
5. **Summary to share:** *Reference market data* (min–max and modal, date, Fresh / Aging /
   Stale badge, source) kept apart from the *Estimated net realization* message, with
   WhatsApp, Copy and optional *Rewrite with AI*.

Top bar: BhaavGhar mark + *MANDISETU*, scenario pills (including **Headline trap**),
**EN / हिं / म**, and a data provenance pill.

**Background.** An original, hand-built SVG scene of farmers harvesting a field
(`HarvestBackdrop`), at about 9% visual weight, faded into the canvas with a radial vignette, so
text and cards stay fully legible. Decorative only: `aria-hidden`, no pointer events.

**Purposeful motion** (CSS only, no animation library):

| Motion | What it tells the farmer |
|---|---|
| Slow field drift, scroll parallax, and a shift when a scenario is picked | The scene is alive but never competes with the numbers |
| Breakdown bars peel away step by step, and glide when inputs change | Where the headline price goes, cost by cost |
| Count-up on the net price | The answer has been recalculated |
| Verdict card pulses when the winner changes | The answer flipped |
| Slider turns terracotta, pulses, and shows a marker near its flip point | "You're about to change the answer" |
| Listening ring and waveform on the mic button | Voice capture is on |

Every animation is disabled under `prefers-reduced-motion: reduce`.

Accessibility: large touch targets, labelled controls, radio-group semantics for pills,
`aria-live` verdict, text alternatives for every chart, contrast-checked colours.

---

## Security

| Area | Measure |
|---|---|
| Secrets | Read server-side only (`src/lib/env.ts`, `server-only`), validated with Zod; error messages name the variable, never its value. `.env*` is git- and docker-ignored. |
| Input validation | Every API body and query is validated with strict Zod schemas; unknown fields are rejected. The engine re-validates its own input. |
| Request limits | Bodies are capped at 8 KB **while streaming** (even without Content-Length); per-client rate limits on every API route. |
| Error handling | Responses carry an error code and field names only: no stack traces, no echoed values. |
| Prompt injection | Sanitized, delimited user text; strict output schemas; number guard; rules fallback. |
| Trust boundary | `/api/decide` fetches prices and runs the engine itself; it never accepts a client-sent verdict. |
| HTTP headers | CSP (`connect-src 'self'`, `frame-ancestors 'none'`), HSTS, X-Frame-Options, nosniff, Referrer-Policy, COOP, Permissions-Policy (microphone for our own origin only). |
| Dependencies | `npm audit` clean; CI fails on high-severity production advisories. |
| Container | Multi-stage image, runs as a non-root user, secrets injected at runtime. |

## Testing and quality

```bash
npm run check          # typecheck (strict) + ESLint + all unit tests
npm run test:coverage  # coverage report
```

- **175 unit tests**, about 99% line coverage of `engine`, `data`, `ai`, `lib` and `schemas`.
- **Engine:** hand-worked rupee calculations, the deduction identity for every grade, flip points
  verified by recomputing both sides, pooling, ties, purity.
- **Demo scenarios and scenario pills are locked by tests**, so a data edit cannot silently break the demo.
- **Form state is tested:** voice/text fills the real fields, and "still needed" comes from the form, never from the sentence alone.
- **Charts are tested too:** waterfall steps always land exactly on the engine's net; flip-gauge markers and proximity are checked.
- **AI:** a fake Gemini covers valid output, injected fields, invented numbers (including Devanagari
  digits), malformed JSON and model errors. No test calls the network.
- **API routes:** validation errors, oversized and streamed bodies, rate limiting, unknown origin,
  rejected client-sent verdicts.
- **CI:** GitHub Actions runs checks, coverage, audit and a production build on every push.

## Deployment (Google Cloud Run)

The repo includes a production `Dockerfile` (Next.js standalone output, non-root, port 8080).

```bash
# one-time: store the Gemini key as a secret
echo -n "YOUR_GEMINI_KEY" | gcloud secrets create gemini-api-key --data-file=-

# build and deploy from source
gcloud run deploy bhaavghar \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars MARKET_DATA_MODE=snapshot \
  --set-secrets GEMINI_API_KEY=gemini-api-key:latest
```

The Cloud Run service account needs the *Secret Manager Secret Accessor* role on the secret.
Without the secret, the app still runs in rules-only mode.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | No | Enables Gemini parsing and explanations |
| `GEMINI_MODEL` | No | Gemini model id (default `gemini-3.6-flash`) |
| `MARKET_DATA_MODE` | No | `snapshot` (default) or `live-with-fallback` |
| `DATA_GOV_IN_API_KEY` | No | Only for live Agmarknet data via data.gov.in |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build and serve |
| `npm test` / `npm run test:coverage` | Unit tests / with coverage |
| `npm run typecheck` / `npm run lint` | TypeScript strict check / ESLint |
| `npm run check` | All three in one go |

---

## Assumptions and limitations

- **Snapshot prices are illustrative demo data** in the Agmarknet format, not official records.
  Live mode uses the real data.gov.in feed, but was developed against its documented format
  without a live key, so verify it with your own key.
- **Distances are approximate** road kilometres, bundled for 8 origins and 6 mandis.
- **Cost defaults are typical figures, not official rates.** Commission, cess and hamali vary by
  market and crop, which is why every one is a slider.
- **Grade positioning** (FAQ = modal, average = 60%, below average = 25% of the min→modal band)
  is a transparent heuristic, not an assaying result.
- **Transit shrinkage** is a flat percentage per trip, not distance-scaled.
- **Rate limiting** is in-memory per instance; a multi-instance deployment would use a shared store.
- **Voice input** uses the browser's Web Speech API (best in Chrome/Edge, including Android);
  other browsers fall back to typing.
- **CSP** allows inline scripts, which Next.js needs without nonce-based rendering.

## Honesty note

Net realizations are **estimates** built from reference prices and editable cost assumptions.
Actual prices depend on the day's arrivals, the buyer, and the real quality of the lot.
BhaavGhar says so on every verdict and every shared message.

## License

MIT, © 2026 Shravani Yalagatti
