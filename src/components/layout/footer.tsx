import { ArrowUpRight, Phone } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "@/components/icons";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/lib/config";
import { NewsletterForm } from "./newsletter-form";

const columns = [
  {
    title: "Movies",
    links: [
      { label: "Now showing", href: "/movies" },
      { label: "Coming soon", href: "/movies#coming-soon" },
      { label: "Showtimes", href: "/schedule" },
      { label: "Offers", href: "/offers" },
    ],
  },
  {
    title: "Cinema",
    links: [
      { label: "Our halls", href: "/screens" },
      { label: "Contact", href: "/contact" },
      { label: "FAQ", href: "/help" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "My bookings", href: "/account/bookings" },
    ],
  },
];

const legal = [
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
  { label: "Refunds", href: "/refunds" },
];

const socialIcons = {
  Instagram: InstagramIcon,
  Facebook: FacebookIcon,
  YouTube: YoutubeIcon,
} as const;

export function Footer() {
  const { cinema } = siteConfig;
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] bg-[#050506]">
      {/* Warm projector glow from the bottom, behind the giant wordmark. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%]"
        style={{
          background:
            "radial-gradient(60% 80% at 50% 115%, rgba(255,138,61,0.16), rgba(232,51,107,0.06) 45%, transparent 70%)",
        }}
      />

      <Container className="relative pt-14 md:pt-20">
        <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          {/* Newsletter */}
          <section
            aria-labelledby="footer-news"
            className="bg-surface relative overflow-hidden rounded-[28px] p-7 ring-1 ring-white/[0.06] md:p-10"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-[#ff8a3d]/15 blur-3xl"
            />
            <h2
              id="footer-news"
              className="relative text-[clamp(26px,3vw,38px)] leading-tight font-semibold tracking-[-0.03em]"
            >
              Premieres, first.
            </h2>
            <p className="relative mt-2 max-w-md text-[16px] text-white/60">
              New releases, early bookings and member offers. One email a week, at most.
            </p>
            <div className="relative mt-6 max-w-lg">
              <NewsletterForm />
            </div>
          </section>

          {/* Visit us */}
          <section
            aria-labelledby="footer-visit"
            className="bg-surface flex flex-col rounded-[28px] p-7 ring-1 ring-white/[0.06] md:p-10"
          >
            <h2
              id="footer-visit"
              className="text-[12px] font-semibold tracking-[0.16em] text-white/45 uppercase"
            >
              Visit us
            </h2>
            <address className="mt-3 text-[22px] leading-snug font-semibold tracking-[-0.02em] not-italic">
              {cinema.address}
              <span className="block text-white/55">Sri Lanka</span>
            </address>
            <dl className="mt-6 space-y-2 text-[15px]">
              {cinema.hours.map((h) => (
                <div key={h.days} className="flex justify-between gap-4 border-b border-white/[0.06] pb-2">
                  <dt className="text-white/55">{h.days}</dt>
                  <dd className="tabular-nums">{h.time}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto flex flex-wrap gap-2 pt-7">
              <a
                href={cinema.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="ease-apple inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-5 text-[15px] font-semibold text-black transition-colors hover:bg-white/85"
              >
                Get directions <ArrowUpRight className="size-4" aria-hidden />
              </a>
              <a
                href={`tel:${cinema.phone.replace(/\s/g, "")}`}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white/[0.08] px-5 text-[15px] font-medium transition-colors hover:bg-white/[0.14]"
              >
                <Phone className="size-4" aria-hidden /> {cinema.phone}
              </a>
            </div>
          </section>
        </div>

        <div className="grid gap-12 py-14 md:grid-cols-[1.2fr_2fr] md:py-16">
          <div>
            <Link href="/" aria-label={`${siteConfig.name}, home`} className="inline-block">
              <BrandLogo size="lg" />
            </Link>
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-white/55">
              {siteConfig.tagline}
            </p>
            <ul className="mt-6 flex gap-2">
              {siteConfig.social.map((s) => {
                const Icon = socialIcons[s.name as keyof typeof socialIcons];
                return (
                  <li key={s.name}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.name}
                      className="grid size-11 place-items-center rounded-full bg-white/[0.07] text-white/70 transition-colors hover:bg-white hover:text-black"
                    >
                      <Icon />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {columns.map((c) => (
              <div key={c.title}>
                <h2 className="mb-4 text-[12px] font-semibold tracking-[0.16em] text-white/45 uppercase">
                  {c.title}
                </h2>
                <ul className="space-y-3 text-[16px]">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="text-white/80 transition-colors hover:text-white hover:underline hover:underline-offset-4"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </Container>

      {/* Giant faded wordmark */}
      <p
        aria-hidden
        className="pointer-events-none relative bg-gradient-to-b from-white/[0.14] to-white/0 bg-clip-text pb-[1vw] text-center text-[17vw] leading-[0.86] font-semibold tracking-[-0.06em] whitespace-nowrap text-transparent select-none"
      >
        Misty Lite
      </p>

      <div className="relative border-t border-white/[0.06]">
        <Container className="flex flex-col items-start justify-between gap-3 py-6 text-[13px] text-white/45 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {siteConfig.name} · {cinema.city}
          </p>
          <ul className="flex gap-5">
            {legal.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </footer>
  );
}
