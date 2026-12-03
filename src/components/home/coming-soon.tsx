"use client";

import { CalendarPlus, ChevronRight, Ticket } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { TrailerButton } from "@/components/trailer-modal";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { cn } from "@/lib/utils";

export interface ComingSoonItem {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  posterUrl: string;
  backdropUrl: string | null;
  accent: string;
  rating: string;
  meta: string; // "Sci-Fi · Adventure · 2h 45m"
  opensAt: string; // ISO instant of opening day (cinema midnight)
  opensLabel: string; // "December 18"
  opensMonth: string; // "DEC"
  opensDay: string; // "18"
  opensWeekday: string; // "Thursday"
  calendarUrl: string;
  trailerUrl: string | null;
  /** Opening shows are already on sale. */
  bookable?: boolean;
}

export function ComingSoonSection({ items }: { items: ComingSoonItem[] }) {
  if (!items.length) return null;
  return (
    <section
      id="coming-soon"
      aria-labelledby="coming-soon-title"
      className="scroll-mt-20 py-16 md:py-24"
    >
      <Container>
        <Reveal>
          <SectionHeader
            id="coming-soon-title"
            eyebrow="Coming soon"
            title="Save the date."
            subtitle="Big films opening here soon. Opening nights sell out fast."
            right={
              <Link
                href="/movies#coming-soon"
                className="group text-fg inline-flex items-center gap-1 text-[17px] font-medium hover:underline hover:underline-offset-4"
              >
                All upcoming
                <ChevronRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            }
          />
        </Reveal>
        <div className="grid gap-4 md:gap-5 lg:grid-cols-2">
          {items.map((m, i) => (
            <Reveal key={m.id} delay={i * 0.08}>
              <ComingCard item={m} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

function ComingCard({ item }: { item: ComingSoonItem }) {
  const left = useTimeLeft(item.opensAt);
  return (
    <article className="group bg-surface relative isolate overflow-hidden rounded-[28px] ring-1 ring-white/[0.06]">
      {/* The film's still as the card's backdrop (blurred poster if there isn't one). */}
      <div aria-hidden className="absolute inset-0 -z-10">
        {item.backdropUrl ? (
          <Image
            src={item.backdropUrl}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 640px"
            className="ease-apple object-cover opacity-70 transition-transform duration-[1200ms] group-hover:scale-[1.04]"
          />
        ) : (
          <Image
            src={item.posterUrl}
            alt=""
            fill
            sizes="200px"
            className="scale-125 object-cover opacity-60 blur-[60px] saturate-150"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
      </div>

      <div className="flex gap-5 p-5 sm:gap-7 sm:p-7 md:p-8">
        <Link
          href={`/movies/${item.slug}`}
          tabIndex={-1}
          aria-hidden
          className="ease-apple relative aspect-[2/3] w-[112px] shrink-0 self-start overflow-hidden rounded-[14px] ring-1 ring-white/15 transition-transform duration-700 group-hover:-translate-y-1 sm:w-[160px] sm:rounded-[16px]"
          style={{ boxShadow: `0 30px 70px -24px ${item.accent}aa` }}
        >
          <Image
            src={item.posterUrl}
            alt=""
            fill
            sizes="160px"
            className="object-cover"
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Calendar-style date tile + days to go */}
          <div className="flex items-center gap-3">
            <div
              className="w-12 shrink-0 overflow-hidden rounded-xl bg-white text-center text-black shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)] sm:w-14"
              aria-hidden
            >
              <p
                className="py-0.5 text-[10px] font-bold tracking-[0.12em] text-white sm:text-[11px]"
                style={{ background: item.accent }}
              >
                {item.opensMonth}
              </p>
              <p className="pb-1 text-[22px] leading-tight font-semibold tabular-nums sm:text-[26px]">
                {item.opensDay}
              </p>
            </div>
            <div className="min-w-0 text-[14px] leading-snug sm:text-[15px]">
              <p className="font-semibold">
                Opens {item.opensWeekday}, {item.opensLabel}
              </p>
              <p className="text-white/60">{left ?? " "}</p>
            </div>
          </div>

          <h3 className="mt-4 text-[24px] leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:mt-5 sm:text-[32px]">
            <Link
              href={`/movies/${item.slug}`}
              className="hover:underline hover:underline-offset-4"
            >
              {item.title}
            </Link>
          </h3>
          {item.tagline && (
            <p className="mt-1.5 text-[15px] text-white/75 sm:text-[17px]">
              {item.tagline}
            </p>
          )}
          <p className="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-white/55 sm:text-[14px]">
            <Badge>{item.rating}</Badge>
            {item.meta}
          </p>

          <div className="mt-5 hidden flex-wrap gap-2.5 pt-1 sm:mt-auto sm:flex">
            <Actions item={item} />
          </div>
        </div>
      </div>
      {/* Phones: actions get the full card width. */}
      <div className="flex flex-wrap gap-2.5 px-5 pb-5 sm:hidden">
        <Actions item={item} />
      </div>
    </article>
  );
}

function Actions({ item }: { item: ComingSoonItem }) {
  if (item.bookable) {
    return (
      <>
        <Link
          href={`/movies/${item.slug}#showtimes`}
          className="ease-apple inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold text-black transition-colors hover:bg-white/85"
        >
          <Ticket className="size-4" aria-hidden />
          Book early<span className="sr-only">: {item.title}</span>
        </Link>
        {item.trailerUrl && (
          <TrailerButton
            url={item.trailerUrl}
            title={item.title}
            variant="secondary"
            size="md"
          />
        )}
        <CalendarLink item={item} iconOnly={!!item.trailerUrl} />
      </>
    );
  }
  return (
    <>
      {item.trailerUrl ? (
        <TrailerButton
          url={item.trailerUrl}
          title={item.title}
          variant="primary"
          size="md"
        />
      ) : (
        <Link
          href={`/movies/${item.slug}`}
          className="ease-apple inline-flex h-11 items-center gap-1 rounded-full bg-white px-5 text-[15px] font-semibold text-black transition-colors hover:bg-white/85"
        >
          Details<span className="sr-only">: {item.title}</span>
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      )}
      <CalendarLink item={item} />
    </>
  );
}

function CalendarLink({ item, iconOnly }: { item: ComingSoonItem; iconOnly?: boolean }) {
  return (
    <a
      href={item.calendarUrl}
      target="_blank"
      rel="noreferrer"
      title={iconOnly ? "Add to calendar" : undefined}
      className={cn(
        "ease-apple inline-flex h-11 items-center gap-2 rounded-full bg-white/[0.12] text-[15px] font-medium backdrop-blur-xl transition-colors hover:bg-white/[0.2]",
        iconOnly ? "w-11 justify-center" : "px-5",
      )}
    >
      <CalendarPlus className="size-4" aria-hidden />
      {!iconOnly && "Add to calendar"}
      <span className="sr-only">
        {iconOnly && "Add to calendar"}: {item.title} opening day (opens Google Calendar)
      </span>
    </a>
  );
}

/* A minute-resolution clock shared by all cards; the server renders nothing. */
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 30_000);
  return () => clearInterval(id);
};
const getSnapshot = () => Math.floor(Date.now() / 60_000);
const getServerSnapshot = () => null;

/** "14 days to go" / "Opens tomorrow" / "Opens in 5 hours" / "Out now". */
function useTimeLeft(target: string) {
  const minute = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (minute === null) return null;
  const ms = Date.parse(target) - minute * 60_000;
  if (ms <= 0) return "Out now";
  const hours = Math.ceil(ms / 3_600_000);
  if (hours < 24) return `Opens in ${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.ceil(ms / 86_400_000);
  return days === 1 ? "Opens tomorrow" : `${days} days to go`;
}
