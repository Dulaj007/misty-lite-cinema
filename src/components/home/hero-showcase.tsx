"use client";

import { ChevronRight, Pause, Play } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { TrailerButton } from "@/components/trailer-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { HeroSlide } from "@/lib/types";
import { cn } from "@/lib/utils";

const DURATION_MS = 7000;
const EASE = [0.16, 1, 0.3, 1] as const;

const group: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.2 } },
  exit: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(14px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 1, ease: EASE },
  },
  exit: {
    opacity: 0,
    y: -12,
    filter: "blur(10px)",
    transition: { duration: 0.35, ease: "easeIn" },
  },
};

/* ---------------------------------- visuals --------------------------------- */

function ArtPicture({ slide, priority }: { slide: HeroSlide; priority: boolean }) {
  const common = { alt: "", fill: true, sizes: "100vw", priority } as const;
  const { props: desktop } = getImageProps({ ...common, src: slide.bgImageUrl! });
  const mobile = slide.bgImageMobileUrl
    ? getImageProps({ ...common, src: slide.bgImageMobileUrl }).props
    : null;
  const { alt: _alt, ...img } = desktop;
  void _alt;
  return (
    <picture>
      {mobile && (
        <source media="(max-width: 767px)" srcSet={mobile.srcSet} sizes="100vw" />
      )}
      <img
        {...img}
        alt=""
        className="absolute inset-0 size-full object-cover object-[50%_30%]"
      />
    </picture>
  );
}

