import { Check, ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SeatPicker } from "@/components/booking/seat-picker";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { formatDateLong, formatRuntime } from "@/lib/time";
import { FORMAT_LABELS, FORMAT_SHORT } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  getScreenTypes,
  getSeatMap,
  getShowtimeById,
  getSiblingShowtimes,
} from "@/server/queries";

export const metadata: Metadata = { title: "Choose seats", robots: { index: false } };

const STEPS = ["Showtime", "Seats", "Payment"];

export default async function BookPage({ params }: PageProps<"/book/[showtimeId]">) {
  const { showtimeId } = await params;
  const [found, seatMap, siblings, screenTypes] = await Promise.all([
    getShowtimeById(showtimeId),
    getSeatMap(showtimeId),
    getSiblingShowtimes(showtimeId),
    getScreenTypes(),
  ]);
  if (!found || !seatMap) notFound();
  const { showtime, movie, date } = found;
  const screenType = screenTypes.find((t) => t.format === showtime.format);
  const soldOut = showtime.availability === "SOLD_OUT";

  return (
    <Container className="py-8 md:py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href={`/movies/${movie.slug}#showtimes`}
          className="inline-flex items-center gap-1 text-[15px] text-white/70 hover:text-white"
        >
          <ChevronLeft className="size-4" aria-hidden /> All showtimes
        </Link>
        <ol aria-label="Booking steps" className="flex items-center gap-2 text-[13px]">
          {STEPS.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              {i > 0 && <span className="h-px w-6 bg-white/20" aria-hidden />}
              <span
                aria-current={i === 1 ? "step" : undefined}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium",
                  i === 1 ? "bg-white text-black" : "bg-white/[0.08] text-white/60",
                )}
              >
                {i === 0 ? (
                  <Check className="size-3.5" aria-hidden />
                ) : (
                  <span className="tabular-nums">{i + 1}</span>
                )}
                {s}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <header className="mb-8 flex items-center gap-5">
        <div className="relative aspect-[2/3] w-16 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10 sm:w-20">
          <Image src={movie.posterUrl} alt="" fill sizes="80px" className="object-cover" />
        </div>
        <div className="min-w-0">
          <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.03em] text-balance md:text-[40px]">
            {movie.title}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] text-white/70">
            <span className="font-medium text-white">
              {formatDateLong(date)} · {showtime.timeLabel}
            </span>
            <span aria-hidden>·</span>
            <span>Hall {showtime.screenName}</span>
            <Badge variant="format">
              {FORMAT_LABELS[showtime.format]}
              {showtime.is3D ? " 3D" : ""}
            </Badge>
            <Badge>{movie.rating}</Badge>
            <span>{formatRuntime(movie.runtimeMin)}</span>
          </p>
        </div>
      </header>

      {siblings.length > 1 && (
        <nav aria-label="Other times today" className="mb-8 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[13px] text-white/50">Other times</span>
          {siblings.map((s) => (
            <Chip
              key={s.id}
              href={`/book/${s.id}`}
              selected={s.id === showtime.id}
              soldOut={s.availability === "SOLD_OUT"}
              className="h-9 px-3.5 text-[14px]"
            >
              {s.timeLabel}
              <span className={cn("text-[11px] font-semibold", s.id === showtime.id ? "text-black/50" : "text-white/45")}>
                {s.screenName} · {FORMAT_SHORT[s.format]}
              </span>
            </Chip>
          ))}
        </nav>
      )}

      {soldOut && (
        <p role="status" className="bg-danger/10 text-danger mb-6 rounded-2xl px-4 py-3 text-[15px]">
          This show is sold out. Try another time above.
        </p>
      )}

      <SeatPicker
        showtimeId={showtime.id}
        layout={seatMap.layout}
        taken={seatMap.taken}
        movieTitle={movie.title}
        screenImageUrl={movie.backdropUrl}
        hallImageUrl={screenType?.imageUrl ?? "/assets/screens/screen-standard.webp"}
        formatLabel={FORMAT_LABELS[showtime.format]}
      />
    </Container>
  );
}
