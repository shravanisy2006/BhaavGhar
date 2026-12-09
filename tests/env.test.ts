import { describe, expect, it } from "vitest";
import { parseServerEnv } from "@/lib/env";

describe("parseServerEnv", () => {
  it("applies safe defaults when nothing is configured", () => {
    const env = parseServerEnv({});
    expect(env.GEMINI_API_KEY).toBeUndefined();
    expect(env.MARKET_DATA_MODE).toBe("snapshot");
    expect(env.GEMINI_MODEL.length).toBeGreaterThan(0);
  });

  it("treats a blank API key as not configured", () => {
    expect(parseServerEnv({ GEMINI_API_KEY: "   " }).GEMINI_API_KEY).toBeUndefined();
  });

  it("rejects an unknown market data mode without echoing secret values", () => {
    const secret = "AIza-should-never-appear";
    expect(() => parseServerEnv({ MARKET_DATA_MODE: "yolo", GEMINI_API_KEY: secret })).toThrowError(
      /MARKET_DATA_MODE/,
    );
    try {
      parseServerEnv({ MARKET_DATA_MODE: "yolo", GEMINI_API_KEY: secret });
    } catch (e) {
      expect(String(e)).not.toContain(secret);
    }
  });
});
