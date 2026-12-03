import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { TrailerButton } from "@/components/trailer-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { IconButton } from "@/components/ui/icon-button";
import { SectionHeader } from "@/components/ui/section-header";
import { Skeleton } from "@/components/ui/skeleton";

// Hidden component gallery: noindex, excluded from sitemap, disallowed in robots.
export const metadata: Metadata = {
  title: "UI kit",
  robots: { index: false, follow: false },
};

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-line space-y-4 border-t py-8">
      <h2 className="text-muted text-xs font-semibold tracking-[0.14em] uppercase">
        {title}
      </h2>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </section>
  );
}

export default function UiKit() {
  return (
    <Container className="py-16">
      <SectionHeader
        title="UI Kit"
        subtitle="Every shared component and state."
        right={<Badge variant="solid">dev only</Badge>}
      />

      <Block title="Button / variants">
        <Button>Book Tickets</Button>
        <Button variant="secondary">View showtimes</Button>
        <Button variant="ghost">Watch trailer</Button>
        <Button disabled>Disabled</Button>
      </Block>
      <Block title="Button / sizes">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
      </Block>
      <Block title="Chip / states">
        <Chip>6:45 PM</Chip>
        <Chip selected>7:30 PM</Chip>
        <Chip almostFull>9:00 PM</Chip>
        <Chip soldOut>10:15 PM</Chip>
        <Chip disabled>Disabled</Chip>
      </Block>
      <Block title="Badge">
        <Badge>PG-13</Badge>
        <Badge variant="format">IMAX</Badge>
        <Badge variant="format">Dolby Atmos</Badge>
        <Badge variant="solid">Members</Badge>
      </Block>
      <Block title="IconButton">
        <IconButton label="Previous">
          <ChevronLeft className="size-4" />
        </IconButton>
        <IconButton label="Disabled" disabled>
          <ChevronLeft className="size-4" />
        </IconButton>
      </Block>
      <Block title="Card">
        <Card className="text-muted hover:border-line-strong w-72 p-5 text-sm">
          Surface card with hairline border.
        </Card>
      </Block>
      <Block title="Skeleton">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="size-16 rounded-full" />
      </Block>
      <Block title="Trailer modal (placeholder video)">
        <TrailerButton
          url="https://www.youtube.com/watch?v=aqz-KE-bpKQ"
          title="Demo"
          label="Open trailer"
        />
      </Block>
      <Block title="Color tokens">
        {[
          "bg",
          "elevated",
          "surface",
          "surface-2",
          "fg",
          "muted",
          "subtle",
          "warn",
          "danger",
          "success",
        ].map((c) => (
          <div key={c} className="text-muted space-y-1 text-center text-[10px]">
            <div
              className={`border-line size-14 rounded-[8px] border bg-${c}`}
              style={{ backgroundColor: `var(--color-${c})` }}
            />
            {c}
          </div>
        ))}
      </Block>
    </Container>
  );
}
