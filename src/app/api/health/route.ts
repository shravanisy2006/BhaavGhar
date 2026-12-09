import { NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

/** Liveness check. Reports capability flags only, never secret values. */
export function GET() {
  const env = getServerEnv();
  return NextResponse.json({
    status: "ok",
    geminiConfigured: env.GEMINI_API_KEY !== undefined,
    marketDataMode: env.MARKET_DATA_MODE,
  });
}
