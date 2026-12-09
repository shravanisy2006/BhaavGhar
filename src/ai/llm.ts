/**
 * The only thing the AI layer needs from a model: given a system prompt, a
 * user prompt and a JSON schema, return raw JSON text. Gemini implements it in
 * production (gemini.ts); tests use a fake, so no test ever calls the network.
 */
export interface JsonGenerator {
  generateJson(request: {
    readonly system: string;
    readonly user: string;
    readonly jsonSchema: unknown;
    readonly temperature: number;
  }): Promise<string>;
}

export type AiMethod = "gemini" | "rules";
