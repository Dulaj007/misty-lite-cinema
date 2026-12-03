import "server-only";
import { cinema, screens, screenTypes } from "@/data/seed/cinema";
import { featuredEvents, offers } from "@/data/seed/events-offers";
import { fakeTakenSeats, hallLayouts } from "@/data/seed/halls";
import { movies } from "@/data/seed/movies";
import { generateShowtimes } from "@/data/seed/showtimes";
import { siteConfig } from "@/lib/config";
import {
  addDaysYmd,
  formatDateLong,
  formatDateShort,
  formatDayNumber,
  formatMonthDay,
  formatRuntime,
  formatTime,
  hourInTz,
  formatWeekdayShort,
  ymdInTz,
} from "@/lib/time";
import {
  FORMATS,
  FORMAT_LABELS,
  type Availability,
  type HallLayout,
  type HallShowcase,
  type HeroSlide,
  type NextShow,
  type Movie,
  type MovieStatus,
  type Offer,
  type ScheduleMovie,
  type ScreenFormat,
  type ShowDate,
  type Showtime,
  type ShowtimeView,
} from "@/lib/types";

/*
 * Phase 1: these functions read typed seed fixtures.
 * Phase 2: swap the bodies for Prisma calls; signatures stay the same.
 */

const tz = siteConfig.timezone;
const WINDOW_DAYS = 14;

export const getToday = () => ymdInTz(new Date(), tz);

export async function getCinema() {
  return cinema;
}

