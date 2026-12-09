import "server-only";
import { createGeminiGenerator } from "@/ai/gemini";
import type { JsonGenerator } from "@/ai/llm";
import { getServerEnv } from "./env";

let cached: JsonGenerator | null | undefined;

/** The configured Gemini generator, or undefined when no key is set (rules-only mode). */
export function getGenerator(): JsonGenerator | undefined {
  if (cached === undefined) {
    const env = getServerEnv();
    cached = env.GEMINI_API_KEY ? createGeminiGenerator({ apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL }) : null;
  }
  return cached ?? undefined;
}
