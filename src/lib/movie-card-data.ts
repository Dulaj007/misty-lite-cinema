import type { MovieTile } from "@/components/cards/movie-card";
import type { ComingSoonItem } from "@/components/home/coming-soon";
import { env } from "@/env";
import { siteConfig } from "@/lib/config";
import { addDaysYmd, formatMonthDay, formatRuntime, zonedToUtc } from "@/lib/time";
import type { Movie } from "@/lib/types";

const tz = siteConfig.timezone;

export function toMovieTile(m: Movie): MovieTile {
  return {
    id: m.id,
    slug: m.slug,
    title: m.title,
    posterUrl: m.posterUrl,
    accent: m.accentColor ?? "#8a8a8a",
    rating: m.rating,
    meta:
      m.status === "COMING_SOON"
        ? `Opens ${formatMonthDay(m.releaseDate, tz)}`
        : `${m.genres[0] ?? "Film"} · ${formatRuntime(m.runtimeMin)}`,
  };
}

const part = (ymd: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts }).format(
    new Date(`${ymd}T12:00:00Z`),
  );

/** An all-day "opening night" event in Google Calendar (no account or backend needed on our side). */
function calendarUrl(m: Movie, ymd: string) {
  const qs = new URLSearchParams({
    action: "TEMPLATE",
    text: `${m.title} opens at ${siteConfig.name}`,
    dates: `${ymd.replaceAll("-", "")}/${addDaysYmd(ymd, 1).replaceAll("-", "")}`,
    details: `Opening day. Book your seats: ${env.NEXT_PUBLIC_SITE_URL}/movies/${m.slug}`,
    location: `${siteConfig.cinema.name}, ${siteConfig.cinema.address}`,
  });
  return `https://calendar.google.com/calendar/render?${qs}`;
}

export function toComingSoonItem(m: Movie): ComingSoonItem {
  const ymd = m.releaseDate.slice(0, 10);
  return {
    id: m.id,
    slug: m.slug,
    title: m.title,
    tagline: m.tagline,
    posterUrl: m.posterUrl,
    backdropUrl: m.backdropUrl,
    accent: m.accentColor ?? "#8a8a8a",
    rating: m.rating,
    meta: [m.genres.slice(0, 2).join(" · "), formatRuntime(m.runtimeMin)]
      .filter(Boolean)
      .join(" · "),
    // Opening day starts at local midnight in the cinema's timezone.
    opensAt: zonedToUtc(ymd, 0, 0, tz).toISOString(),
    opensLabel: formatMonthDay(m.releaseDate, tz),
    opensMonth: part(ymd, { month: "short" }).toUpperCase(),
    opensDay: part(ymd, { day: "numeric" }),
    opensWeekday: part(ymd, { weekday: "long" }),
    calendarUrl: calendarUrl(m, ymd),
    trailerUrl: m.trailerUrl,
  };
}
