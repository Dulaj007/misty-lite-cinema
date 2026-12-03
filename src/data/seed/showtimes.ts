import { addDaysYmd, zonedToUtc } from "@/lib/time";
import type { Showtime } from "@/lib/types";
import { cinema, screens } from "./cinema";
import { movies } from "./movies";

/** Five shows a day per hall, staggered so the lobby isn't swamped at once. */
const HALL_SLOTS: Record<string, [number, number][]> = {
  "hall-c1": [
    [10, 0],
    [12, 45],
    [15, 30],
    [18, 15],
    [21, 0],
  ],
  "hall-c2": [
    [10, 30],
    [13, 15],
    [16, 0],
    [18, 45],
    [21, 30],
  ],
  "hall-c3": [
    [11, 0],
    [14, 0],
    [17, 0],
    [20, 0],
    [22, 45],
  ],
};

/**
 * From release day, big openings take every IMAX (C3) show and C2's two evening shows.
 * Those shows exist ahead of time, so coming-soon films can be booked early.
 */
const OPENING_SLOTS: Record<string, number[]> = {
  "hall-c3": [0, 1, 2, 3, 4],
  "hall-c2": [3, 4],
};

/**
 * Deterministic showtimes for `days` days starting at `startYmd` (cinema-local).
 * Movies rotate across the halls' slots, shifting each day, so every film plays daily.
 */
export function generateShowtimes(startYmd: string, days: number): Showtime[] {
  const out: Showtime[] = [];
  const nowShowing = movies.filter((m) => m.status === "NOW_SHOWING");
  if (!nowShowing.length) return out;
  for (let d = 0; d < days; d++) {
    const ymd = addDaysYmd(startYmd, d);
    const dayIndex = Math.round(Date.parse(`${ymd}T00:00:00Z`) / 86_400_000);
    const opened = movies.filter(
      (m) => m.status === "COMING_SOON" && m.releaseDate.slice(0, 10) <= ymd,
    );
    let idx = 0;
    let o = 0;
    for (const screen of screens) {
      const code = screen.name.toLowerCase();
      HALL_SLOTS[screen.id].forEach(([h, m], k) => {
        const opening = opened.length > 0 && OPENING_SLOTS[screen.id]?.includes(k);
        const movie = opening
          ? opened[(o++ + dayIndex) % opened.length]
          : nowShowing[(idx++ + dayIndex * 3) % nowShowing.length];
        out.push({
          id: `${ymd}-${code}-${k}`,
          movieId: movie.id,
          screenId: screen.id,
          startsAt: zonedToUtc(ymd, h, m, cinema.timezone).toISOString(),
          is3D: screen.id === "hall-c3" && k % 2 === 1,
          language: null,
          status: "SCHEDULED",
          priceTierId: `tier-${code}`,
        });
      });
    }
  }
  return out.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}
