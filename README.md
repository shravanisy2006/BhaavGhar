# BhaavGhar

**MandiSetu: Net Realization & Market Decision Engine**

> The headline mandi price is not what a farmer takes home.

Built solo for **PromptWars HackAegis, PS2: MANDISETU**.

![BhaavGhar start page](docs/screenshots/start.png)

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
- **Vehicle fit:** small lots go in a tempo or mini truck instead of a half-empty truck; big
  lots mix a truck with a smaller vehicle. The cheapest mix is picked and shown ("1 truck + 1 tempo").
- **Several buyer offers:** up to three farm-gate offers (trader, adatiya, FPO, ginner), each with
  the buyer's own cuts (hamali, weighing, bags) and a **pays today / pays later** tag. The verdict
  says the minimum to ask for, cuts included, and warns before a "pays later" deal.
- **Busy mandi:** mark a mandi as "overnight queue" to add a driver waiting charge per vehicle.
- **Stale-price warning:** if the winning price is more than 2 days old, the verdict card says so in bold.
- **Voice or text, in English, हिंदी or मराठी**, with confirmation chips before anything is computed.
- **WhatsApp share card:** a plain-text summary with the date stamp and estimate disclaimer.

| 1. Your crop: picture cards + live calculation | 2. Best place to sell |
|---|---|
| ![Crop details with live calculation](docs/screenshots/details.png) | ![Result: Latur recommended, Pune flagged as a trap](docs/screenshots/result.png) |
| **3. Costs & ready-made message** | **On a phone, in Marathi** |
| ![Cost sliders and shareable message](docs/screenshots/costs.png) | ![Marathi details page on mobile](docs/screenshots/mobile-marathi.png) |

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

## ▶ Live demo (self-playing)

Press **"▶ Watch a live demo"** on the start page (or on the crop page). BhaavGhar then plays
itself in about 35 seconds, with captions in the active language (EN / हिं / म):

1. A farmer's sentence types itself into *Say it or type it*.
2. The **real parser** (`/api/parse`) fills the form and the live calculation appears.
3. The answer: best place, net ₹/qtl, and the Pune price trap.
4. On the costs page, truck hire slides down until the answer **flips** to Pune, then back.
5. The ready-made WhatsApp message.

Nothing is pre-recorded: every number is computed by the engine as it plays, and captions read
their figures from the live verdict. Tap anywhere to take over; "Try it yourself" ends on the
filled form. A test checks that the demo sentence parses completely in all three languages.

![Live demo steps](docs/screenshots/live-demo.png)

## 3-minute demo script

1. **Start page.** The farmer walks his row, picks, moves on. The saying sets the problem: *"The mandi tells you the price. Only the full account tells you the profit."* Tap the **soybean** card (or **Start**).
2. **Your crop.** Pick **soybean** from the crop pictures, tap **50** quintals, choose **Ausa**. The **live calculation** on the side already shows every mandi: reference price − costs = your net.
3. **Voice / Hindi.** In *Say it or type it*, say *"मेरे पास ५० क्विंटल सोयाबीन है, औसा से, व्यापारी का भाव 4150 है"*: the fields fill in and the app switches to Hindi.
4. **Show best place to sell.** **Latur APMC, ≈ ₹4,234/qtl.** Pune shows ₹200/qtl more but pays **₹2,749 less**, flagged as a trap. One flip line: Pune wins only below **₹31.1/km** truck hire.
5. **See costs & ready message.** Drag *Truck hire* towards ₹31/km: the slider glows near the flip point; cross it and the answer badge flips to Pune. *Where the money goes* peels Pune's ₹4,650 down to its net, below the dashed line of Latur's net.
6. **Ready-made message.** Reference market data (with date and Fresh / Aging / Stale badge) sits apart from the estimated message. Share on WhatsApp or copy. With a Gemini key, *Rewrite with AI* rewords it; any invented number is rejected.
7. **Examples.** The *Shared truck*, *Adatiya offer*, *Far mandi wins* and *Moist onion* pills each tell one story in one tap.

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
  config.ts     Every threshold in one place: cost limits, engine tuning, freshness days,
                rate limits, timeouts, slider ranges, demo pacing
  schemas/      Zod domain contracts shared by every layer (strict, no unknown fields)
  engine/       Pure, deterministic money logic: no I/O, no React, no LLM
  data/         Mandis, origins + distance matrix, default costs, snapshot, freshness, live fetch
  ai/           Sanitizer, rule parser, facts sheet, templates, number guard, Gemini adapter
  lib/          Env validation, HTTP helpers, rate limit, formatting, form state, scenarios,
                verdict readers (headline trap, reference date), waterfall + flip-gauge helpers
  i18n/         All on-screen words in en / hi / mr, crop names and the one option-naming rule
  app/          Next.js page + API routes (parse, decide, market, health)
  components/   Mobile-first UI; app/ hooks (steps, market data, live demo), steps/ pages;
                renders engine output, never computes rupees itself
