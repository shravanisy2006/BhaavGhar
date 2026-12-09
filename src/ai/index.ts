// Client-safe AI-layer exports (no SDK, no secrets). The Gemini client lives in ./gemini (server-only).
export { explainVerdict, type ExplanationResult } from "./explainer";
export { buildVerdictFacts, COMMODITY_NAMES, type VerdictFacts } from "./facts";
export { parseIntent, type IntentResult } from "./intentParser";
export type { AiMethod, JsonGenerator } from "./llm";
export { collectAllowedNumbers, extractNumbers, ungroundedNumbers } from "./numberGuard";
export { detectLanguage, parseWithRules } from "./ruleParser";
export { MAX_USER_TEXT_LENGTH, normalizeDigits, sanitizeUserText } from "./sanitize";
export { cautionText, ExplanationSchema, templateExplanation, type Explanation } from "./templates";
