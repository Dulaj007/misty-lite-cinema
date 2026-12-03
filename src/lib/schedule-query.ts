import { z } from "zod";
import { FORMATS, type ScreenFormat } from "@/lib/types";

export const scheduleQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  format: z.enum(FORMATS as [ScreenFormat, ...ScreenFormat[]]).optional(),
  limit: z.coerce.number().int().min(1).max(20).optional(),
});
