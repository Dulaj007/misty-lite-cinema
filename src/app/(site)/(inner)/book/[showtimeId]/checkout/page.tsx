import { Check, ChevronLeft, CreditCard } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { MAX_SEATS, TICKET_LABEL as KIND_LABEL } from "@/lib/booking";
import { formatDateLong } from "@/lib/time";
import { FORMAT_LABELS, type HallSeat, type TicketKind } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";
import { getSeatMap, getShowtimeById } from "@/server/queries";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

const STEPS = ["Showtime", "Seats", "Payment"];

type Line = { id: string; kind: TicketKind; price: number };

/** Server-side re-check of the seats sent from the seat map (never trust the client). */
function validate(
  raw: string,
  seats: Map<string, HallSeat>,
  taken: Set<string>,
  prices: Record<TicketKind, number | null>,
): { lines: Line[]; error: string | null } {
  const lines: Line[] = [];
  const parts = raw.split(",").filter(Boolean);
  if (!parts.length) return { lines, error: "No seats were selected." };
  if (parts.length > MAX_SEATS) return { lines, error: `You can book up to ${MAX_SEATS} seats at a time.` };
  for (const part of parts) {
    const [id, kind] = part.split(".") as [string, TicketKind];
    const seat = seats.get(id);
    if (!seat) return { lines, error: `Seat ${id} doesn't exist in this hall.` };
    if (taken.has(id)) return { lines, error: `Sorry, seat ${id} was just sold.` };
    const ok = seat.type === "BOX" ? kind === "box" : kind === "full" || kind === "half";
    const price = prices[kind];
    if (!ok || price == null) return { lines, error: `Seat ${id} can't be booked as "${kind}".` };
    if (lines.some((l) => l.id === id)) continue;
    lines.push({ id, kind, price });
  }
  for (const l of lines) {
    const pair = seats.get(l.id)?.pairId;
    if (pair && !pair.split("-").every((p) => lines.some((x) => x.id === p))) {
      return { lines, error: `Couple box ${pair} must be booked as a pair.` };
    }
  }
  return { lines, error: null };
}

export default async function CheckoutPage({
  params,
  searchParams,
}: PageProps<"/book/[showtimeId]/checkout">) {
  const { showtimeId } = await params;
  const sp = await searchParams;
  const raw = typeof sp.seats === "string" ? sp.seats : "";
  const [found, seatMap] = await Promise.all([getShowtimeById(showtimeId), getSeatMap(showtimeId)]);
  if (!found || !seatMap) notFound();
  const { showtime, movie, date } = found;

  const seats = new Map<string, HallSeat>();
  for (const r of seatMap.layout.rows) for (const s of [...r.left, ...r.right]) seats.set(s.id, s);
  const { lines, error } = validate(raw, seats, new Set(seatMap.taken), seatMap.layout.prices);
  const total = lines.reduce((t, l) => t + l.price, 0);
  const back = `/book/${showtimeId}`;

  return (
    <Container className="max-w-[760px] py-8 md:py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link href={back} className="inline-flex items-center gap-1 text-[15px] text-white/70 hover:text-white">
          <ChevronLeft className="size-4" aria-hidden /> Change seats
        </Link>
        <ol aria-label="Booking steps" className="flex items-center gap-2 text-[13px]">
          {STEPS.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              {i > 0 && <span className="h-px w-6 bg-white/20" aria-hidden />}
              <span
                aria-current={i === 2 ? "step" : undefined}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium",
                  i === 2 ? "bg-white text-black" : "bg-white/[0.08] text-white/60",
                )}
              >
                {i < 2 ? <Check className="size-3.5" aria-hidden /> : <span>3</span>}
                {s}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <h1 className="mb-6 text-[32px] font-semibold tracking-[-0.03em] md:text-[40px]">Review your booking</h1>

      {error ? (
        <div className="bg-surface rounded-[28px] p-6 ring-1 ring-white/[0.06]">
          <p role="alert" className="text-danger text-[17px] font-medium">{error}</p>
          <Link href={back} className="mt-4 inline-block text-[15px] underline underline-offset-4">
            Back to the seat map
          </Link>
        </div>
      ) : (
        <div className="bg-surface overflow-hidden rounded-[28px] ring-1 ring-white/[0.06]">
          <div className="flex items-center gap-5 border-b border-white/[0.08] p-6">
            <div className="relative aspect-[2/3] w-16 shrink-0 overflow-hidden rounded-xl">
              <Image src={movie.posterUrl} alt="" fill sizes="64px" className="object-cover" />
            </div>
            <div>
              <p className="text-[21px] font-semibold tracking-[-0.02em]">{movie.title}</p>
              <p className="mt-1 text-[15px] text-white/70">
                {formatDateLong(date)} · {showtime.timeLabel} · Hall {showtime.screenName} ·{" "}
                {FORMAT_LABELS[showtime.format]}
                {showtime.is3D ? " 3D" : ""}
              </p>
            </div>
          </div>
          <ul className="divide-y divide-white/[0.08] px-6">
            {lines.map((l) => (
              <li key={l.id} className="flex items-center justify-between py-3.5 text-[15px]">
                <span className="flex items-center gap-3">
                  <span className="bg-success/15 text-success grid h-8 min-w-10 place-items-center rounded-lg px-2 font-semibold tabular-nums">
                    {l.id}
                  </span>
                  <span className="text-white/70">{KIND_LABEL[l.kind]}</span>
                </span>
                <span className="tabular-nums">{formatMoney(l.price)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-baseline justify-between border-t border-white/[0.08] p-6">
            <span className="text-[17px] text-white/70">Total</span>
            <span className="text-[32px] font-semibold tracking-[-0.02em] tabular-nums">{formatMoney(total)}</span>
          </div>
          <div className="border-t border-white/[0.08] bg-white/[0.03] p-6">
            <button
              type="button"
              disabled
              className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-white text-[17px] font-medium text-black opacity-40"
            >
              <CreditCard className="size-5" aria-hidden /> Pay {formatMoney(total)}
            </button>
            <p className="mt-3 text-center text-[13px] text-white/55">
              Online payment is coming soon. Your seats aren&apos;t reserved yet.
            </p>
          </div>
        </div>
      )}
    </Container>
  );
}
