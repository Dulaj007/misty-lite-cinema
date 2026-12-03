"use client";

import { ZoomIn, ZoomOut } from "lucide-react";
import { memo, useState } from "react";
import type { HallLayout, HallSeat, TicketKind } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  layout: HallLayout;
  taken: ReadonlySet<string>;
  selection: Readonly<Record<string, TicketKind>>;
  onToggle: (seat: HallSeat) => void;
  onHover: (seat: HallSeat | null) => void;
}

/** Group couple-box seats into their pairs (they're adjacent in a row). */
function pairs(list: HallSeat[]) {
  const out: HallSeat[][] = [];
  for (const s of list) {
    const last = out[out.length - 1];
    if (last && s.pairId && last[0].pairId === s.pairId) last.push(s);
    else out.push([s]);
  }
  return out;
}

/**
 * Seat map. Back row at the top, screen at the bottom (the cinema's own convention).
 * Seats fit the card width via container units (10-26px). On small screens a zoom toggle
 * switches to 24px seats that scroll sideways, for easier tapping.
 */
export const SeatMap = memo(function SeatMap({ layout, taken, selection, onToggle, onHover }: Props) {
  const [zoomed, setZoomed] = useState(false);
  const maxLeft = Math.max(...layout.rows.map((r) => r.left.length));
  const maxRight = Math.max(...layout.rows.map((r) => r.right.length));
  const fit = `clamp(10px, calc((100cqw - 52px) / ${maxLeft + maxRight} - 3px), 26px)`;

  const seat = (s: HallSeat) => {
    const isTaken = taken.has(s.id);
    const isSel = !!selection[s.id];
    return (
      <button
        key={s.id}
        type="button"
        data-seat={s.id}
        disabled={isTaken}
        aria-pressed={isSel}
        aria-label={`Seat ${s.id}${s.type === "BOX" ? ", couple box" : ""}${isTaken ? ", sold" : isSel ? ", selected" : ""}`}
        onClick={() => onToggle(s)}
        onPointerEnter={() => onHover(s)}
        onPointerLeave={() => onHover(null)}
        onFocus={() => onHover(s)}
        onBlur={() => onHover(null)}
        className={cn(
          "grid size-[var(--s)] shrink-0 place-items-center rounded-t-[38%] rounded-b-[20%] text-[length:calc(var(--s)*0.42)] leading-none font-semibold tabular-nums transition-[background-color,transform,box-shadow] duration-200",
          isTaken
            ? "cursor-not-allowed bg-white/[0.07]"
            : isSel
              ? "bg-success text-black shadow-[0_0_12px_-2px_var(--color-success)]"
              : "bg-white/[0.16] hover:scale-110 hover:bg-white/45 focus-visible:bg-white/45",
        )}
      >
        {isSel ? s.number : null}
      </button>
    );
  };

  const block = (list: HallSeat[], isBox: boolean) =>
    isBox
      ? pairs(list).map((p) => (
          <span
            key={p[0].id}
            className="ring-warn/45 flex gap-[3px] rounded-[6px] p-[2px] ring-1"
          >
            {p.map(seat)}
          </span>
        ))
      : list.map(seat);

  const colWidth = (n: number) => `calc(${n} * (var(--s) + 3px))`;

  return (
    <div className="relative @container">
      <button
        type="button"
        onClick={() => setZoomed((z) => !z)}
        aria-pressed={zoomed}
        className="absolute -top-1 right-0 z-10 inline-flex h-8 items-center gap-1.5 rounded-full bg-white/10 px-3 text-[12px] font-medium md:hidden"
      >
        {zoomed ? <ZoomOut className="size-3.5" aria-hidden /> : <ZoomIn className="size-3.5" aria-hidden />}
        {zoomed ? "Fit" : "Zoom"}
      </button>
      <div className={cn(zoomed && "hide-scrollbar -mx-4 overflow-x-auto px-4 pt-10")}>
      <div
        className={cn("w-fit select-none", zoomed ? "mx-0" : "mx-auto pt-10 md:pt-0")}
        style={{ "--s": zoomed ? "24px" : fit } as React.CSSProperties}
      >
        <div className="space-y-[5px]">
          {layout.rows.map((r, i) => {
            const isBox = r.type === "BOX";
            const typeChanged = i > 0 && layout.rows[i - 1].type !== r.type;
            return (
              <div key={r.row} className={cn("flex items-center gap-[3px]", typeChanged && "pt-3")}>
                <span className="w-3 shrink-0 text-center text-[10px] font-medium text-white/40 sm:w-4 sm:text-[11px]">
                  {r.row}
                </span>
                <div className="flex justify-end gap-[3px]" style={{ width: colWidth(maxLeft) }}>
                  {block(r.left, isBox)}
                </div>
                <span className="w-2.5 shrink-0 sm:w-3.5" aria-hidden />
                <div className="flex justify-start gap-[3px]" style={{ width: colWidth(maxRight) }}>
                  {block(r.right, isBox)}
                </div>
                <span className="w-3 shrink-0 text-center text-[10px] font-medium text-white/40 sm:w-4 sm:text-[11px]">
                  {r.row}
                </span>
              </div>
            );
          })}
        </div>

        {/* The screen */}
        <div className="mx-auto mt-8 w-[82%]" aria-hidden>
          <div className="h-3 rounded-[50%_50%_0_0/100%_100%_0_0] border-t-[3px] border-white/80 shadow-[0_-10px_24px_-8px_rgba(255,255,255,0.55)]" />
          <p className="mt-1 text-center text-[11px] font-semibold tracking-[0.3em] text-white/45">
            SCREEN
          </p>
        </div>
      </div>
      </div>
    </div>
  );
});