tests/          Vitest behaviour tests (engine, data, AI, API routes, cross-layer consistency)
```

**One rule, one place.** Each limit lives in `src/config.ts` and the schema, flip-point search
and sliders all read it. Shared decisions (which trap to warn about, which date an answer is
"as of", how a buyer is named) are single functions used by the screens and the AI facts alike,
and `tests/consistency.test.ts` checks the layers still agree.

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
freight      = cheapest vehicle mix × (trip fee + ₹/km × distance) × (your qtl ÷ load on board)
waiting      = vehicles × waiting charge × (your qtl ÷ load)       only at a mandi marked busy
take-home    = gross − commission % − cess % − hamali × quantity − freight − waiting
```

Vehicles (priced from the truck sliders, so one slider moves all of them):

| Vehicle | Capacity | ₹/km | Trip fee |
|---|---|---|---|
| Tempo / pickup | 15 qtl | 45% of truck | 50% of truck |
| Mini truck | 40 qtl | 65% of truck | 75% of truck |
| Truck | truck capacity slider (100 qtl) | truck slider | trip fee slider |

The cheapest of "one vehicle type only" and "full trucks + one smaller type for the rest" is
used. With vehicle fit off (the engine's default for API callers), every load goes by truck,
exactly as before.

A buyer offer is (offer − buyer's cuts) × quantity, with no freight: the buyer collects.

```

```

Per-quintal deductions are itemized so that **headline − deductions = net** holds exactly,
which the tests check for every grade. Ties are broken deterministically (nearer, then by id).

**Flip points.** For the winner and the runner-up, the engine finds the value of each input
at which the runner-up would overtake, holding everything else fixed. Take-home is piecewise
linear in each cost (with a kink where a cheaper vehicle mix takes over), so the range is
sampled and the crossing nearest the current value is narrowed down by bisection: exact for
straight-line cases, and checked by recomputing both sides in the tests. Lot size and shared-truck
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

**Flow: one start page, then three short steps** (in the URL hash, so the phone's back button works):

0. **Start page:** what BhaavGhar is for, an original saying in the farmer's language, and an
   **animated field scene**: a farmer walks along a cotton row, bends to pick a boll and drops
   it in his basket (`FarmerScene.tsx`, pure CSS, a still pose under reduced motion). Below it,
   **five big crop cards**: tapping one opens the details page with that crop already selected.
   Plus **Start**, a three-step explainer and one-tap examples.
1. **Your crop:** *Say it or type it* (voice or text fills the real fields), then crop
   **picture cards**, quantity (quintals, with 10 / 25 / 50 / 100 shortcuts) and selling from.
   Quality, adatiya offer and shared truck sit behind *Optional* pills. A **live calculation**
   table at the side shows every mandi as reference price − costs = net. One button:
   **Show best place to sell**.
2. **Best place:** the verdict card (net ₹/qtl, total in hand, the trap it beats, the local-offer
   answer, one flip line) next to **How every market compares**.
3. **Costs & message:** three cost sliders (+ *More cost settings*), *Where the money goes*
   breakdown, and beside it the **ready-made message** with reference data kept apart from
   the estimate, WhatsApp and Copy. A live badge shows the answer as costs change.

The farmer animation, crop pictures and background scene are original SVG illustrations drawn for this project.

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
| Input validation | Every API body and query is validated with strict Zod schemas; unknown fields are rejected. The engine re-validates its own input. Buyer names allow only letters (any script), digits, spaces and `. ' & -`, max 40 characters, because they can reach the AI explainer. |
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

- **Tests check behaviour, not numbers copied from the output.** A flip point is tested by moving
  the input just past it and seeing the answer change; a break-even offer by offering ₹1 less and ₹1 more.
- **Engine:** hand-worked rupee calculations, the deduction identity for every grade, flip points
  verified by recomputing both sides, pooling, ties, purity.
- **Demo stories are checked as behaviour**, so a data edit cannot silently break what the demo claims.
- **Cross-layer consistency:** schema limits, flip-search ranges, sliders and defaults agree; every
  language has every text key; every crop from every village gets a full answer.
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

- **Payment timing is a label** the farmer sets from what the buyer said; it does not change
  the maths, and the app reminds farmers that terms vary by mandi and buyer.
- **Vehicle sizes and rate factors are typical assumptions**, scaled from the truck sliders.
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
