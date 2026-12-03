import { CalendarDays, Ticket } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShowtimePill } from "@/components/showtime-pill";
import { TrailerButton } from "@/components/trailer-modal";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/lib/config";
import { formatMonthDay, formatRuntime } from "@/lib/time";
import { getMovieBySlug, getMovies, getMovieWeek } from "@/server/queries";

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getMovies()).map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/movies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const movie = await getMovieBySlug(slug);
  return movie ? { title: movie.title, description: movie.synopsis } : {};
}

export default async function MoviePage({ params }: PageProps<"/movies/[slug]">) {
  const { slug } = await params;
  const movie = await getMovieBySlug(slug);
  if (!movie) notFound();
  const nowShowing = movie.status === "NOW_SHOWING";
  // Playing: this week. Coming soon: its opening week, on sale ahead of time.
  const week = await getMovieWeek(movie.slug);
  const bookable = week.some((d) => d.showtimes.length > 0);
  const opens = formatMonthDay(movie.releaseDate, siteConfig.timezone);
  const accent = movie.accentColor ?? "#ffffff";

  return (
    <>
      {/* Banner: the film's still (or a poster wash) running up under the floating nav. */}
      <section className="relative -mt-20 overflow-hidden pt-20">
        <div aria-hidden className="absolute inset-0">
          {movie.backdropUrl ? (
            <Image
              src={movie.backdropUrl}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-[50%_30%] opacity-90"
            />
          ) : (
            <Image
              src={movie.posterUrl}
              alt=""
              fill
              sizes="240px"
              className="scale-125 object-cover opacity-60 blur-[60px] saturate-150"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
        </div>

        <Container className="relative grid gap-8 pt-10 pb-14 md:grid-cols-[minmax(220px,300px)_1fr] md:items-end md:gap-12 md:pt-24 md:pb-20">
          <div
            className="relative aspect-[2/3] w-[min(60vw,300px)] overflow-hidden rounded-[22px] ring-1 ring-white/15"
            style={{ boxShadow: `0 40px 120px -30px ${accent}99` }}
          >
            <Image
              src={movie.posterUrl}
              alt={`${movie.title} poster`}
              fill
              sizes="300px"
              className="object-cover"
              priority
            />
          </div>
          <div>
            {!nowShowing && (
              <p className="mb-4 text-[13px] font-semibold tracking-[0.16em] text-white/70 uppercase">
                Opens {opens}
                {bookable && " · Tickets on sale"}
              </p>
            )}
            <h1 className="text-[clamp(40px,6vw,84px)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance">
              {movie.title}
            </h1>
            {movie.tagline && (
              <p className="mt-4 text-[clamp(18px,1.8vw,24px)] text-white/80">
                {movie.tagline}
              </p>
            )}
            <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] text-white/60">
              <Badge>{movie.rating}</Badge>
              <span>{formatRuntime(movie.runtimeMin)}</span>
              <span aria-hidden>·</span>
              <span>{movie.genres.join(" · ")}</span>
              {movie.language && (
                <>
                  <span aria-hidden>·</span>
                  <span>{movie.language}</span>
                </>
              )}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {bookable && (
                <Link
                  href="#showtimes"
                  className="ease-apple inline-flex h-[52px] items-center gap-2 rounded-full bg-white px-7 text-[17px] font-semibold text-black transition-colors hover:bg-white/85"
                >
                  <Ticket className="size-5" aria-hidden />{" "}
                  {nowShowing ? "Book tickets" : "Book early"}
                </Link>
              )}
              {movie.trailerUrl && (
                <TrailerButton
                  url={movie.trailerUrl}
                  title={movie.title}
                  variant="secondary"
                  size="lg"
                />
              )}
            </div>
          </div>
        </Container>
      </section>

      {(nowShowing || bookable) && (
        <Container
          as="section"
          id="showtimes"
          aria-labelledby="showtimes-title"
          className="scroll-mt-24 pb-6"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="showtimes-title"
                className="text-[clamp(30px,3.6vw,48px)] leading-none font-semibold tracking-[-0.04em]"
              >
                {nowShowing ? "Showtimes" : "Opening week"}
              </h2>
              <p className="mt-3 text-[17px] text-white/60">
                {nowShowing
                  ? `This week at ${siteConfig.shortName}.`
                  : `Opens ${opens}. Book now, before the best seats go.`}{" "}
                Tap a time to pick your seats.
              </p>
            </div>
            <p className="flex items-center gap-2 text-[13px] text-white/45">
              <span className="bg-warn size-2 rounded-full" aria-hidden /> Few seats left
            </p>
          </div>

          <ul className="bg-surface divide-y divide-white/[0.06] overflow-hidden rounded-[28px] ring-1 ring-white/[0.06]">
            {week.map(({ date, showtimes }) => {
              // "Saturday, 5 December" -> "Saturday" + "5 December"
              const [weekday, ...rest] = date.longLabel.replace(",", "").split(" ");
              const heading =
                date.isToday || date.label === "Tomorrow" ? date.label : weekday;
              return (
                <li
                  key={date.date}
                  className="grid gap-3 px-5 py-5 sm:grid-cols-[190px_1fr] sm:items-center sm:gap-6 sm:px-7"
                >
                  <div className="flex items-baseline gap-2 sm:block">
                    <p className="text-[20px] leading-tight font-semibold tracking-[-0.02em]">
                      {heading}
                    </p>
                    <p className="text-[14px] text-white/50 sm:mt-0.5">
                      {date.isToday || date.label === "Tomorrow" ? `${weekday} ` : ""}
                      {rest.join(" ")}
                    </p>
                  </div>
                  {showtimes.length ? (
                    <ul className="flex flex-wrap gap-2">
                      {showtimes.map((s) => (
                        <li key={s.id}>
                          <ShowtimePill s={s} title={movie.title} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[15px] text-white/40">
                      {date.isToday ? "No more shows today" : "No shows this day"}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-4 flex items-center gap-2 text-[14px] text-white/45">
            <CalendarDays className="size-4" aria-hidden />
            Times further ahead appear as the schedule is released.
          </p>
        </Container>
      )}

      <Container as="section" aria-labelledby="about-title" className="py-14 md:py-20">
        <div className="grid gap-10 md:grid-cols-[1fr_320px] md:gap-16">
          <div>
            <h2
              id="about-title"
              className="text-[clamp(26px,3vw,36px)] font-semibold tracking-[-0.03em]"
            >
              The story
            </h2>
            <p className="mt-4 max-w-2xl text-[19px] leading-relaxed text-white/75">
              {movie.synopsis}
            </p>
          </div>
          <dl className="space-y-5 text-[15px]">
            {movie.director && (
              <div>
                <dt className="text-[12px] font-semibold tracking-[0.14em] text-white/45 uppercase">
                  Director
                </dt>
                <dd className="mt-1">{movie.director}</dd>
              </div>
            )}
            {movie.cast.length > 0 && (
              <div>
                <dt className="text-[12px] font-semibold tracking-[0.14em] text-white/45 uppercase">
                  Starring
                </dt>
                <dd className="mt-1 leading-relaxed">{movie.cast.join(", ")}</dd>
              </div>
            )}
            <div>
              <dt className="text-[12px] font-semibold tracking-[0.14em] text-white/45 uppercase">
                Runtime
              </dt>
              <dd className="mt-1">{formatRuntime(movie.runtimeMin)}</dd>
            </div>
          </dl>
        </div>
      </Container>
    </>
  );
}
