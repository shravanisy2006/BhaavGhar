import { beforeEach, describe, expect, it, vi } from "vitest";

const generateContent = vi.fn();
vi.mock("@google/genai", () => ({
  GoogleGenAI: vi.fn(function GoogleGenAI() {
    return { models: { generateContent } };
  }),
}));

const { createGeminiGenerator } = await import("@/ai/gemini");

beforeEach(() => generateContent.mockReset());

describe("createGeminiGenerator", () => {
  it("requests structured JSON with a schema, a system prompt and a timeout", async () => {
    generateContent.mockResolvedValue({ text: '{"commodity":"tur"}' });
    const gen = createGeminiGenerator({ apiKey: "k", model: "gemini-test" });
    const schema = { type: "object" };
    const out = await gen.generateJson({ system: "SYS", user: "USER", jsonSchema: schema, temperature: 0 });

    expect(out).toBe('{"commodity":"tur"}');
    const [request] = generateContent.mock.calls[0] ?? [];
    expect(request).toMatchObject({
      model: "gemini-test",
      contents: "USER",
      config: {
        systemInstruction: "SYS",
        temperature: 0,
        responseMimeType: "application/json",
        responseJsonSchema: schema,
      },
    });
    expect(request.config.abortSignal).toBeInstanceOf(AbortSignal);
    expect(request.config.tools).toBeUndefined();
  });

  it("treats an empty response as an error", async () => {
    generateContent.mockResolvedValue({ text: undefined });
    const gen = createGeminiGenerator({ apiKey: "k", model: "m" });
    await expect(gen.generateJson({ system: "", user: "", jsonSchema: {}, temperature: 0 })).rejects.toThrow();
  });
});
