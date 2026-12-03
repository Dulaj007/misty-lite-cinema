"use client";

import { Box, Eye, X } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { buttonClasses } from "@/components/ui/button";
import { MAX_SEATS, TICKET_LABEL } from "@/lib/booking";
import type { HallLayout, HallSeat, TicketKind } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";
import type { CameraView } from "./hall-scene";
import { SeatMap } from "./seat-map";

// three.js only loads for halls that have a 3D model.
const HallView3D = dynamic(() => import("./hall-view-3d").then((m) => m.HallView3D), {
  ssr: false,
  loading: () => <div className="size-full bg-[#05060a]" />,
});

function subscribeDesktop(cb: () => void) {
  const mq = window.matchMedia("(min-width: 1024px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const isDesktopNow = () => window.matchMedia("(min-width: 1024px)").matches;

export function SeatPicker({
  showtimeId,
  layout,
  taken: takenList,
  movieTitle,
  screenImageUrl,
  hallImageUrl,
  formatLabel,
}: {
  showtimeId: string;
  layout: HallLayout;
  taken: string[];
  movieTitle: string;
  screenImageUrl: string | null;
  hallImageUrl: string;
  formatLabel: string;
}) {
  const taken = useMemo(() => new Set(takenList), [takenList]);
  const seatsById = useMemo(() => {
    const m = new Map<string, HallSeat>();
    for (const r of layout.rows) for (const s of [...r.left, ...r.right]) m.set(s.id, s);
    return m;
  }, [layout]);

  const [selection, setSelection] = useState<Record<string, TicketKind>>({});
  const [view, setView] = useState<CameraView>({ kind: "overview" });
  const [viewNonce, setViewNonce] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [hovered, setHovered] = useState<HallSeat | null>(null);
  const [mobile3D, setMobile3D] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const isDesktop = useSyncExternalStore(subscribeDesktop, isDesktopNow, () => false);

  // Full-screen 3D: lock page scroll, Esc closes.
  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  const has3D = !!layout.view3d;
  const ids = Object.keys(selection);
  const priceOf = useCallback(
    (kind: TicketKind) => layout.prices[kind] ?? 0,
    [layout.prices],
  );
  const total = ids.reduce((t, id) => t + priceOf(selection[id]), 0);

  const look = useCallback((v: CameraView) => {
    setView(v);
    setViewNonce((n) => n + 1);
  }, []);

  // Couple boxes select and deselect as a pair; max MAX_SEATS seats.
  const toggle = useCallback(
    (seat: HallSeat) => {
      const group = seat.pairId ? seat.pairId.split("-") : [seat.id];
      const next = { ...selection };
      if (selection[seat.id]) {
        group.forEach((id) => delete next[id]);
        setSelection(next);
        setNotice(null);
        return;
      }
      if (group.some((id) => taken.has(id))) {
        setNotice("Part of that couple box is already sold.");
        return;
      }
      if (Object.keys(selection).length + group.length > MAX_SEATS) {
        setNotice(`You can book up to ${MAX_SEATS} seats at a time.`);
        return;
      }
      group.forEach((id) => (next[id] = seat.type === "BOX" ? "box" : "full"));
      setSelection(next);
      setNotice(null);
      look({ kind: "seat", seatId: seat.id });
    },
    [selection, taken, look],
  );

  const setKind = (id: string, kind: TicketKind) =>
    setSelection((prev) => ({ ...prev, [id]: kind }));
  const remove = (id: string) => {
    const s = seatsById.get(id);
    if (s) toggle(s);
  };

  const continueHref = `/book/${showtimeId}/checkout?seats=${ids
    .map((id) => `${id}.${selection[id]}`)
    .join(",")}`;
  const hasBox = layout.rows.some((r) => r.type === "BOX");
  const hoveredPrice = hovered ? priceOf(hovered.type === "BOX" ? "box" : "full") : 0;

  /* ------------------------------- the 3D viewer ------------------------------ */

  const viewer3D = has3D && (
    <div
      className={cn(
        "bg-surface overflow-hidden ring-1 ring-white/10",
        expanded
          ? "fixed inset-0 z-[80] rounded-none"
          : "relative aspect-[4/3] rounded-[24px] sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:rounded-[28px]",
      )}
    >
      {isDesktop || mobile3D ? (
        <HallView3D
          hall={layout.view3d!}
          taken={takenList}
          selected={ids}
          view={view}
          viewNonce={viewNonce}
          onLook={look}
          screenImageUrl={screenImageUrl}
          screenTitle={movieTitle}
          expanded={expanded}
          onToggleExpanded={() => setExpanded((e) => !e)}
        />
      ) : (
        <button
          type="button"
          onClick={() => setMobile3D(true)}
          className="group absolute inset-0 grid place-items-center"
        >
          <Image
            src={hallImageUrl}
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-40"
          />
          <span className="relative flex flex-col items-center gap-3 px-6 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-white text-black transition-transform group-active:scale-95">
              <Box className="size-6" aria-hidden />
            </span>
            <span className="text-[17px] font-semibold">See the view from your seat</span>
            <span className="text-[13px] text-white/60">
              3D model of hall {layout.name} · about 2 MB
            </span>
          </span>
        </button>
      )}
    </div>
  );

  const placeholder = (
    <div className="bg-surface relative aspect-[16/10] overflow-hidden rounded-[24px] ring-1 ring-white/10">
      <Image
        src={hallImageUrl}
        alt=""
        fill
        loading="eager"
        sizes="(max-width: 1024px) 100vw, 520px"
        className="object-cover opacity-35"
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center">
        <span className="rounded-full bg-white/10 px-3 py-1 text-[12px] font-semibold tracking-wide text-white/80 backdrop-blur-xl">
          COMING SOON
        </span>
        <p className="text-[19px] font-semibold">3D view of hall {layout.name}</p>
        <p className="max-w-xs text-[14px] text-white/65">
          We&apos;re modelling this hall. For now, pick from the seat map: the screen is
          at the bottom.
        </p>
      </div>
    </div>
  );

  /* ------------------------------ map and summary ----------------------------- */

  const mapCard = (
    <section
      aria-labelledby="seatmap-title"
      className="bg-surface rounded-[28px] p-4 ring-1 ring-white/[0.06] sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 id="seatmap-title" className="text-[22px] font-semibold tracking-[-0.02em]">
          Choose your seats
        </h2>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-white/65">
          <li className="flex items-center gap-1.5">
            <i className="size-3 rounded-t-[38%] rounded-b-[20%] bg-white/[0.16]" />{" "}
            Available
          </li>
          <li className="flex items-center gap-1.5">
            <i className="bg-success size-3 rounded-t-[38%] rounded-b-[20%]" /> Selected
          </li>
          <li className="flex items-center gap-1.5">
            <i className="size-3 rounded-t-[38%] rounded-b-[20%] bg-white/[0.07]" /> Sold
          </li>
          {hasBox && (
            <li className="flex items-center gap-1.5">
              <i className="ring-warn/60 size-3 rounded-[3px] ring-1" /> Couple box
            </li>
          )}
        </ul>
      </div>

      <SeatMap
        layout={layout}
        taken={taken}
        selection={selection}
        onToggle={toggle}
        onHover={setHovered}
      />

      <p className="mt-5 h-5 text-center text-[13px] text-white/60" aria-hidden>
        {hovered
          ? `Seat ${hovered.id} · ${hovered.type === "BOX" ? "Couple box" : "Row " + hovered.row} · ${formatMoney(hoveredPrice)}${hovered.type === "BOX" ? " a seat" : ""}`
          : `Hall ${layout.name} · ${formatLabel} · ${layout.seatCount} seats`}
      </p>
    </section>
  );

  const summaryCard = (
    <section
      aria-labelledby="summary-title"
      className="bg-surface rounded-[28px] p-5 ring-1 ring-white/[0.06] sm:p-6"
    >
      <div className="flex items-baseline justify-between">
        <h2 id="summary-title" className="text-[19px] font-semibold">
          Your seats
        </h2>
        <span className="text-[13px] text-white/50 tabular-nums">
          {ids.length} / {MAX_SEATS}
        </span>
      </div>

      {ids.length === 0 ? (
        <p className="mt-3 text-[15px] leading-snug text-white/60">
          Tap a seat on the map to select it.
          {has3D ? " You'll see the view from that seat in 3D." : ""}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-white/[0.08]">
          {ids.map((id) => {
            const kind = selection[id];
            return (
              <li key={id} className="flex items-center gap-3 py-2.5">
                <span className="bg-success/15 text-success grid h-9 min-w-11 place-items-center rounded-lg px-2 text-[15px] font-semibold tabular-nums">
                  {id}
                </span>
                {kind === "box" ? (
                  <span className="flex-1 text-[14px] text-white/70">Couple box</span>
                ) : (
                  <div
                    role="radiogroup"
                    aria-label={`Ticket for seat ${id}`}
                    className="flex flex-1 gap-1"
                  >
                    {(["full", "half"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        role="radio"
                        aria-checked={kind === k}
                        onClick={() => setKind(id, k)}
                        className={cn(
                          "h-8 rounded-full px-3 text-[13px] font-medium transition-colors",
                          kind === k
                            ? "bg-white text-black"
                            : "bg-white/[0.08] text-white/75 hover:bg-white/15",
                        )}
                      >
                        {TICKET_LABEL[k]}
                      </button>
                    ))}
                  </div>
                )}
                <span className="text-[14px] tabular-nums">
                  {formatMoney(priceOf(kind))}
                </span>
                {has3D && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!isDesktop) setMobile3D(true);
                      look({ kind: "seat", seatId: id });
                    }}
                    aria-label={`View from seat ${id}`}
                    className="grid size-8 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
                  >
                    <Eye className="size-4" aria-hidden />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(id)}
                  aria-label={`Remove seat ${id}`}
                  className="grid size-8 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {notice && (
        <p
          role="status"
          className="bg-warn/10 text-warn mt-4 rounded-xl px-3.5 py-2.5 text-[14px]"
        >
          {notice}
        </p>
      )}

      <div className="mt-5 flex items-baseline justify-between border-t border-white/[0.08] pt-4">
        <span className="text-[15px] text-white/70">Total</span>
        <span className="text-[26px] font-semibold tracking-[-0.02em] tabular-nums">
          {formatMoney(total)}
        </span>
      </div>
      <a
        href={ids.length ? continueHref : undefined}
        aria-disabled={!ids.length}
        className={buttonClasses(
          "primary",
          "lg",
          cn("mt-4 w-full", !ids.length && "pointer-events-none opacity-40"),
        )}
      >
        Continue
      </a>
      <p className="mt-3 text-center text-[12px] text-white/45">
        Full = adult · Half = child under 12
      </p>
    </section>
  );

  const mobileBar = ids.length > 0 && (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/85 px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-2xl lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] text-white/60">
            {ids.length} {ids.length === 1 ? "seat" : "seats"} · {ids.join(", ")}
          </p>
          <p className="text-[19px] font-semibold tabular-nums">{formatMoney(total)}</p>
        </div>
        <a href={continueHref} className={buttonClasses("primary", "lg", "shrink-0")}>
          Continue
        </a>
      </div>
    </div>
  );

  /* ---------------------------------- layout ---------------------------------- */

  if (has3D) {
    // Phones: viewer, map, summary. Desktop: map + summary on the left, a big sticky
    // 3D viewer on the right that stays in view while you pick.
    return (
      <div className="grid gap-6 pb-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:items-start lg:pb-0">
        {/* z-index while full screen: the sticky wrapper is its own stacking context. */}
        <div
          className={cn(
            "lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[min(calc(100svh-7.5rem),740px)] lg:min-h-[500px]",
            expanded && "relative z-[80]",
          )}
        >
          {viewer3D}
        </div>
        <div className="lg:col-start-1 lg:row-start-1">{mapCard}</div>
        <div className="lg:col-start-1 lg:row-start-2">{summaryCard}</div>
        {mobileBar}
      </div>
    );
  }

  return (
    <div className="grid gap-6 pb-28 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start lg:pb-0">
      <div className="lg:hidden">{placeholder}</div>
      {mapCard}
      <aside className="space-y-4 lg:sticky lg:top-24">
        <div className="hidden lg:block">{placeholder}</div>
        {summaryCard}
      </aside>
      {mobileBar}
    </div>
  );
}