export async function getFeaturedEvents() {
  const now = Date.now();
  return featuredEvents
    .filter(
      (e) =>
        e.isActive &&
        Date.parse(e.startsAt) <= now &&
        (!e.endsAt || Date.parse(e.endsAt) > now),
    )
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getFeaturedEventBySlug(slug: string) {
  return featuredEvents.find((e) => e.slug === slug) ?? null;
}

export async function getMovies(
  opts: { statuses?: MovieStatus[] } = {},
): Promise<Movie[]> {
  const statuses = opts.statuses ?? ["NOW_SHOWING", "COMING_SOON"];
  return movies
    .filter((m) => statuses.includes(m.status))
    .sort(
      (a, b) =>
        a.sortOrder - b.sortOrder ||
        Date.parse(a.releaseDate) - Date.parse(b.releaseDate),
    );
}

export async function getMovieBySlug(slug: string) {
  return movies.find((m) => m.slug === slug) ?? null;
}

export async function getScreenTypes() {
  return [...screenTypes].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getScreenTypeBySlug(slug: string) {
  return screenTypes.find((s) => s.slug === slug) ?? null;
}

export async function getOffers(): Promise<Offer[]> {
  const now = Date.now();
  return offers.filter(
    (o) =>
      o.isActive &&
      Date.parse(o.validFrom) <= now &&
      (!o.validTo || Date.parse(o.validTo) > now),
  );
}

export async function getOfferBySlug(slug: string) {
  return offers.find((o) => o.slug === slug) ?? null;
}

/** `count` days from `from` (default and minimum: today). */
export async function getShowDates(count = 7, from?: string): Promise<ShowDate[]> {
  const today = getToday();
  const tomorrow = addDaysYmd(today, 1);
  const start = from && from > today ? from : today;
  return Array.from({ length: count }, (_, i) => {
    const date = addDaysYmd(start, i);
    return {
      date,
      label:
        date === today
          ? "Today"
          : date === tomorrow
            ? "Tomorrow"
            : `${formatWeekdayShort(date)} ${formatDayNumber(date)}`,
      weekday: formatWeekdayShort(date),
      day: formatDayNumber(date),
      isToday: date === today,
      longLabel: formatDateLong(date),
    };
  });
}

/** First day a film can be seen: today if it's out, its release day if it's coming. */
function firstShowDay(movie: Movie) {
  const today = getToday();
  const release = movie.releaseDate.slice(0, 10);
  return movie.status === "COMING_SOON" && release > today ? release : today;
}

/** Deterministic fake occupancy until real seat inventory exists (Phase 3). */
function availabilityFor(id: string): Availability {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = h % 12;
  if (r === 0) return "SOLD_OUT";
  if (r <= 2) return "ALMOST_FULL";
  return "AVAILABLE";
}

function formatOfScreen(screenId: string): { format: ScreenFormat; name: string } {
  const screen = screens.find((s) => s.id === screenId)!;
  const st = screenTypes.find((t) => t.id === screen.screenTypeId)!;
  return { format: st.format, name: screen.name };
}

function toView(st: Showtime): ShowtimeView {
  const { format, name } = formatOfScreen(st.screenId);
  return {
    id: st.id,
    startsAt: st.startsAt,
    timeLabel: formatTime(st.startsAt, tz),
    format,
    is3D: st.is3D,
    availability: availabilityFor(st.id),
    screenName: name,
  };
}

function showtimesOn(date: string): Showtime[] {
  return generateShowtimes(date, 1).filter((s) => s.status === "SCHEDULED");
}

export async function getSchedule(opts: {
  date: string;
  format?: ScreenFormat | null;
  movieSlug?: string;
  limit?: number;
}): Promise<ScheduleMovie[]> {
  const now = Date.now();
  const isToday = opts.date === getToday();
  const list = showtimesOn(opts.date).filter(
    (s) => !isToday || Date.parse(s.startsAt) > now,
  );

  const rows: ScheduleMovie[] = [];
  // Coming-soon films only have shows from their release day (sold ahead of time).
  for (const movie of await getMovies()) {
    if (opts.movieSlug && movie.slug !== opts.movieSlug) continue;
    const views = list
      .filter((s) => s.movieId === movie.id)
      .map(toView)
      .filter((v) => !opts.format || v.format === opts.format);
    if (!views.length) continue;
    rows.push({
      movie: {
        id: movie.id,
        slug: movie.slug,
        title: movie.title,
        posterUrl: movie.posterUrl,
        rating: movie.rating,
        runtimeMin: movie.runtimeMin,
        genres: movie.genres,
        cast: movie.cast,
      },
      groups: FORMATS.map((format) => ({
        format,
        label: FORMAT_LABELS[format],
        showtimes: views.filter((v) => v.format === format),
      })).filter((g) => g.showtimes.length),
    });
  }
  return opts.limit ? rows.slice(0, opts.limit) : rows;
}

/**
 * One film's showtimes for each of `days` days (empty list = no shows that day), from today,
 * or from opening day for a coming-soon film (`from` overrides, e.g. an event's date).
 */
export async function getMovieWeek(
  slug: string,
  days = 7,
  from?: string,
): Promise<{ date: ShowDate; showtimes: ShowtimeView[] }[]> {
  const movie = await getMovieBySlug(slug);
  if (!movie) return [];
  const dates = await getShowDates(days, from ?? firstShowDay(movie));
  return Promise.all(
    dates.map(async (date) => {
      const [row] = await getSchedule({ date: date.date, movieSlug: slug });
      const showtimes = (row?.groups ?? [])
        .flatMap((g) => g.showtimes)
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
      return { date, showtimes };
    }),
  );
}

/** First date after `after` (exclusive) that has showtimes, within the next two weeks. */
export async function getNextShowDate(after: string, format?: ScreenFormat | null) {
  for (let i = 1; i <= WINDOW_DAYS; i++) {
    const date = addDaysYmd(after, i);
    if ((await getSchedule({ date, format, limit: 1 })).length) return date;
  }
  return null;
}

export async function getShowtimeById(id: string) {
  const date = id.slice(0, 10);
  const st = showtimesOn(date).find((s) => s.id === id);
  if (!st) return null;
  const movie = movies.find((m) => m.id === st.movieId)!;
  return { showtime: toView(st), movie, date, screenId: st.screenId };
}

/** Hall layout for a showtime plus the seats already sold (faked until Phase 3 inventory). */
export async function getSeatMap(
  showtimeId: string,
): Promise<{ layout: HallLayout; taken: string[] } | null> {
  const found = await getShowtimeById(showtimeId);
  if (!found) return null;
  const layout = hallLayouts[found.screenId];
  if (!layout) return null;
  return {
    layout,
    taken: fakeTakenSeats(showtimeId, layout, found.showtime.availability),
  };
}

/** Other showtimes of the same movie on the same day (for switching time on the seat page). */
export async function getSiblingShowtimes(showtimeId: string) {
  const found = await getShowtimeById(showtimeId);
  if (!found) return [];
  const now = Date.now();
  return showtimesOn(found.date)
    .filter((s) => s.movieId === found.movie.id && Date.parse(s.startsAt) > now)
    .map(toView);
}

function dayWord(date: string, today: string, startsAt: string) {
  if (date === today) return hourInTz(startsAt, tz) >= 17 ? "Tonight" : "Today";
  if (date === addDaysYmd(today, 1)) return "Tomorrow";
  // Within the week the weekday is enough; further out it needs the date too.
  return date < addDaysYmd(today, 7) ? formatWeekdayShort(date) : formatDateShort(date);
}

/**
 * The next bookable (not sold out) showtime for a movie within a week of the first day it
 * plays (today, or opening day for a coming-soon film).
 */
export async function getNextShowtime(movieId: string): Promise<NextShow | null> {
  const movie = movies.find((m) => m.id === movieId);
  if (!movie) return null;
  const today = getToday();
  const start = firstShowDay(movie);
  const now = Date.now();
  for (let d = 0; d < 7; d++) {
    const date = addDaysYmd(start, d);
    const next = showtimesOn(date)
      .filter((s) => s.movieId === movieId && Date.parse(s.startsAt) > now)
      .map(toView)
      .find((v) => v.availability !== "SOLD_OUT");
    if (next) {
      return {
        id: next.id,
        href: `/book/${next.id}`,
        label: `${dayWord(date, today, next.startsAt)} ${next.timeLabel} · ${FORMAT_LABELS[next.format]}`,
      };
    }
  }
  return null;
}

/** The three halls with their format, size, price and next bookable show (home showcase). */
export async function getHallShowcase(): Promise<HallShowcase[]> {
  const today = getToday();
  const now = Date.now();
  return screens.map((sc) => {
    const type = screenTypes.find((t) => t.id === sc.screenTypeId)!;
    const layout = hallLayouts[sc.id];
    let nextShow: HallShowcase["nextShow"] = null;
    for (let d = 0; d < 7 && !nextShow; d++) {
      const date = addDaysYmd(today, d);
      const st = showtimesOn(date)
        .filter((s) => s.screenId === sc.id && Date.parse(s.startsAt) > now)
        .find((s) => toView(s).availability === "AVAILABLE");
      if (st) {
        const movie = movies.find((m) => m.id === st.movieId);
        nextShow = {
          href: `/book/${st.id}`,
          label: `${movie?.title ?? "Next show"} · ${dayWord(date, today, st.startsAt)} ${formatTime(st.startsAt, tz)}`,
        };
      }
    }
    return {
      hall: sc.name,
      type,
      seatCount: layout?.seatCount ?? null,
      priceFrom: layout ? (layout.prices.full ?? layout.prices.box) : null,
      hasCoupleBoxes: layout?.rows.some((r) => r.type === "BOX") ?? false,
      has3D: !!layout?.view3d,
      nextShow,
    };
  });
}

const sentenceCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

/** Hero showcase: active featured events first, then movies flagged `isFeatured`. */
export async function getHeroSlides(limit = 6): Promise<HeroSlide[]> {
  const events = await getFeaturedEvents();
  const movies = (await getMovies()).filter((m) => m.isFeatured);

  const eventSlides: HeroSlide[] = events.map((e) => ({
    id: e.id,
    kind: "event",
    eyebrow: `${sentenceCase(e.eyebrow)} ${e.dateLabel}`,
    title: e.title,
    titleLogoUrl: e.titleLogoUrl,
    tagline: e.subtitle,
    rating: null,
    meta: [],
    layout: "art",
    align: "left",
    bgImageUrl: e.bgImageUrl,
    bgImageMobileUrl: e.bgImageMobileUrl,
    posterUrl: e.posterUrls[0] ?? null,
    posters: e.posterUrls,
    accent: e.accentColor ?? "#c98a4b",
    primary: { label: e.primaryCtaLabel, href: e.primaryCtaHref },
    trailerUrl: e.trailerUrl,
    nextShow: null,
    nextShowLead: "Next show",
  }));

  const movieSlides = await Promise.all(
    movies.map(async (m): Promise<HeroSlide> => {
      const coming = m.status === "COMING_SOON";
      return {
        id: m.id,
        kind: "movie",
        eyebrow: coming ? `Coming ${formatMonthDay(m.releaseDate, tz)}` : "Now showing",
        title: m.title,
        titleLogoUrl: null,
        tagline: m.tagline,
        rating: m.rating,
        meta: [formatRuntime(m.runtimeMin), m.genres.slice(0, 2).join(" · ")],
        layout: m.heroLayout ?? (m.backdropUrl ? "art" : "poster"),
        align: m.heroAlign,
        bgImageUrl: m.backdropUrl,
        bgImageMobileUrl: m.posterUrl,
        posterUrl: m.posterUrl,
        posters: [m.posterUrl],
        accent: m.accentColor ?? "#8a8a8a",
        // Every slide sells tickets: coming-soon films are booked ahead for opening day.
        primary: {
          label: coming ? "Book Early" : "Book Tickets",
          href: `/movies/${m.slug}#showtimes`,
        },
        trailerUrl: m.trailerUrl,
        nextShow: await getNextShowtime(m.id),
        nextShowLead: coming ? "First show" : "Next show",
      };
    }),
  );

  return [...eventSlides, ...movieSlides].slice(0, limit);
}

/** Remaining (future) showtimes today across all movies. */
export async function getShowsLeftToday() {
  const rows = await getSchedule({ date: getToday() });
  return rows.reduce(
    (n, r) => n + r.groups.reduce((m, g) => m + g.showtimes.length, 0),
    0,
  );
}
