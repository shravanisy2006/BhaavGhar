"use client";

import { useEffect, useState } from "react";
import type { MarketDataResult } from "@/data/marketData";
import type { Commodity } from "@/schemas/domain";

/** Reference prices per crop, fetched the first time each crop is selected. */
export function useMarketData(initial: MarketDataResult, commodity: Commodity) {
  const [markets, setMarkets] = useState<Partial<Record<Commodity, MarketDataResult>>>({ [initial.commodity]: initial });
  const [failed, setFailed] = useState<Partial<Record<Commodity, boolean>>>({});

  useEffect(() => {
    if (markets[commodity]) return;
    const controller = new AbortController();
    fetch(`/api/market?commodity=${commodity}`, { signal: controller.signal })
      .then((r) => (r.ok ? (r.json() as Promise<MarketDataResult>) : Promise.reject(new Error(String(r.status)))))
      .then((data) => setMarkets((m) => ({ ...m, [data.commodity]: data })))
      .catch((e: unknown) => {
        if (!(e instanceof DOMException && e.name === "AbortError")) setFailed((m) => ({ ...m, [commodity]: true }));
      });
    return () => controller.abort();
  }, [commodity, markets]);

  return { market: markets[commodity], failed: failed[commodity] === true };
}
