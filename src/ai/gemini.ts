import "server-only";
import { GEMINI, TIMEOUTS } from "@/config";
import { GoogleGenAI } from "@google/genai";
import type { JsonGenerator } from "./llm";

export interface GeminiOptions {
  readonly apiKey: string;
  readonly model: string;
  readonly timeoutMs?: number;
}

/** Gemini-backed JsonGenerator. Structured JSON output only; no tools, no browsing. */
export function createGeminiGenerator({ apiKey, model, timeoutMs = TIMEOUTS.geminiMs }: GeminiOptions): JsonGenerator {
  const client = new GoogleGenAI({ apiKey });
  return {
    async generateJson({ system, user, jsonSchema, temperature }) {
      const response = await client.models.generateContent({
        model,
        contents: user,
        config: {
          systemInstruction: system,
          temperature,
          maxOutputTokens: GEMINI.maxOutputTokens,
          responseMimeType: "application/json",
          responseJsonSchema: jsonSchema,
          abortSignal: AbortSignal.timeout(timeoutMs),
        },
      });
      const text = response.text;
      if (!text) throw new Error("EMPTY_MODEL_RESPONSE");
      return text;
    },
  };
}
