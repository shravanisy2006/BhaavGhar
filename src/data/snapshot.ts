import { z } from "zod";
import { MarketQuoteSchema, type Commodity, type MarketQuote } from "@/schemas/domain";
import snapshotFile from "./snapshot.json";

const SnapshotFileSchema = z
  .object({
    snapshotId: z.string().min(1),
    description: z.string().min(1),
    quotes: z.array(MarketQuoteSchema).min(1),
  })
  .strict();

export type Snapshot = z.infer<typeof SnapshotFileSchema>;

let cached: Snapshot | undefined;

/**
 * The bundled, offline-safe market snapshot. It is validated against the same
 * schema as live data, so a bad edit to snapshot.json fails loudly (and in tests)
 * instead of producing wrong numbers.
 */
export function getSnapshot(): Snapshot {
  cached ??= SnapshotFileSchema.parse(snapshotFile);
  return cached;
}

export function snapshotQuotes(commodity: Commodity): MarketQuote[] {
  return getSnapshot().quotes.filter((q) => q.commodity === commodity);
}
