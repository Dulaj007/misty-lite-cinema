import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * The Misty Lite mark: a warm projector-light disc with mist drifting through its lower half.
 * Pure SVG, so it stays crisp at any size and needs no image request.
 */
export function BrandMark({ className }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const grad = `ml-g-${uid}`;
  const mask = `ml-m-${uid}`;
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("shrink-0", className)}>
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#ffd98a" />
          <stop offset="0.5" stopColor="#ff8a3d" />
          <stop offset="1" stopColor="#e8336b" />
        </linearGradient>
        <mask id={mask}>
          <rect width="32" height="32" fill="#fff" />
          <rect x="-2" y="17.2" width="24" height="1.7" rx="0.85" fill="#000" />
          <rect x="9" y="21.3" width="26" height="2.2" rx="1.1" fill="#000" />
          <rect x="-2" y="25.8" width="28" height="2.8" rx="1.4" fill="#000" />
        </mask>
      </defs>
      <circle cx="16" cy="16" r="14.5" fill={`url(#${grad})`} mask={`url(#${mask})`} />
    </svg>
  );
}

/**
 * Lockup: mark + "Misty Lite" with a small spaced "CINEMA" underneath.
 * size: "sm" for the nav, "lg" for the footer.
 */
export function BrandLogo({
  size = "sm",
  className,
}: {
  size?: "sm" | "lg";
  className?: string;
}) {
  const lg = size === "lg";
  return (
    <span className={cn("inline-flex items-center", lg ? "gap-3.5" : "gap-2.5", className)}>
      <BrandMark className={lg ? "size-12" : "size-[30px]"} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-semibold tracking-[-0.035em] text-white",
            lg ? "text-[30px]" : "text-[18px]",
          )}
        >
          Misty
          <span className="font-light text-white/75"> Lite</span>
        </span>
        <span
          className={cn(
            "font-semibold text-white/45 uppercase",
            lg ? "mt-1.5 text-[11px] tracking-[0.62em]" : "mt-[3px] text-[8px] tracking-[0.58em]",
          )}
        >
          Cinema
        </span>
      </span>
    </span>
  );
}
