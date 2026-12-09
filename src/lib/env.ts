import "server-only";
import { z } from "zod";

/**
 * Server-side environment, validated once at startup.
 * Secrets live only here; nothing in this module is ever sent to the browser.
 */
const EnvSchema = z.object({
  GEMINI_API_KEY: z.string().trim().optional().transform((v) => (v ? v : undefined)),
  GEMINI_MODEL: z.string().trim().min(1).default("gemini-3.6-flash"),
  MARKET_DATA_MODE: z.enum(["snapshot", "live-with-fallback"]).default("snapshot"),
  DATA_GOV_IN_API_KEY: z.string().trim().optional().transform((v) => (v ? v : undefined)),
});

export type ServerEnv = z.infer<typeof EnvSchema>;

export function parseServerEnv(source: Record<string, string | undefined>): ServerEnv {
  const result = EnvSchema.safeParse(source);
  if (!result.success) {
    // Report which variable is wrong, never its value.
    const fields = result.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Invalid server environment configuration: ${fields}`);
  }
  return result.data;
}

let cached: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  cached ??= parseServerEnv(process.env);
  return cached;
}
