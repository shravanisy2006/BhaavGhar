import { z } from "zod";
import { API } from "@/config";
import { parseIntent } from "@/ai/intentParser";
import { MAX_USER_TEXT_LENGTH } from "@/ai/sanitize";
import { getGenerator } from "@/lib/ai";
import { apiError, apiOk, readJsonBody } from "@/lib/http";
import { clientKey, RateLimiter } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({ text: z.string().min(1).max(MAX_USER_TEXT_LENGTH * 2) }).strict();
const limiter = new RateLimiter(API.rateLimits.parse, API.rateLimitWindowMs);

/** POST { text } → structured fields for the farmer to confirm. Never computes prices. */
export async function POST(request: Request) {
  if (!limiter.check(clientKey(request.headers))) return apiError("RATE_LIMITED");
  const body = await readJsonBody(request, BodySchema);
  if (!body.ok) return body.response;

  try {
    return apiOk(await parseIntent(body.data.text, getGenerator()));
  } catch {
    return apiError("INTERNAL_ERROR");
  }
}
