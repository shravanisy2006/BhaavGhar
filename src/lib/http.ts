import { NextResponse } from "next/server";
import { LIMITS } from "@/config";
import type { z } from "zod";

export const MAX_BODY_BYTES = LIMITS.maxBodyBytes;

export type ApiErrorCode =
  | "BODY_TOO_LARGE"
  | "INVALID_JSON"
  | "INVALID_REQUEST"
  | "UNKNOWN_ORIGIN"
  | "NO_MARKET_DATA"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

const STATUS: Readonly<Record<ApiErrorCode, number>> = {
  BODY_TOO_LARGE: 413,
  INVALID_JSON: 400,
  INVALID_REQUEST: 400,
  UNKNOWN_ORIGIN: 400,
  NO_MARKET_DATA: 404,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
};

/** Error responses carry a code and, for validation errors, field paths only: never stack traces or internals. */
export function apiError(code: ApiErrorCode, fields?: readonly string[]): NextResponse {
  return NextResponse.json(
    { error: code, ...(fields?.length ? { fields } : {}) },
    { status: STATUS[code], headers: { "cache-control": "no-store" } },
  );
}

export function apiOk(body: unknown): NextResponse {
  return NextResponse.json(body, { headers: { "cache-control": "no-store" } });
}

type BodyResult<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

/**
 * Read the body as UTF-8 text, stopping as soon as it exceeds `limit` bytes.
 * Returns null when too large. Never buffers more than the limit, even when
 * the client omits or lies about Content-Length.
 */
export async function readBodyWithLimit(request: Request, limit: number): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

/** Read a JSON body with a hard size cap, then validate it against a schema. */
export async function readJsonBody<T>(request: Request, schema: z.ZodType<T>): Promise<BodyResult<T>> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) return { ok: false, response: apiError("BODY_TOO_LARGE") };

  let text: string | null;
  try {
    text = await readBodyWithLimit(request, MAX_BODY_BYTES);
  } catch {
    return { ok: false, response: apiError("INVALID_JSON") };
  }
  if (text === null) return { ok: false, response: apiError("BODY_TOO_LARGE") };

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, response: apiError("INVALID_JSON") };
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => i.path.join(".") || "(root)"))];
    return { ok: false, response: apiError("INVALID_REQUEST", fields) };
  }
  return { ok: true, data: parsed.data };
}
