import { ComingSoonSection } from "@/components/home/coming-soon";
import { Experiences } from "@/components/home/experiences";
import { HeroShowcase } from "@/components/home/hero-showcase";
import { MembersCta } from "@/components/home/members-cta";
import { MobileTicketBar } from "@/components/home/mobile-ticket-bar";
import { NowShowing } from "@/components/home/now-showing";
import { OffersBento } from "@/components/home/offers-bento";
import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { env } from "@/env";
import { siteConfig } from "@/lib/config";
import { toComingSoonItem, toMovieTile } from "@/lib/movie-card-data";
import {
  getHeroSlides,
  getMovies,
  getOffers,
  getHallShowcase,
  getNextShowtime,
  getSchedule,
  getShowDates,
} from "@/server/queries";

// ISR: content is admin-managed; seat availability is never cached (see /api/showtimes).
export const revalidate = 60;

export default async function HomePage() {
  const [slides, nowShowing, comingSoon, halls, offers, dates] = await Promise.all([
    getHeroSlides(),
    getMovies({ statuses: ["NOW_SHOWING"] }),
    getMovies({ statuses: ["COMING_SOON"] }),
    getHallShowcase(),
    getOffers(),
    getShowDates(7),
  ]);
  const [todayRows, comingItems] = await Promise.all([
    getSchedule({ date: dates[0].date }),
    Promise.all(
      comingSoon.map(async (m) => ({
        ...toComingSoonItem(m),
        bookable: (await getNextShowtime(m.id)) !== null,
      })),
    ),
  ]);
  const next = comingItems[0] ?? null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MovieTheater",
    name: siteConfig.name,
    url: env.NEXT_PUBLIC_SITE_URL,
    telephone: siteConfig.cinema.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.cinema.address,
      addressLocality: siteConfig.cinema.city,
    },
  };

  return (
    <div className="flex flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Nav variant="landing" />
      <main className="flex-1">
        <h1 className="sr-only">{siteConfig.name}: movies, showtimes and tickets</h1>
        <HeroShowcase slides={slides} />
        <NowShowing
          dates={dates}
          movies={nowShowing.map(toMovieTile)}
          initialRows={todayRows}
        />
        <Experiences halls={halls} />
        <ComingSoonSection items={comingItems} />
        <OffersBento offers={offers} />
        <MembersCta
          upcoming={
            next && {
              title: next.title,
              opens: `${next.opensWeekday}, ${next.opensLabel}`,
            }
          }
          nowShowing={nowShowing[0]?.title ?? null}
        />
      </main>
      <Footer />
      <MobileTicketBar />
    </div>
  );
}
