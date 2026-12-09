import { z } from "zod";
import { explainVerdict } from "@/ai/explainer";
import { getOrigin } from "@/data/origins";
import { classifyFreshness } from "@/data/freshness";
import { getMarketQuotes } from "@/data/marketData";
import { decide, NoMarketOptionsError } from "@/engine";
import { getGenerator } from "@/lib/ai";
import { getServerEnv } from "@/lib/env";
import { apiError, apiOk, readJsonBody } from "@/lib/http";
import { clientKey, RateLimiter } from "@/lib/rateLimit";
import { DecisionInputSchema, LanguageSchema } from "@/schemas/domain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z
  .object({
    input: DecisionInputSchema,
    language: LanguageSchema.default("en"),
    explain: z.boolean().default(true),
  })
  .strict();

const limiter = new RateLimiter(30, 60_000);

/**
 * POST { input, language } → verdict + explanation.
 * The server fetches market data and runs the engine itself; it never trusts
 * a verdict or prices sent by the client.
 */
export async function POST(request: Request) {
  if (!limiter.check(clientKey(request.headers))) return apiError("RATE_LIMITED");
  const body = await readJsonBody(request, BodySchema);
  if (!body.ok) return body.response;
  const { input, language, explain } = body.data;

  const origin = getOrigin(input.originId);
  if (!origin) return apiError("UNKNOWN_ORIGIN", ["input.originId"]);

  try {
    const env = getServerEnv();
    const market = await getMarketQuotes(input.commodity, {
      mode: env.MARKET_DATA_MODE,
      apiKey: env.DATA_GOV_IN_API_KEY,
    });
    const now = new Date();
    const verdict = decide(input, market.quotes, origin.distancesKm);
    const explanation = explain ? await explainVerdict(verdict, language, now, getGenerator()) : undefined;

    return apiOk({
      verdict,
      explanation,
      market: {
        origin: market.origin,
        fallbackReason: market.fallbackReason,
        freshness: Object.fromEntries(
          market.quotes.map((q) => [q.mandiId, classifyFreshness(q.asOfDate, now)] as const),
        ),
      },
    });
  } catch (error) {
    if (error instanceof NoMarketOptionsError) return apiError("NO_MARKET_DATA");
    return apiError("INTERNAL_ERROR");
  }
}
