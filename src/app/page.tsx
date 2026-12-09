import { BhaavGharApp } from "@/components/BhaavGharApp";
import { getMarketQuotes } from "@/data/marketData";
import { getServerEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const env = getServerEnv();
  const initialMarket = await getMarketQuotes("soybean", {
    mode: env.MARKET_DATA_MODE,
    apiKey: env.DATA_GOV_IN_API_KEY,
  });

  return (
    <main>
      <BhaavGharApp
        initialMarket={initialMarket}
        nowIso={new Date().toISOString()}
        aiAvailable={env.GEMINI_API_KEY !== undefined}
      />
    </main>
  );
}
