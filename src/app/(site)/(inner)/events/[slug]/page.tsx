import { CalendarDays, Ticket } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShowtimePill } from "@/components/showtime-pill";
import { TrailerButton } from "@/components/trailer-modal";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { formatDateLong, formatRuntime } from "@/lib/time";
import {
  getFeaturedEventBySlug,
  getFeaturedEvents,
  getMovies,
  getMovieWeek,
} from "@/server/queries";

export const revalidate = 60;

/** Days of each film's shows listed from the event date (opening weekend). */
const DAYS = 3;

export async function generateStaticParams() {
  return (await getFeaturedEvents()).map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const event = await getFeaturedEventBySlug(slug);
  return event ? { title: event.title, description: event.subtitle ?? undefined } : {};
}

/** A featured event (e.g. a double feature): its films and their shows, ready to book. */
export default async function EventPage({ params }: PageProps<"/events/[slug]">) {
  const { slug } = await params;
  const event = await getFeaturedEventBySlug(slug);
  if (!event) notFound();

  const all = await getMovies();
  const films = event.movieIds.flatMap((id) => all.find((m) => m.id === id) ?? []);
  const day = event.eventDate?.slice(0, 10);
  const lineup = await Promise.all(
    films.map(async (movie) => ({
      movie,
      days: await getMovieWeek(movie.slug, DAYS, day),
    })),
  );
  const bookable = lineup.some((l) => l.days.some((d) => d.showtimes.length > 0));
  const accent = event.accentColor ?? "#ffffff";

  return (
    <>
      <section className="relative -mt-20 overflow-hidden pt-20">
        <div aria-hidden className="absolute inset-0">
          <Image
            src={event.bgImageUrl}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_35%] opacity-90"
          />
          {/* Accent glow first, so the bottom fade still ends in pure black (no seam). */}
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(50% 60% at 10% 80%, ${accent}40, transparent 70%)`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-black/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
        </div>

        <Container className="relative pt-16 pb-14 md:pt-28 md:pb-20">
          <p className="text-[13px] font-semibold tracking-[0.16em] text-white/75 uppercase">
            {day ? formatDateLong(day) : event.dateLabel}
            {films.length > 1 && " · Double feature"}
          </p>
          {event.titleLogoUrl ? (
            <h1 className="mt-5 w-[min(86vw,560px)] max-w-full">
              <Image
                src={event.titleLogoUrl}
                alt={event.title}
                width={0}
                height={0}
                sizes="(max-width: 768px) 86vw, 560px"
                style={{ width: "100%", height: "auto" }}
                priority
              />
            </h1>
          ) : (
            <h1 className="mt-4 text-[clamp(44px,6.4vw,92px)] leading-[0.95] font-semibold tracking-[-0.045em]">
              {event.title}
            </h1>
          )}
          {event.subtitle && (
            <p className="mt-5 max-w-xl text-[clamp(18px,1.8vw,22px)] leading-snug text-white/80">
              {event.subtitle}
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            {bookable && (
              <Link
                href="#showtimes"
                className="ease-apple inline-flex h-[52px] items-center gap-2 rounded-full bg-white px-7 text-[17px] font-semibold text-black transition-colors hover:bg-white/85"
              >
                <Ticket className="size-5" aria-hidden /> Book tickets
              </Link>
            )}
            {event.trailerUrl && (
              <TrailerButton
                url={event.trailerUrl}
                title={event.title}
                variant="secondary"
                size="lg"
              />
            )}
          </div>
        </Container>
      </section>

      <Container
        as="section"
        id="showtimes"
        aria-labelledby="showtimes-title"
        className="scroll-mt-24 pb-16 md:pb-24"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="showtimes-title"
              className="text-[clamp(30px,3.6vw,48px)] leading-none font-semibold tracking-[-0.04em]"
            >
              {films.length > 1 ? "Pick your film" : "Showtimes"}
            </h2>
            <p className="mt-3 text-[17px] text-white/60">
              Opening weekend. Tap a time to pick your seats.
            </p>
          </div>
          <p className="flex items-center gap-2 text-[13px] text-white/45">
            <span className="bg-warn size-2 rounded-full" aria-hidden /> Few seats left
          </p>
        </div>

        <div className="grid gap-4 md:gap-5 lg:grid-cols-2">
          {lineup.map(({ movie, days }) => (
            <article
              key={movie.id}
              className="bg-surface overflow-hidden rounded-[28px] ring-1 ring-white/[0.06]"
            >
              <div className="flex items-end gap-4 p-5 sm:gap-6 sm:p-7">
                <Link
                  href={`/movies/${movie.slug}`}
                  tabIndex={-1}
                  aria-hidden
                  className="relative aspect-[2/3] w-[88px] shrink-0 overflow-hidden rounded-[14px] ring-1 ring-white/15 sm:w-[120px]"
                  style={{
                    boxShadow: `0 30px 70px -24px ${movie.accentColor ?? "#888"}aa`,
                  }}
                >
                  <Image
                    src={movie.posterUrl}
                    alt=""
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </Link>
                <div className="min-w-0">
                  <h3 className="text-[24px] leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:text-[30px]">
                    <Link
                      href={`/movies/${movie.slug}`}
                      className="hover:underline hover:underline-offset-4"
                    >
                      {movie.title}
                    </Link>
                  </h3>
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-white/55 sm:text-[14px]">
                    <Badge>{movie.rating}</Badge>
                    {[
                      movie.genres.slice(0, 2).join(" · "),
                      formatRuntime(movie.runtimeMin),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </div>

              <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                {days.map(({ date, showtimes }) => (
                  <li
                    key={date.date}
                    className="grid gap-3 px-5 py-4 sm:grid-cols-[110px_1fr] sm:items-center sm:gap-5 sm:px-7"
                  >
                    <p className="text-[15px] leading-tight font-semibold">
                      {date.weekday}{" "}
                      <span className="font-normal text-white/50">
                        {date.longLabel.split(" ").slice(1).join(" ")}
                      </span>
                    </p>
                    {showtimes.length ? (
                      <ul className="flex flex-wrap gap-2">
                        {showtimes.map((s) => (
                          <li key={s.id}>
                            <ShowtimePill s={s} title={movie.title} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[15px] text-white/40">No shows this day</p>
                    )}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <p className="mt-4 flex items-center gap-2 text-[14px] text-white/45">
          <CalendarDays className="size-4" aria-hidden />
          Later dates are on each film&apos;s page.
        </p>
      </Container>
    </>
  );
}
