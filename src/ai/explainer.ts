import { z } from "zod";
import { EXPLANATION } from "@/config";
import type { Verdict } from "@/engine/types";
import type { Language } from "@/schemas/domain";
import { buildVerdictFacts } from "./facts";
import type { AiMethod, JsonGenerator } from "./llm";
import { ungroundedNumbers } from "./numberGuard";
import { cautionText, templateExplanation, type Explanation } from "./templates";

const LANGUAGE_NAMES: Readonly<Record<Language, string>> = { en: "English", hi: "Hindi", mr: "Marathi" };

const AiExplanationSchema = z
  .object({
    headline: z.string().trim().min(1).max(EXPLANATION.maxHeadlineLength),
    points: z.array(z.string().trim().min(1).max(EXPLANATION.maxPointLength)).min(1).max(EXPLANATION.maxPoints),
  })
  .strict();

const AI_JSON_SCHEMA = z.toJSONSchema(AiExplanationSchema);

function systemPrompt(language: Language): string {
  return `You explain a crop-selling decision to a smallholder farmer in warm, simple ${LANGUAGE_NAMES[language]}.
You are given FACTS as JSON. The decision and every number in it were calculated by a separate, audited engine.

Rules:
- Use ONLY the FACTS. Copy rupee amounts, quantities and dates exactly as written in FACTS.
- Never calculate, round, add, convert or invent any number. Do not count things. If a sentence would need a new number, leave it out.
- Say "estimated" or "about" for take-home amounts. Never promise a price.
- If "trap" is present, explain plainly why the higher advertised price pays less.
- Mention the flip points if present, and that the grade is the farmer's own estimate if gradeIsEstimated is true.
- Write a one-line headline and 2 to 4 short points. Write numbers with Western digits, as in FACTS.
Return only JSON matching the schema.`;
}

export interface ExplanationResult {
  readonly explanation: Explanation;
  readonly method: AiMethod;
  /** Set when Gemini's text was rejected and the template was used instead. */
  readonly rejectedReason?: "INVALID_OUTPUT" | "UNGROUNDED_NUMBERS" | "MODEL_ERROR";
}

/**
 * Explain a verdict in the farmer's language. Gemini may only rephrase the
 * engine's facts: any number in its text that is not in the facts rejects the
 * whole answer, and the deterministic template is used instead. The caution
 * line is always the template's own.
 */
export async function explainVerdict(
  verdict: Verdict,
  language: Language,
  now: Date,
  generator?: JsonGenerator,
): Promise<ExplanationResult> {
  const { facts, allowedNumbers } = buildVerdictFacts(verdict, language, now);
  const template = templateExplanation(facts);
  if (!generator) return { explanation: template, method: "rules" };

  let raw: string;
  try {
    raw = await generator.generateJson({
      system: systemPrompt(language),
      user: `FACTS:\n${JSON.stringify(facts, null, 2)}`,
      jsonSchema: AI_JSON_SCHEMA,
      temperature: 0.3,
    });
  } catch {
    return { explanation: template, method: "rules", rejectedReason: "MODEL_ERROR" };
  }

  let parsed: z.infer<typeof AiExplanationSchema>;
  try {
    const result = AiExplanationSchema.safeParse(JSON.parse(raw));
    if (!result.success) return { explanation: template, method: "rules", rejectedReason: "INVALID_OUTPUT" };
    parsed = result.data;
  } catch {
    return { explanation: template, method: "rules", rejectedReason: "INVALID_OUTPUT" };
  }

  const allText = [parsed.headline, ...parsed.points].join(" ");
  if (ungroundedNumbers(allText, allowedNumbers).length > 0) {
    return { explanation: template, method: "rules", rejectedReason: "UNGROUNDED_NUMBERS" };
  }

  return {
    explanation: { headline: parsed.headline, points: parsed.points, caution: cautionText(facts) },
    method: "gemini",
  };
}
