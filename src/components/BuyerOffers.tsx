"use client";

import { EMPTY_BUYER, MAX_BUYERS, type BuyerDraft } from "@/lib/formState";
import { BuyerOfferSchema } from "@/schemas/domain";
import type { UiText } from "./i18n";

const INPUT =
  "min-h-12 w-full rounded-xl border border-line bg-cream/60 px-3 text-base outline-none transition-colors focus-visible:border-forest focus-visible:bg-card focus-visible:ring-2 focus-visible:ring-forest/25 aria-[invalid=true]:border-terracotta aria-[invalid=true]:bg-terracotta-soft";

const toNumber = (s: string) => (s.trim() === "" ? Number.NaN : Number(s.replace(/,/g, "")));

/** Which fields of a typed row the schema rejects (rows without a price are simply ignored). */
function rowErrors(b: BuyerDraft): Set<string> {
  if (b.offer.trim() === "") return new Set(b.name.trim() || b.cuts.trim() ? ["offerPerQtl"] : []);
  const r = BuyerOfferSchema.safeParse({
    name: b.name,
    offerPerQtl: toNumber(b.offer),
    deductionPerQtl: b.cuts.trim() === "" ? 0 : toNumber(b.cuts),
    payment: b.payment,
  });
  return new Set(r.success ? [] : r.error.issues.map((i) => String(i.path[0])));
}

interface Props {
  t: UiText;
  buyers: readonly BuyerDraft[];
  onChange: (buyers: BuyerDraft[]) => void;
}

/** Up to three farm-gate offers: name, ₹/qtl, the buyer's cuts, and when they pay. */
export function BuyerOffers({ t, buyers, onChange }: Props) {
  const rows = buyers.length ? buyers : [EMPTY_BUYER];
  const update = (i: number, patch: Partial<BuyerDraft>) => onChange(rows.map((b, j) => (j === i ? { ...b, ...patch } : b)));

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-sage">{t.buyersHint}</p>
      {rows.map((b, i) => {
        const errors = rowErrors(b);
        const id = `buyer-${i}`;
        return (
          <fieldset key={i} className="animate-rise-in rounded-2xl border border-line bg-cream/40 p-3">
            <legend className="px-1 text-sm font-bold">🤝 {b.name.trim() || t.buyerN(i + 1)}</legend>
            <div className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr]">
              <div className="flex flex-col gap-1">
                <label htmlFor={`${id}-name`} className="text-xs font-semibold text-sage">
                  {t.buyerName}
                </label>
                <input
                  id={`${id}-name`}
                  maxLength={40}
                  className={INPUT}
                  placeholder={t.buyerN(i + 1)}
                  value={b.name}
                  aria-invalid={errors.has("name")}
                  onChange={(e) => update(i, { name: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor={`${id}-offer`} className="text-xs font-semibold text-sage">
                  {t.buyerOffer} (₹{t.perQtl})
                </label>
                <input
                  id={`${id}-offer`}
                  inputMode="decimal"
                  className={INPUT}
                  placeholder="₹"
                  value={b.offer}
                  aria-invalid={errors.has("offerPerQtl")}
                  onChange={(e) => update(i, { offer: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor={`${id}-cuts`} className="text-xs font-semibold text-sage">
                  {t.buyerCuts} (₹{t.perQtl})
                </label>
                <input
                  id={`${id}-cuts`}
                  inputMode="decimal"
                  className={INPUT}
                  placeholder="0"
                  value={b.cuts}
                  aria-invalid={errors.has("deductionPerQtl")}
                  aria-describedby={`${id}-cuts-hint`}
                  onChange={(e) => update(i, { cuts: e.target.value })}
                />
              </div>
            </div>
            <p id={`${id}-cuts-hint`} className="mt-1 text-xs text-sage">
              {t.buyerCutsHint}
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <div role="radiogroup" aria-label={`${t.buyerN(i + 1)}: ${t.paysToday} / ${t.paysLater}`} className="flex gap-2">
                {(["today", "later"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={b.payment === p}
                    onClick={() => update(i, { payment: p })}
                    className={`min-h-10 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
                      b.payment === p ? (p === "today" ? "border-forest bg-forest text-cream" : "border-terracotta bg-terracotta text-white") : "border-line bg-card hover:border-sage"
                    }`}
                  >
                    {p === "today" ? `💵 ${t.paysToday}` : `⏳ ${t.paysLater}`}
                  </button>
                ))}
              </div>
              {rows.length > 1 ? (
                <button
                  type="button"
                  onClick={() => onChange(rows.filter((_, j) => j !== i))}
                  className="min-h-10 rounded-full px-3 text-sm font-semibold text-terracotta-ink hover:bg-terracotta-soft"
                >
                  ✕ {t.removeBuyer}
                </button>
              ) : null}
            </div>
            {errors.size ? <p className="mt-1 text-xs font-semibold text-terracotta-ink">{t.fixInputs}</p> : null}
          </fieldset>
        );
      })}
      {rows.length < MAX_BUYERS ? (
        <button
          type="button"
          onClick={() => onChange([...rows, EMPTY_BUYER])}
          className="min-h-11 rounded-xl border border-dashed border-sage/60 font-semibold hover:border-forest"
        >
          {t.addBuyer}
        </button>
      ) : null}
    </div>
  );
}
