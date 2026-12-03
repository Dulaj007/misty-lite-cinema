import { z } from "zod";

export const newsletterSchema = z.object({
  email: z.email("Enter a valid email address"),
  consent: z.literal(true, { error: "Please tick the box to subscribe" }),
});
export type NewsletterInput = z.infer<typeof newsletterSchema>;

export type ActionResult<T = undefined> =
  { ok: true; data: T } | { ok: false; error: string };
