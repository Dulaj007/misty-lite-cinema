import { notFound } from "next/navigation";
import { OfferTile } from "@/components/cards/offer-tile";
import { ComingSoon, PageShell } from "@/components/page-shell";
import { getOfferBySlug, getOffers } from "@/server/queries";

export async function generateStaticParams() {
  return (await getOffers()).map((o) => ({ slug: o.slug }));
}

export default async function OfferPage({ params }: PageProps<"/offers/[slug]">) {
  const { slug } = await params;
  const offer = await getOfferBySlug(slug);
  if (!offer) notFound();
  return (
    <PageShell title={offer.title}>
      <div className="mb-8 max-w-xl">
        <OfferTile offer={offer} size="wide" />
      </div>
      <h2 className="mb-2 text-[17px] font-semibold">Terms</h2>
      <p className="text-muted mb-8 max-w-2xl text-sm">{offer.terms}</p>
      <ComingSoon phase="Phase 2" />
    </PageShell>
  );
}
