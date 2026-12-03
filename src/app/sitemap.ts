import type { MetadataRoute } from "next";
import { env } from "@/env";
import {
  getFeaturedEvents,
  getMovies,
  getOffers,
  getScreenTypes,
} from "@/server/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.NEXT_PUBLIC_SITE_URL;
  const [movies, screens, offers, events] = await Promise.all([
    getMovies(),
    getScreenTypes(),
    getOffers(),
    getFeaturedEvents(),
  ]);
  return [
    ...["", "/movies", "/schedule", "/screens", "/offers"].map((p) => ({
      url: `${base}${p}`,
    })),
    ...movies.map((m) => ({ url: `${base}/movies/${m.slug}` })),
    ...screens.map((s) => ({ url: `${base}/screens/${s.slug}` })),
    ...offers.map((o) => ({ url: `${base}/offers/${o.slug}` })),
    ...events.map((e) => ({ url: `${base}/events/${e.slug}` })),
  ];
}
