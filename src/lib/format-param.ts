import { FORMAT_SLUGS, type ScreenFormat } from "@/lib/types";

/** "imax" | "dolby-atmos" | "IMAX" -> ScreenFormat | null */
export function parseFormatParam(
  value: string | string[] | undefined | null,
): ScreenFormat | null {
  const v = (Array.isArray(value) ? value[0] : value)?.toLowerCase().replace("_", "-");
  if (!v) return null;
  const hit = (Object.entries(FORMAT_SLUGS) as [ScreenFormat, string][]).find(
    ([, slug]) => slug === v,
  );
  return hit?.[0] ?? null;
}
