import Link from "next/link";
import { FORMAT_LABELS, type ShowtimeView } from "@/lib/types";
import { cn } from "@/lib/utils";

const FORMAT_TAG = { STANDARD: null, DOLBY_ATMOS: "ATMOS", IMAX: "IMAX" } as const;

/** A tappable showtime: goes straight to seat picking. Orange dot = few seats left. */
export function ShowtimePill({ s, title }: { s: ShowtimeView; title: string }) {
  const soldOut = s.availability === "SOLD_OUT";
  const few = s.availability === "ALMOST_FULL";
  const tag = FORMAT_TAG[s.format];
  const cls =
    "relative inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold tabular-nums transition-[background-color,color,transform] duration-200";
  const inner = (
    <>
      {s.timeLabel}
      {tag && <span className="text-[10px] font-bold tracking-[0.06em] opacity-55">{tag}</span>}
      {s.is3D && <span className="text-[10px] font-bold opacity-55">3D</span>}
      {few && !soldOut && (
        <span className="bg-warn absolute top-0.5 right-0.5 size-2 rounded-full" aria-hidden />
      )}
      <span className="sr-only">
        , {title}, {FORMAT_LABELS[s.format]}
        {s.is3D ? " 3D" : ""}
        {few ? ", few seats left" : ""}
        {soldOut ? ", sold out" : ""}
      </span>
    </>
  );
  if (soldOut) {
    return (
      <span
        aria-disabled
        title="Sold out"
        className={cn(cls, "cursor-not-allowed text-white/30 line-through ring-1 ring-white/[0.06]")}
      >
        {inner}
      </span>
    );
  }
  return (
    <Link
      href={`/book/${s.id}`}
      title={few ? "Few seats left" : `Hall ${s.screenName} · choose your seats`}
      className={cn(cls, "bg-white/[0.1] hover:bg-white hover:text-black active:scale-[0.96]")}
    >
      {inner}
    </Link>
  );
}
