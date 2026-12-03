import type { Metadata } from "next";
import { OfferTile } from "@/components/cards/offer-tile";
import { PageShell } from "@/components/page-shell";
import { getOffers } from "@/server/queries";

export const metadata: Metadata = { title: "Offers & Deals" };
export const revalidate = 60;

export default async function OffersPage() {
  const offers = await getOffers();
  return (
    <PageShell title="More movie. Less money.">
      <div className="grid gap-5 md:grid-cols-2">
        {offers.map((o) => (
          <OfferTile key={o.id} offer={o} size="wide" />
        ))}
      </div>
    </PageShell>
  );
}
