import { Armchair, BadgePercent, BellRing, Check, Zap } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-logo";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

const perks = [
  {
    icon: BellRing,
    title: "Ticket alerts",
    body: "Hear the moment tickets go on sale for the films you follow.",
  },
  {
    icon: Zap,
    title: "48-hour early access",
    body: "Book opening nights before general sale, while the best seats are free.",
  },
  {
    icon: BadgePercent,
    title: "Member-only deals",
    body: "Exclusive discounts and combo offers you won't find anywhere else.",
  },
  {
    icon: Armchair,
    title: "Faster booking",
    body: "Your favourite seats remembered, your tickets saved on your phone.",
  },
];

function Toast({
  title,
  body,
  time,
  className,
}: {
  title: string;
  body: string;
  time: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-[300px] max-w-full gap-3 rounded-[20px] bg-[#1c1c1f]/90 p-3.5 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.95)] ring-1 ring-white/10 backdrop-blur-2xl",
        className,
      )}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-black ring-1 ring-white/10">
        <BrandMark className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2 text-[11px] text-white/45">
          <span className="font-semibold tracking-[0.06em] uppercase">Misty Lite</span>
          <span>{time}</span>
        </span>
        <span className="mt-0.5 block text-[14px] leading-snug font-semibold">
          {title}
        </span>
        <span className="mt-0.5 block text-[13px] leading-snug text-white/65">
          {body}
        </span>
      </span>
    </div>
  );
}

