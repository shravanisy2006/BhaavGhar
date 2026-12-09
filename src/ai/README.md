# ai/

Gemini integration, restricted to two jobs:

1. Parsing a farmer's sentence (English / Hindi / Marathi) into `ParsedIntentSchema`
2. Explaining and translating a verdict the engine already computed

Rules: Gemini never does arithmetic, output is schema-validated, user text is treated
as untrusted data, and everything works without an API key (rule-based fallback).
