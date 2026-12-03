"use client";

import { ArrowRight, Ticket } from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { featureIcon } from "@/lib/feature-icons";
import type { HallShowcase, ScreenFormat } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";

const ACCENT: Record<ScreenFormat, string> = {
  STANDARD: "#ffb547",
  DOLBY_ATMOS: "#4cc9f0",
  IMAX: "#8b7bff",
};
/** Tab labels on phones, where three full names don't fit side by side. */
const SHORT: Record<ScreenFormat, string> = {
  STANDARD: "Standard",
  DOLBY_ATMOS: "Atmos",
  IMAX: "IMAX",
};
const DURATION_MS = 6500;
const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The three halls as a showroom: one big hall photo, three big hall tabs (C1 / C2 / C3)
 * that rotate on their own until you pick one, and the chosen hall's facts + booking link.
 */
export function Experiences({ halls }: { halls: HallShowcase[] }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(false);
  const [hover, setHover] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const inView = useInView(panel, { amount: 0.35 });
  const reduce = useReducedMotion();
  if (!halls.length) return null;

  const auto = !reduce && !picked;
  const paused = !inView || hover;
  const h = halls[index];
  const accent = ACCENT[h.type.format];
  const pick = (i: number) => {
    setPicked(true);
    setIndex(i);
  };

  return (
    <section
      id="experiences"
      aria-labelledby="experiences-title"
      className="scroll-mt-20 py-16 md:py-24"
    >
      <Container>
        <Reveal>
          <SectionHeader
            id="experiences-title"
            eyebrow="Our halls"
            title="Three halls. One for every film."
            subtitle="Big blockbuster? Go IMAX. Want to feel every sound? Dolby Atmos. A cosy night for two? Grab a couple box in C1."
          />
        </Reveal>

        <div
          ref={panel}
          data-paused={paused}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          className="bg-surface relative isolate overflow-hidden rounded-[28px] ring-1 ring-white/[0.06] md:rounded-[40px]"
        >
          {/* Hall photos, crossfading */}
          <div className="relative aspect-[16/10] sm:aspect-[16/8] lg:absolute lg:inset-0 lg:aspect-auto">
            {halls.map((x, k) => (
              <Image
                key={x.hall}
                src={x.type.imageUrl}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 1280px"
                className={cn(
                  "ease-apple object-cover transition-[opacity,transform] duration-[1200ms]",
                  k === index ? "scale-100 opacity-100" : "scale-[1.06] opacity-0",
                )}
              />
            ))}
            <div className="from-surface absolute inset-0 bg-gradient-to-t via-transparent to-transparent lg:hidden" />
            <div className="absolute inset-0 hidden bg-gradient-to-r from-black/90 via-black/55 to-black/10 lg:block" />
            <div className="absolute inset-0 hidden bg-gradient-to-t from-black/70 via-transparent to-transparent lg:block" />
            <div
              className="absolute inset-0 transition-[background] duration-1000"
              style={{
                background: `radial-gradient(60% 70% at 15% 100%, ${accent}38, transparent 70%)`,
              }}
            />
          </div>

          {/* Phones/tablets: the tabs ride up over the bottom of the photo */}
          <div className="relative -mt-12 grid sm:-mt-16 lg:mt-0 lg:min-h-[620px] lg:grid-cols-[minmax(0,1fr)_340px]">
            {/* Tabs (phones: a row on top of the details; desktop: a column on the right) */}
            <div
              role="tablist"
              aria-label="Choose a hall"
              className="grid grid-cols-3 gap-2 px-4 pt-4 sm:gap-3 sm:px-6 lg:order-2 lg:flex lg:flex-col lg:justify-center lg:gap-3 lg:px-8 lg:py-8 lg:pl-0"
            >
              {halls.map((x, k) => {
                const on = k === index;
                const a = ACCENT[x.type.format];
                return (
                  <button
                    key={x.hall}
                    type="button"
                    role="tab"
                    id={`hall-tab-${x.hall}`}
                    aria-selected={on}
                    aria-controls="hall-panel"
                    onClick={() => pick(k)}
                    className={cn(
                      "group ease-apple relative overflow-hidden rounded-2xl p-3 text-left ring-1 backdrop-blur-xl transition-[background-color,box-shadow] duration-500 sm:p-4 lg:rounded-3xl lg:p-5",
                      on
                        ? "bg-white/[0.12] ring-white/25"
                        : "bg-black/35 ring-white/[0.08] hover:bg-white/[0.08]",
                    )}
                    style={on ? { boxShadow: `0 20px 60px -24px ${a}` } : undefined}
                  >
                    <span
                      className={cn(
                        "block text-[30px] leading-none font-semibold tracking-[-0.05em] transition-colors duration-500 sm:text-[38px] lg:text-[48px]",
                        !on &&
                          "text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.45)]",
                      )}
                      style={on ? { color: a } : undefined}
                    >
                      {x.hall}
                    </span>
                    <span className="mt-1.5 block truncate text-[13px] font-semibold sm:text-[15px] lg:mt-2 lg:text-[17px]">
                      <span className="sm:hidden">{SHORT[x.type.format]}</span>
                      <span className="hidden sm:inline">{x.type.name}</span>
                    </span>
                    <span className="mt-0.5 hidden text-[13px] leading-snug text-white/55 lg:block">
                      {x.type.tagline}
                    </span>
                    {on && auto && (
                      <span
                        className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10"
                        aria-hidden
                      >
                        <span
                          key={`${x.hall}-${index}`}
                          className="hero-progress-fill block h-full"
                          style={
                            {
                              background: a,
                              "--duration": `${DURATION_MS}ms`,
                            } as React.CSSProperties
                          }
                          onAnimationEnd={() => setIndex((index + 1) % halls.length)}
                        />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Details of the chosen hall */}
            <div
              id="hall-panel"
              role="tabpanel"
              aria-labelledby={`hall-tab-${h.hall}`}
              className="flex flex-col justify-end px-5 pt-6 pb-6 sm:px-8 sm:pb-8 lg:order-1 lg:p-14"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={h.hall}
                  initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    filter: "blur(0px)",
                    transition: { duration: 0.7, ease: EASE },
                  }}
                  exit={{
                    opacity: 0,
                    y: -8,
                    filter: "blur(6px)",
                    transition: { duration: 0.25 },
                  }}
                  className="max-w-[560px]"
                >
                  <p className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.16em] text-white/70 uppercase">
                    <span
                      className="size-1.5 rounded-full"
                      style={{ background: accent }}
                    />
                    Hall {h.hall}
                  </p>
                  <h3 className="mt-3 text-[clamp(38px,5.6vw,76px)] leading-[0.95] font-semibold tracking-[-0.045em]">
                    {h.type.name}
                  </h3>
                  <p className="mt-3 text-[17px] leading-snug text-white/75 md:text-[19px]">
                    {h.type.description}
                  </p>

                  <ul className="mt-5 flex flex-wrap gap-2">
                    {h.type.features.map((f) => {
                      const Icon = featureIcon(f);
                      return (
                        <li
                          key={f}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1.5 text-[13px] font-medium text-white/85 ring-1 ring-white/10 backdrop-blur-xl"
                        >
                          <Icon className="size-3.5" aria-hidden />
                          {f}
                        </li>
                      );
                    })}
                  </ul>

                  <dl className="mt-7 grid max-w-[460px] grid-cols-3 gap-4 border-t border-white/10 pt-5">
                    <div>
                      <dt className="text-[12px] text-white/50">Seats</dt>
                      <dd className="mt-0.5 text-[22px] font-semibold tracking-[-0.02em] tabular-nums sm:text-[26px]">
                        {h.seatCount ?? "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[12px] text-white/50">Tickets from</dt>
                      <dd className="mt-0.5 text-[22px] font-semibold tracking-[-0.02em] tabular-nums sm:text-[26px]">
                        {h.priceFrom ? formatMoney(h.priceFrom).replace("LKR ", "") : "—"}
                        <span className="ml-1 text-[12px] font-medium text-white/50">
                          LKR
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[12px] text-white/50">
                        {h.has3D
                          ? "Seat preview"
                          : h.hasCoupleBoxes
                            ? "Couple boxes"
                            : "Seating"}
                      </dt>
                      <dd className="mt-0.5 text-[22px] font-semibold tracking-[-0.02em] sm:text-[26px]">
                        {h.has3D ? "3D" : h.hasCoupleBoxes ? "Yes" : "Reserved"}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      href={h.nextShow?.href ?? `/schedule`}
                      className="ease-apple inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[16px] font-semibold text-black transition-[background-color,transform] duration-300 hover:bg-white/85 active:scale-[0.97]"
                    >
                      <Ticket className="size-[18px]" aria-hidden />
                      {h.has3D ? "Pick a seat in 3D" : `Book in ${h.hall}`}
                    </Link>
                    <Link
                      href={`/screens/${h.type.slug}`}
                      className="group inline-flex h-12 items-center gap-1.5 rounded-full px-4 text-[15px] font-medium text-white/85 hover:text-white"
                    >
                      About {h.type.name}
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </Link>
                  </div>
                  {h.nextShow && (
                    <p className="mt-3 text-[13px] text-white/50">
                      Next: {h.nextShow.label}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