/** The member card: brand gradient, mist bands, a sweeping sheen, tilted until you hover. */
function MemberCard() {
  return (
    <div className="group/card [perspective:1400px]">
      <div
        className="card-sheen ease-apple relative aspect-[1.586] w-full [transform:rotateX(10deg)_rotateY(-16deg)_rotateZ(-5deg)] overflow-hidden rounded-[22px] p-5 shadow-[0_50px_120px_-30px_rgba(255,120,60,0.55),0_30px_60px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/20 transition-transform duration-700 group-hover/card:[transform:rotateX(0)_rotateY(0)_rotateZ(0)] sm:rounded-[26px] sm:p-7"
        style={{
          background:
            "radial-gradient(90% 90% at 0% 0%, rgba(255,186,90,0.95), transparent 55%), radial-gradient(100% 100% at 100% 100%, rgba(232,51,107,0.95), transparent 60%), linear-gradient(135deg, #ff7a3d, #a11d4d)",
        }}
      >
        {/* Mist bands, echoing the logo */}
        <div aria-hidden className="absolute inset-x-0 bottom-[22%] space-y-[6%]">
          <div className="ml-[-5%] h-[5px] w-[70%] rounded-full bg-black/15" />
          <div className="ml-[30%] h-[7px] w-[80%] rounded-full bg-black/15" />
          <div className="ml-[-5%] h-[9px] w-[85%] rounded-full bg-black/15" />
        </div>

        <div className="relative flex h-full flex-col justify-between text-black">
          <div className="flex items-start justify-between">
            <span className="grid size-10 place-items-center rounded-full bg-black/85 sm:size-12">
              <BrandMark className="size-6 sm:size-7" />
            </span>
            <span className="rounded-full bg-black/80 px-3 py-1 text-[10px] font-bold tracking-[0.22em] text-white sm:text-[11px]">
              MEMBER
            </span>
          </div>
          <div>
            <p className="text-[26px] leading-none font-semibold tracking-[-0.04em] sm:text-[34px]">
              Misty <span className="font-light">Lite</span>
            </p>
            <p className="mt-1 text-[9px] font-bold tracking-[0.6em] text-black/60 sm:text-[10px]">
              CINEMA CLUB
            </p>
          </div>
          <div className="flex items-end justify-between text-[10px] font-semibold tracking-[0.16em] text-black/70 sm:text-[11px]">
            <span>YOUR NAME HERE</span>
            <span>EST. 2026</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Home page closer: why a free account is worth it. */
export function MembersCta({
  upcoming,
  nowShowing,
}: {
  upcoming: { title: string; opens: string } | null;
  nowShowing: string | null;
}) {
  return (
    <section aria-labelledby="members-title" className="py-16 md:py-24">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[32px] bg-[#0c0b0d] ring-1 ring-white/[0.07] md:rounded-[40px]">
          {/* Warm stage light behind the card */}
          <div
            aria-hidden
            className="absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(45% 60% at 78% 40%, rgba(255,138,61,0.28), transparent 70%), radial-gradient(40% 50% at 95% 95%, rgba(232,51,107,0.2), transparent 70%), radial-gradient(50% 60% at 0% 0%, rgba(255,255,255,0.05), transparent 70%)",
            }}
          />

          <div className="grid items-center gap-14 p-6 pb-10 sm:p-10 lg:grid-cols-[1fr_1fr] lg:gap-10 lg:p-14 lg:pb-16">
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/[0.07] py-1.5 pr-3.5 pl-2 text-[13px] font-medium text-white/80 ring-1 ring-white/10">
                <span className="grid size-5 place-items-center rounded-full bg-gradient-to-br from-[#ffd98a] via-[#ff8a3d] to-[#e8336b] text-black">
                  <Check className="size-3" strokeWidth={3} aria-hidden />
                </span>
                Free to join · No card needed
              </p>
              <h2
                id="members-title"
                className="mt-5 text-[clamp(44px,6vw,84px)] leading-[0.95] font-semibold tracking-[-0.05em]"
              >
                Members
                <br />
                <span className="bg-gradient-to-r from-[#ffd98a] via-[#ff8a3d] to-[#e8336b] bg-clip-text text-transparent">
                  get more.
                </span>
              </h2>
              <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/70 md:text-[19px]">
                Ticket alerts, early access to the big openings and deals that never reach
                the public. All for a free account.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link
                  href="/login"
                  className="ease-apple inline-flex h-[52px] items-center rounded-full bg-white px-8 text-[17px] font-semibold text-black shadow-[0_16px_50px_-12px_rgba(255,138,61,0.6)] transition-[background-color,transform] duration-300 hover:bg-white/90 active:scale-[0.97]"
                >
                  Join free
                </Link>
                <p className="text-[15px] text-white/55">
                  Already a member?{" "}
                  <Link
                    href="/login"
                    className="font-medium text-white underline-offset-4 hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </Reveal>

            {/* The card, with the notifications members get floating around it */}
            <Reveal delay={0.12}>
              <div aria-hidden className="relative mx-auto max-w-[440px] lg:py-10">
                <MemberCard />
                {upcoming && (
                  <Toast
                    title={`${upcoming.title}: tickets are live`}
                    body={`Members book 48 hours early. Opens ${upcoming.opens}.`}
                    time="now"
                    className="motion-safe:lg:animate-float relative -mt-2 ml-auto max-w-[92%] sm:-mt-10 sm:-mr-6 sm:max-w-full lg:absolute lg:-top-2 lg:-right-10 lg:mt-0 lg:mr-0"
                  />
                )}
                {nowShowing && (
                  <Toast
                    title="Your tickets for tonight"
                    body={`${nowShowing} · 6:45 PM · Hall C1 · Seats F5, F6`}
                    time="9:00 AM"
                    className="relative mt-3 mr-auto max-w-[92%] sm:-ml-6 sm:max-w-full lg:absolute lg:-bottom-4 lg:-left-12 lg:mt-0 lg:ml-0"
                  />
                )}
              </div>
            </Reveal>
          </div>

          <ul className="grid border-t border-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
            {perks.map(({ icon: Icon, title, body }, i) => (
              <li
                key={title}
                className={cn(
                  "flex gap-4 p-6 sm:p-8",
                  i > 0 && "border-t border-white/[0.08] sm:border-t-0",
                  i % 2 === 1 && "sm:border-l sm:border-white/[0.08]",
                  i >= 2 && "sm:border-t sm:border-white/[0.08] lg:border-t-0",
                  i === 2 && "lg:border-l lg:border-white/[0.08]",
                )}
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#ffd98a] via-[#ff8a3d] to-[#e8336b] text-black shadow-[0_10px_30px_-10px_rgba(255,138,61,0.7)]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-[17px] font-semibold">{title}</span>
                  <span className="mt-1 block text-[14px] leading-snug text-white/60">
                    {body}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
