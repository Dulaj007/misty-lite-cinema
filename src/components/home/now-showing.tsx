"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MovieCard, type MovieTile } from "@/components/cards/movie-card";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { Skeleton } from "@/components/ui/skeleton";
import { ShowtimePill } from "@/components/showtime-pill";
import {
  type ScheduleMovie,
  type ShowDate,
  type ShowtimeView,
} from "@/lib/types";
import { cn } from "@/lib/utils";

/** Big poster cards with showtimes right underneath. Tap a time and you're choosing seats. */
export function NowShowing({
  dates,
  movies,
  initialRows,
}: {
  dates: ShowDate[];
  movies: MovieTile[];
  initialRows: ScheduleMovie[];
}) {
  const [date, setDate] = useState(dates[0]?.date ?? "");
  const [data, setData] = useState({ date: dates[0]?.date ?? "", rows: initialRows });
  const loading = data.date !== date;

  useEffect(() => {
    if (data.date === date) return;
    const ctrl = new AbortController();
    fetch(`/api/showtimes?date=${date}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((json: { rows: ScheduleMovie[] }) => setData({ date, rows: json.rows }))
      .catch((e) => {
        if (e?.name !== "AbortError") setData({ date, rows: [] });
      });
    return () => ctrl.abort();
  }, [date, data.date]);

  const byMovie = useMemo(() => {
    const map = new Map<string, ShowtimeView[]>();
    for (const row of data.rows) {
      map.set(
        row.movie.id,
        row.groups.flatMap((g) => g.showtimes).sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
      );
    }
    return map;
  }, [data.rows]);

  // Films you can still see on the chosen day come first.
  const ordered = useMemo(
    () =>
      [...movies].sort(
        (a, b) => Number(!byMovie.get(a.id)?.length) - Number(!byMovie.get(b.id)?.length),
      ),
    [movies, byMovie],
  );
  const selected = dates.find((d) => d.date === date);

  return (
    <section
      id="now-showing"
      aria-labelledby="now-showing-title"
      className="scroll-mt-20 py-16 md:py-24"
    >
      <Container>
        <Reveal>
          <SectionHeader
            id="now-showing-title"
            eyebrow="Now showing"
            title="Grab your seats."
            subtitle="Pick a day, then tap a time under any movie to choose your seats."
            right={
              <Link
                href={`/schedule?date=${date}`}
                className="group text-fg inline-flex items-center gap-1 text-[17px] font-medium hover:underline hover:underline-offset-4"
              >
                Full schedule
                <ChevronRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            }
          />
        </Reveal>

        <div
          role="tablist"
          aria-label="Choose a day"
          className="hide-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0 md:mb-12"
        >
          {dates.map((d) => {
            const on = d.date === date;
            return (
              <button
                key={d.date}
                type="button"
                role="tab"
                aria-selected={on}
                aria-label={d.longLabel}
                onClick={() => setDate(d.date)}
                className={cn(
                  "ease-apple h-11 shrink-0 rounded-full px-5 text-[15px] font-medium transition-colors duration-300",
                  on
                    ? "bg-white text-black"
                    : "bg-white/[0.08] text-white/80 hover:bg-white/[0.14] hover:text-white",
                )}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        <ul
          aria-live="polite"
          aria-busy={loading}
          aria-label={`Movies and showtimes for ${selected?.longLabel ?? date}`}
          className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4"
        >
          {ordered.map((m) => {
            const list = byMovie.get(m.id) ?? [];
            return (
              <li key={m.id}>
                <MovieCard movie={m} bookHref={`/movies/${m.slug}#showtimes`}>
                  {loading ? (
                    <div className="flex flex-wrap gap-2">
                      {[0, 1].map((i) => (
                        <Skeleton key={i} className="h-10 w-[88px] rounded-full" />
                      ))}
                    </div>
                  ) : list.length ? (
                    <ul className="flex flex-wrap gap-2">
                      {list.map((s) => (
                        <li key={s.id}>
                          <ShowtimePill s={s} title={m.title} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[14px] text-white/45">
                      {selected?.isToday ? "No more shows today" : "No shows this day"}
                    </p>
                  )}
                </MovieCard>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
