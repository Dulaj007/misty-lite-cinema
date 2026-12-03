"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, Clock, MapPin, Menu, Ticket, UserRound, X } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { siteConfig } from "@/lib/config";
import { cn } from "@/lib/utils";

type NavItem = (typeof siteConfig.nav)[number];

/**
 * Floating glass capsule. It tucks away while you scroll down and comes back the
 * moment you scroll up. A soft highlight slides between links on hover.
 * landing: links jump to sections (scroll-spy marks the current one).
 * page:    links go to routes (the current route is marked).
 */
export function Nav({ variant }: { variant: "landing" | "page" }) {
  const isLanding = variant === "landing";
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [spy, setSpy] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        setScrolled(y > 8);
        if (Math.abs(y - lastY) > 6) {
          setHidden(y > lastY && y > 160);
          lastY = y;
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Scroll-spy (landing): the section crossing the upper third of the viewport.
  useEffect(() => {
    if (!isLanding) return;
    const els = siteConfig.nav
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setSpy(e.target.id);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [isLanding]);

  const active = isLanding
    ? spy
    : (siteConfig.nav.find((n) => n.href.split("#")[0] === pathname)?.id ??
      siteConfig.nav.find((n) => pathname.startsWith(n.href.split("#")[0]))?.id ??
      null);
  const highlight = hover ?? active;
  const hrefFor = (n: NavItem) => (isLanding ? `#${n.id}` : n.href);
  const ticketsHref = isLanding ? "#now-showing" : "/schedule";
  const glass = !isLanding || scrolled;

  return (
    <header
      onFocusCapture={() => setHidden(false)}
      className={cn(
        "ease-apple fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-500 sm:px-4",
        hidden && !menuOpen && "-translate-y-[130%]",
      )}
    >
      <nav
        aria-label="Main"
        className={cn(
          "ease-apple mx-auto grid h-14 max-w-[1240px] grid-cols-[1fr_auto] items-center rounded-full pr-2 pl-3 ring-1 transition-[background-color,box-shadow] duration-500 sm:pl-4 lg:grid-cols-[1fr_auto_1fr]",
          "backdrop-blur-2xl backdrop-saturate-150",
          glass
            ? "bg-[#0b0b0d]/75 shadow-[0_18px_50px_-18px_rgba(0,0,0,0.9)] ring-white/[0.09]"
            : "bg-black/20 ring-white/[0.08]",
        )}
      >
        <Link
          href="/"
          aria-label={`${siteConfig.name}, home`}
          className="justify-self-start rounded-full"
        >
          <BrandLogo />
        </Link>

        <ul
          className="hidden items-center gap-0.5 lg:flex"
          onMouseLeave={() => setHover(null)}
        >
          {siteConfig.nav.map((n) => {
            const on = active === n.id;
            return (
              <li key={n.id}>
                <Link
                  href={hrefFor(n)}
                  aria-current={on ? (isLanding ? "location" : "page") : undefined}
                  onMouseEnter={() => setHover(n.id)}
                  onFocus={() => setHover(n.id)}
                  onBlur={() => setHover(null)}
                  className={cn(
                    "relative flex h-10 items-center rounded-full px-4 text-[14px] font-medium transition-colors duration-300",
                    on || hover === n.id ? "text-white" : "text-white/65",
                  )}
                >
                  {highlight === n.id && (
                    <motion.span
                      layoutId={`nav-pill-${variant}`}
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                      className={cn(
                        "absolute inset-0 rounded-full",
                        on && !hover ? "bg-white/[0.12]" : "bg-white/[0.08]",
                      )}
                    />
                  )}
                  <span className="relative">{n.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center justify-end gap-1.5">
          <Link
            href="/login"
            aria-label="Sign in"
            title="Sign in"
            className="hidden size-10 place-items-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white lg:grid"
          >
            <UserRound className="size-[19px]" aria-hidden />
          </Link>
          <Link
            href={ticketsHref}
            className="ease-apple group inline-flex h-10 items-center gap-2 rounded-full bg-white pr-4 pl-3.5 text-[14px] font-semibold text-black transition-[background-color,transform] duration-300 hover:bg-white/90 active:scale-[0.97]"
          >
            <Ticket
              className="ease-apple size-[17px] transition-transform duration-500 group-hover:-rotate-12"
              aria-hidden
            />
            <span className="sm:hidden">Tickets</span>
            <span className="hidden sm:inline">Book tickets</span>
          </Link>

          <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
            <Dialog.Trigger
              aria-label="Open menu"
              className="grid size-10 place-items-center rounded-full text-white transition-colors hover:bg-white/10 lg:hidden"
            >
              <Menu className="size-5" />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Content
                aria-describedby={undefined}
                className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-black/95 px-3 pt-3 pb-8 backdrop-blur-2xl outline-none"
              >
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <div className="flex h-14 items-center justify-between rounded-full bg-white/[0.06] pr-2 pl-3 ring-1 ring-white/[0.08]">
                  <BrandLogo />
                  <Dialog.Close
                    aria-label="Close menu"
                    className="grid size-10 place-items-center rounded-full bg-white/10"
                  >
                    <X className="size-5" />
                  </Dialog.Close>
                </div>

                <motion.ul
                  initial="hidden"
                  animate="show"
                  variants={{
                    show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
                  }}
                  className="mt-8 flex flex-col px-3"
                >
                  {[...siteConfig.nav, { id: "login", label: "Sign in", href: "/login" } as const].map(
                    (n) => (
                      <motion.li
                        key={n.id}
                        variants={{
                          hidden: { opacity: 0, y: -10, filter: "blur(6px)" },
                          show: {
                            opacity: 1,
                            y: 0,
                            filter: "blur(0px)",
                            transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
                          },
                        }}
                        className="border-b border-white/[0.07]"
                      >
                        <Link
                          href={n.id === "login" ? n.href : hrefFor(n)}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center justify-between py-4 text-[30px] font-semibold tracking-[-0.03em] text-white/90 hover:text-white"
                        >
                          {n.label}
                          <ArrowUpRight className="size-6 text-white/30" aria-hidden />
                        </Link>
                      </motion.li>
                    ),
                  )}
                </motion.ul>

                <div className="mt-auto space-y-5 px-3 pt-10">
                  <Link
                    href={ticketsHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-white text-[17px] font-semibold text-black"
                  >
                    <Ticket className="size-5" aria-hidden /> Book tickets
                  </Link>
                  <div className="space-y-2 text-[14px] text-white/55">
                    <p className="flex items-center gap-2">
                      <MapPin className="size-4 shrink-0" aria-hidden />
                      {siteConfig.cinema.address}
                    </p>
                    <div className="flex gap-2">
                      <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
                      <ul>
                        {siteConfig.cinema.hours.map((h) => (
                          <li key={h.days}>
                            {h.days} · {h.time}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </nav>
    </header>
  );
}
