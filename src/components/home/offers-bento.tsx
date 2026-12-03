import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { OfferTile } from "@/components/cards/offer-tile";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import type { Offer } from "@/lib/types";

export function OffersBento({ offers }: { offers: Offer[] }) {
  const featured = offers.find((o) => o.isFeatured) ?? offers[0];
  if (!featured) return null;
  const rest = offers.filter((o) => o.id !== featured.id).slice(0, 3);

  return (
    <section
      id="offers"
      aria-labelledby="offers-title"
      className="scroll-mt-20 py-16 md:py-24"
    >
      <Container>
        <Reveal>
          <SectionHeader
            id="offers-title"
            eyebrow="Offers"
            title="More movie. Less money."
            right={
              <Link
                href="/offers"
                className="group inline-flex items-center gap-1 text-[17px] font-medium hover:underline hover:underline-offset-4"
              >
                All offers
                <ChevronRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            }
          />
        </Reveal>
        <Reveal>
          <div className="grid gap-4 md:auto-rows-[minmax(300px,auto)] md:grid-cols-4">
            <OfferTile
              offer={featured}
              size="xl"
              className="md:col-span-2 md:row-span-2"
            />
            {rest.map((o, i) => (
              <OfferTile
                key={o.id}
                offer={o}
                size={i === 0 ? "wide" : "sm"}
                className={i === 0 ? "md:col-span-2" : "md:col-span-1"}
              />
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
