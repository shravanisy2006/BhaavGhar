import { defaultCosts, getOrigin, snapshotQuotes } from "@/data";
import type { JsonGenerator } from "@/ai";
import { decide } from "@/engine";
import type { Commodity } from "@/schemas/domain";

/** 10:00 IST on 9 Dec 2026: snapshot quotes dated 8 Dec are fresh. */
export const NOW = new Date("2026-12-09T04:30:00Z");

export function heroVerdict(extra: Record<string, unknown> = {}, commodity: Commodity = "soybean", originId = "ausa") {
  const origin = getOrigin(originId);
  if (!origin) throw new Error("bad origin");
  return decide(
    { commodity, quantityQtl: 50, originId, qualityGrade: "FAQ", costs: defaultCosts(commodity), ...extra },
    snapshotQuotes(commodity),
    origin.distancesKm,
  );
}

/** A fake model: returns canned text (or throws) and records what it was sent. */
export function fakeGenerator(reply: string | Error) {
  const calls: Parameters<JsonGenerator["generateJson"]>[0][] = [];
  const generator: JsonGenerator = {
    async generateJson(request) {
      calls.push(request);
      if (reply instanceof Error) throw reply;
      return reply;
    },
  };
  return { generator, calls };
}