function PosterAmbient({ slide, priority }: { slide: HeroSlide; priority: boolean }) {
  return (
    <>
      {/* Phones are portrait: the poster itself is the perfect full-screen art. */}
      <Image
        src={slide.posterUrl!}
        alt=""
        fill
        sizes="100vw"
        priority={priority}
        className="object-cover object-top md:hidden"
      />
      {/* Larger screens: the film's still as ambience if there is one, else a blurred poster wash. */}
      <div className="absolute inset-0 hidden md:block">
        {slide.bgImageUrl ? (
          <Image
            src={slide.bgImageUrl}
            alt=""
            fill
            sizes="100vw"
            className="scale-105 object-cover blur-[3px] brightness-[0.6] saturate-[1.2]"
          />
        ) : (
          <Image
            src={slide.posterUrl!}
            alt=""
            fill
            sizes="240px"
            className="scale-125 object-cover blur-[70px] brightness-[0.5] saturate-[1.5]"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(55% 70% at 74% 50%, ${slide.accent}66, transparent 70%)`,
          }}
        />
      </div>
    </>
  );
}

const posterIn: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(14px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 1.1, ease: EASE },
  },
  exit: {
    opacity: 0,
    y: -12,
    filter: "blur(10px)",
    transition: { duration: 0.35, ease: "easeIn" },
  },
};

/** The film's poster beside the copy (md+); a double feature fans out both posters. */
function HeroPosters({
  posters,
  accent,
  right,
  intro,
  priority,
}: {
  posters: string[];
  accent: string;
  right: boolean;
  intro: boolean;
  priority: boolean;
}) {
  if (!posters.length) return null;
  const frame =
    "relative aspect-[2/3] overflow-hidden rounded-[18px] ring-1 ring-white/15";
  const shadow = {
    boxShadow: `0 40px 110px -30px ${accent}b3, 0 24px 48px -24px rgba(0,0,0,0.9)`,
  };
  return (
    <motion.div
      variants={posterIn}
      aria-hidden
      className={cn("hidden shrink-0 md:block", intro && "hero-intro-poster")}
    >
      {posters.length === 1 ? (
        <div
          className={cn(
            frame,
            "w-[clamp(160px,16vw,250px)]",
            right ? "rotate-[2deg]" : "-rotate-[2deg]",
          )}
          style={shadow}
        >
          <Image
            src={posters[0]}
            alt=""
            fill
            sizes="250px"
            priority={priority}
            className="object-cover"
          />
        </div>
      ) : (
        <div className="relative aspect-[1/1.04] w-[clamp(220px,22vw,330px)]">
          {posters.slice(0, 2).map((src, i) => (
            <div
              key={src}
              className={cn(
                frame,
                "absolute w-[66%]",
                i === 0
                  ? "top-[5%] left-0 z-10 -rotate-[7deg]"
                  : "top-0 right-0 rotate-[6deg]",
              )}
              style={shadow}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="220px"
                priority={priority}
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function SlideVisual({
  slide,
  active,
  priority,
}: {
  slide: HeroSlide;
  active: boolean;
  priority: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "ease-apple absolute inset-0 transition-opacity duration-[1400ms]",
        active ? "opacity-100" : "opacity-0",
      )}
    >
      <div className={cn("absolute inset-0", active && "motion-safe:animate-kenburns")}>
        {slide.layout === "art" && slide.bgImageUrl ? (
          <ArtPicture slide={slide} priority={priority} />
        ) : (
          <PosterAmbient slide={slide} priority={priority} />
        )}
      </div>
    </div>
  );
}

/* ---------------------------------- showcase -------------------------------- */

export function HeroShowcase({ slides }: { slides: HeroSlide[] }) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [hovering, setHovering] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  // The first slide's entrance runs in CSS from first paint, so it doesn't wait for
  // hydration (that wait made the copy the late LCP element). Later slides use Motion.
  const [advanced, setAdvanced] = useState(false);
  const touchX = useRef<number | null>(null);

  const count = slides.length;
  const slide = slides[index];
  const nextSlide = slides[(index + 1) % count];
  // Reduced-motion users start paused (WCAG 2.2.2); everyone can toggle.
  const userWantsPause = userPaused ?? !!reduceMotion;
  const paused = userWantsPause || hovering || tabHidden;

  const go = useCallback(
    (i: number) => {
      setAdvanced(true);
      setIndex(((i % count) + count) % count);
    },
    [count],
  );
  const next = useCallback(() => go(index + 1), [go, index]);
  const prev = useCallback(() => go(index - 1), [go, index]);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  if (!slide) return <section className="h-[60svh]" aria-hidden />;
  // Copy on the right (md+) is right-aligned all the way through.
  const right = slide.align === "right";

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured movies"
      data-paused={paused}
      className="relative h-[100svh] min-h-[620px] overflow-hidden bg-black"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") prev();
      }}
      onPointerDown={(e) => {
        if (e.pointerType === "touch") touchX.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (touchX.current === null) return;
        const dx = e.clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
      }}
    >
      {slides.map((s, i) => (
        <SlideVisual key={s.id} slide={s} active={i === index} priority={i === 0} />
      ))}

      {/* Legibility scrims; the bottom one melts into the black page. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/70 to-transparent" />
      {/* Side scrim follows the copy (left or right), crossfading between slides. */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-black/80 via-black/25 to-transparent transition-opacity duration-1000 md:block",
          slide.align === "right" ? "opacity-0" : "opacity-100",
        )}
      />
      <div
        className={cn(
          "pointer-events-none absolute inset-0 hidden bg-gradient-to-l from-black/80 via-black/25 to-transparent transition-opacity duration-1000 md:block",
          slide.align === "right" ? "opacity-100" : "opacity-0",
        )}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-black via-black/60 to-transparent" />

      {/* Copy, with the poster(s) on the outer side: [poster | text] or [text | poster]. */}
      <div className="relative z-20 mx-auto flex h-full w-full max-w-[1280px] flex-col justify-end px-5 pb-28 sm:px-6 md:pb-36 lg:px-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.id}
            variants={group}
            initial="hidden"
            animate="show"
            exit="exit"
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}: ${slide.title}`}
            className={cn(
              "md:flex md:items-center md:gap-10 lg:gap-14",
              right && "md:ml-auto md:flex-row-reverse",
            )}
          >
            <HeroPosters
              posters={slide.posters}
              accent={slide.accent}
              right={right}
              intro={!advanced}
              priority={index === 0}
            />
            <div
              className={cn(
                "max-w-[640px] min-w-0",
                right && "md:max-w-[600px] md:text-right",
                !advanced && "hero-intro",
              )}
            >
              <motion.p
                variants={item}
                className={cn(
                  "mb-5 flex items-center gap-2.5 text-[13px] font-semibold tracking-[0.16em] text-white/75 uppercase",
                  right && "md:justify-end",
                )}
              >
                <span
                  className="size-1.5 rounded-full"
                  style={{ background: slide.accent }}
                />
                {slide.eyebrow}
              </motion.p>

              <motion.div variants={item}>
                {slide.titleLogoUrl ? (
                  <h2 className={cn("w-[min(86vw,600px)] max-w-full", right && "md:ml-auto")}>
                    <Image
                      src={slide.titleLogoUrl}
                      alt={slide.title}
                      width={0}
                      height={0}
                      sizes="(max-width: 768px) 86vw, 600px"
                      style={{ width: "100%", height: "auto" }}
                      priority={index === 0}
                    />
                  </h2>
                ) : (
                  <h2 className="text-[clamp(44px,6.4vw,92px)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance">
                    {slide.title}
                  </h2>
                )}
              </motion.div>

              {slide.tagline && (
                <motion.p
                  variants={item}
                  className={cn(
                    "mt-5 max-w-[34ch] text-[clamp(18px,1.7vw,24px)] leading-snug text-white/80",
                    right && "md:ml-auto",
                  )}
                >
                  {slide.tagline}
                </motion.p>
              )}

              {(slide.rating || slide.meta.length > 0) && (
                <motion.p
                  variants={item}
                  className={cn(
                    "mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] text-white/60",
                    right && "md:justify-end",
                  )}
                >
                  {slide.rating && <Badge>{slide.rating}</Badge>}
                  {slide.meta.map((m, i) => (
                    <span key={m} className="flex items-center gap-2.5">
                      {(i > 0 || slide.rating) && <span aria-hidden>·</span>}
                      {m}
                    </span>
                  ))}
                </motion.p>
              )}

              <motion.div
                variants={item}
                className={cn(
                  "mt-8 flex flex-wrap items-center gap-3",
                  right && "md:justify-end",
                )}
              >
                <Button href={slide.primary.href} size="lg">
                  {slide.primary.label}
                  <span className="sr-only"> for {slide.title}</span>
                </Button>
                {slide.trailerUrl && (
                  <TrailerButton
                    url={slide.trailerUrl}
                    title={slide.title}
                    variant="secondary"
                    size="lg"
                  />
                )}
              </motion.div>

              {slide.nextShow && (
                <motion.div variants={item} className="mt-6">
                  <Link
                    href={slide.nextShow.href}
                    className="group inline-flex items-center gap-2.5 text-[15px] text-white/85 transition-colors hover:text-white"
                  >
                    <span className="relative flex size-2">
                      <span className="bg-success absolute inline-flex size-full rounded-full opacity-70 motion-safe:animate-ping" />
                      <span className="bg-success relative size-2 rounded-full" />
                    </span>
                    {slide.nextShowLead}: {slide.nextShow.label}
                    <ChevronRight
                      className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                </motion.div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      {count > 1 && (
        <div className="absolute inset-x-0 bottom-0 z-30">
          <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-6 px-5 pb-8 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <div
                role="tablist"
                aria-label="Choose a featured movie"
                className="flex items-center gap-1.5"
              >
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    role="tab"
                    aria-selected={i === index}
                    aria-label={`Show ${s.title}`}
                    onClick={() => go(i)}
                    className={cn(
                      "group ease-apple relative h-6 transition-[width] duration-500",
                      i === index ? "w-12 md:w-16" : "w-6 md:w-8",
                    )}
                  >
                    <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-white/25 transition-colors group-hover:bg-white/45">
                      {i === index && (
                        <span
                          key={`${s.id}-${index}`}
                          className="hero-progress-fill absolute inset-0 rounded-full bg-white"
                          style={
                            { "--duration": `${DURATION_MS}ms` } as React.CSSProperties
                          }
                          onAnimationEnd={next}
                        />
                      )}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setUserPaused(!userWantsPause)}
                aria-label={userWantsPause ? "Play slideshow" : "Pause slideshow"}
                className="grid size-8 place-items-center rounded-full bg-white/10 text-white backdrop-blur-xl transition-colors hover:bg-white/20"
              >
                {userWantsPause ? (
                  <Play className="size-3.5 fill-current" />
                ) : (
                  <Pause className="size-3.5 fill-current" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={next}
              className="group hidden items-center gap-3 rounded-2xl bg-white/[0.08] p-2 pr-5 text-left backdrop-blur-xl transition-colors duration-300 hover:bg-white/[0.16] lg:flex"
            >
              <span className="bg-surface relative h-14 w-10 overflow-hidden rounded-lg">
                <Image
                  src={nextSlide.posterUrl ?? nextSlide.bgImageUrl ?? ""}
                  alt=""
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </span>
              <span>
                <span className="block text-[11px] font-semibold tracking-[0.14em] text-white/50 uppercase">
                  Up next
                </span>
                <span className="block max-w-[220px] truncate text-[15px] font-medium">
                  {nextSlide.title}
                </span>
              </span>
              <ChevronRight
                className="size-4 text-white/60 transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden
              />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
