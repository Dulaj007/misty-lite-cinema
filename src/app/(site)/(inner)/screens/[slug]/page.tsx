import { notFound } from "next/navigation";
import Image from "next/image";
import { ComingSoon, PageShell } from "@/components/page-shell";
import { getScreenTypeBySlug, getScreenTypes } from "@/server/queries";

export async function generateStaticParams() {
  return (await getScreenTypes()).map((s) => ({ slug: s.slug }));
}

export default async function ScreenPage({ params }: PageProps<"/screens/[slug]">) {
  const { slug } = await params;
  const screen = await getScreenTypeBySlug(slug);
  if (!screen) notFound();
  return (
    <PageShell title={screen.name} subtitle={screen.tagline}>
      <div className="border-line relative mb-8 aspect-[21/9] overflow-hidden rounded-[12px] border">
        <Image
          src={screen.imageUrl}
          alt=""
          fill
          sizes="1280px"
          className="object-cover"
          priority
        />
      </div>
      <p className="text-muted mb-8 max-w-2xl">{screen.description}</p>
      <ComingSoon phase="Phase 2" />
    </PageShell>
  );
}
