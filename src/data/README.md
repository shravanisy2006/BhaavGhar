# data/

Market reference data with provenance.

- Bundled snapshot of mandi quotes (offline-safe, used for the demo)
- Origin → mandi distance matrix (precomputed, no live routing dependency)
- Default cost assumptions per commodity
- Freshness classification (`FRESH` / `AGING` / `STALE`) from `asOfDate`
- Optional live fetch from data.gov.in (Agmarknet format), validated and falling back to the snapshot

Every quote must validate against `MarketQuoteSchema` in `src/schemas/domain.ts`.
