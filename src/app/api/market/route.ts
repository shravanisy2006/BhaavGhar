import { API } from "@/config";
import { freshnessByMandi } from "@/data/freshness";
import { getMarketQuotes } from "@/data/marketData";
import { getServerEnv } from "@/lib/env";
import { apiError, apiOk } from "@/lib/http";
import { clientKey, RateLimiter } from "@/lib/rateLimit";
import { CommoditySchema } from "@/schemas/domain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const limiter = new RateLimiter(API.rateLimits.market, API.rateLimitWindowMs);

/** GET /api/market?commodity=soybean → reference quotes with provenance and freshness. */
export async function GET(request: Request) {
  if (!limiter.check(clientKey(request.headers))) return apiError("RATE_LIMITED");
  const commodity = CommoditySchema.safeParse(new URL(request.url).searchParams.get("commodity"));
  if (!commodity.success) return apiError("INVALID_REQUEST", ["commodity"]);

  try {
    const env = getServerEnv();
    const market = await getMarketQuotes(commodity.data, { mode: env.MARKET_DATA_MODE, apiKey: env.DATA_GOV_IN_API_KEY });
    const now = new Date();
    return apiOk({
      ...market,
      freshness: freshnessByMandi(market.quotes, now),
    });
  } catch {
    return apiError("INTERNAL_ERROR");
  }
}
