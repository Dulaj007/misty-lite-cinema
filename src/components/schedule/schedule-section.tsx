"use client";

import { Armchair, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRuntime } from "@/lib/time";
import {
  FORMATS,
  FORMAT_LABELS,
  type ScheduleMovie,
  type ScreenFormat,
  type ShowDate,
  type ShowtimeView,
} from "@/lib/types";

interface Data {
  key: string;
  rows: ScheduleMovie[];
  nextDate: string | null;
}
const keyOf = (date: string, format: ScreenFormat | null) => `${date}|${format ?? ""}`;

export function ScheduleSection({
  dates,
  initialDate,
  initialFormat = null,
  initialRows,
  initialNextDate,
  limit,
  showViewAll = false,
  showFilters = true,
  id,
  title = "Showtimes.",
}: {
  dates: ShowDate[];
  initialDate: string;
  initialFormat?: ScreenFormat | null;
  initialRows: ScheduleMovie[];
  initialNextDate: string | null;
  limit?: number;
  showViewAll?: boolean;
  showFilters?: boolean;
  id?: string;
  title?: string;
}) {
  const [date, setDate] = useState(initialDate);
  const [format, setFormat] = useState<ScreenFormat | null>(initialFormat);
  const [data, setData] = useState<Data>({
    key: keyOf(initialDate, initialFormat),
    rows: initialRows,
    nextDate: initialNextDate,
  });
  const wanted = keyOf(date, format);
  const loading = data.key !== wanted;
  const didHydrateFromUrl = useRef(false);

  // Pick up ?date= / ?format= from the URL once on mount (shareable links on the static landing page).
  useEffect(() => {
    if (didHydrateFromUrl.current) return;
    didHydrateFromUrl.current = true;
    const sp = new URLSearchParams(window.location.search);
    const d = sp.get("date");
    const f = sp.get("format")?.toUpperCase().replace("-", "_") as
      ScreenFormat | undefined;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d) && d !== initialDate) setDate(d);
    if (f && FORMATS.includes(f) && f !== initialFormat) setFormat(f);
  }, [initialDate, initialFormat]);

  // Fetch when the wanted query differs from what we hold.
  useEffect(() => {
    if (data.key === wanted) return;
    const ctrl = new AbortController();
    const qs = new URLSearchParams({ date });
    if (format) qs.set("format", format);
    if (limit) qs.set("limit", String(limit));
    fetch(`/api/showtimes?${qs}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((json: { rows: ScheduleMovie[]; nextDate: string | null }) =>
        setData({ key: wanted, rows: json.rows, nextDate: json.nextDate }),
      )
      .catch((e) => {
        if (e?.name !== "AbortError") setData({ key: wanted, rows: [], nextDate: null });
      });
    return () => ctrl.abort();
  }, [wanted, date, format, limit, data.key]);

  const select = (nextDate: string, nextFormat: ScreenFormat | null) => {
    setDate(nextDate);
    setFormat(nextFormat);
    const url = new URL(window.location.href);
    url.searchParams.set("date", nextDate);
    if (nextFormat)
      url.searchParams.set("format", nextFormat.toLowerCase().replace("_", "-"));
    else url.searchParams.delete("format");
    window.history.replaceState(null, "", url);
  };

  const selected = dates.find((d) => d.date === date);
  const longLabel =
    selected?.longLabel ??
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "UTC",
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date(`${date}T12:00:00Z`));
  const viewAllHref = `/schedule?date=${date}${format ? `&format=${format.toLowerCase().replace("_", "-")}` : ""}`;

  return (
    <Container
      as="section"
      id={id}
      aria-labelledby="schedule-title"
      className="scroll-mt-20 py-16 md:py-24"
    >
      <SectionHeader
        id="schedule-title"
        title={title}
        subtitle={
          <div className="space-y-2">
            <p>{longLabel}</p>
            <p className="text-subtle flex items-center gap-1.5 text-[14px]">
              <Armchair className="size-4" aria-hidden /> Reserved seating on every screen
            </p>
          </div>
        }
      />

      <div
        role="group"
        aria-label="Choose a date"
        className="hide-scrollbar -mx-5 mb-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0"
      >
        {dates.map((d) => (
          <Chip
            key={d.date}
            selected={d.date === date}
            aria-pressed={d.date === date}
            aria-label={`${d.label}, ${d.longLabel}`}
            onClick={() => select(d.date, format)}
            className="h-11 shrink-0 px-5"
          >
            {d.label}
          </Chip>
        ))}
      </div>

      {showFilters && (
        <div
          role="group"
          aria-label="Filter by screen type"
          className="hide-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0"
        >
          {[null, ...FORMATS].map((f) => (
            <Chip
              key={f ?? "all"}
              selected={format === f}
              aria-pressed={format === f}
              onClick={() => select(date, f)}
              className="h-9 shrink-0 bg-transparent px-4 text-[14px] ring-1 ring-white/15 ring-inset"
            >
              {f ? FORMAT_LABELS[f] : "All"}
            </Chip>
          ))}
        </div>
      )}

      <div aria-live="polite" aria-busy={loading} className="space-y-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[140px] w-full rounded-[22px]" />
          ))
        ) : data.rows.length ? (
          data.rows.map((row) => <MovieRow key={row.movie.id} row={row} />)
        ) : (
          <Card className="px-6 py-16 text-center">
            <p className="text-[24px] font-semibold tracking-[-0.02em]">
              No showtimes on this day
            </p>
            {data.nextDate && (
              <button
                type="button"
                onClick={() => select(data.nextDate!, format)}
                className="mt-4 inline-flex items-center gap-2 text-[17px] font-medium underline-offset-4 hover:underline"
              >
                See the next day with showtimes{" "}
                <ArrowRight className="size-4" aria-hidden />
              </button>
            )}
          </Card>
        )}
      </div>

      {showViewAll && (
        <div className="mt-8 text-right">
          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-2 text-[17px] font-medium hover:underline hover:underline-offset-4"
          >
            View full schedule <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      )}
    </Container>
  );
}

function MovieRow({ row }: { row: ScheduleMovie }) {
  const { movie } = row;
  return (
    <Card className="flex gap-4 p-4 sm:gap-6 sm:p-5">
      <Link
        href={`/movies/${movie.slug}`}
        className="relative aspect-[2/3] w-16 shrink-0 self-start overflow-hidden rounded-[12px] sm:w-[88px]"
        tabIndex={-1}
        aria-hidden
      >
        <Image src={movie.posterUrl} alt="" fill sizes="88px" className="object-cover" />
      </Link>
      <div className="min-w-0 flex-1">
        <h3 className="text-[20px] leading-tight font-semibold tracking-[-0.02em] sm:text-[24px]">
          <Link
            href={`/movies/${movie.slug}`}
            className="hover:underline hover:underline-offset-4"
          >
            {movie.title}
          </Link>
        </h3>
        <p className="text-muted mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px]">
          <Badge>{movie.rating}</Badge>
          <span>{formatRuntime(movie.runtimeMin)}</span>
          <span aria-hidden>·</span>
          <span>{movie.genres.join(", ")}</span>
        </p>
        {movie.cast.length > 0 && (
          <p className="text-subtle mt-1 truncate text-[13px]">{movie.cast.join(", ")}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-x-8 gap-y-4">
          {row.groups.map((g) => (
            <div key={g.format}>
              <p className="text-subtle mb-2 text-[12px] font-semibold">{g.label}</p>
              <ul className="flex flex-wrap gap-2">
                {g.showtimes.map((s) => (
                  <li key={s.id}>
                    <ShowtimeChip s={s} movieTitle={movie.title} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function ShowtimeChip({ s, movieTitle }: { s: ShowtimeView; movieTitle: string }) {
  const soldOut = s.availability === "SOLD_OUT";
  const status = soldOut
    ? ", sold out"
    : s.availability === "ALMOST_FULL"
      ? ", almost full"
      : "";
  return (
    <Chip
      href={`/book/${s.id}`}
      soldOut={soldOut}
      almostFull={s.availability === "ALMOST_FULL"}
      aria-label={`${s.timeLabel}, ${movieTitle}, ${FORMAT_LABELS[s.format]}${s.is3D ? " 3D" : ""}${status}`}
      className="w-[104px] px-2"
    >
      {s.timeLabel}
      {s.is3D && <span className="text-muted text-[10px] font-semibold">3D</span>}
    </Chip>
  );
}
