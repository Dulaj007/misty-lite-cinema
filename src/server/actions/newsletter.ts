"use server";

import "server-only";
import { newsletterSchema, type ActionResult } from "@/lib/schemas";

/**
 * Phase 1: validates only. Phase 2 persists the opt-in (email, timestamp, source) to Postgres.
 * Consent is explicit and separate from any sign-in (spec section 11).
 */
export async function subscribeNewsletter(input: unknown): Promise<ActionResult> {
  const parsed = newsletterSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  // TODO(phase 2): upsert marketing opt-in with marketingOptInAt = now().
  return { ok: true, data: undefined };
}
