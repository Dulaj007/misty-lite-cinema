import { ChevronRight, Lock, Popcorn, Ticket } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Offer } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CopyCode } from "./copy-code";

type Size = "xl" | "wide" | "sm";

function headline(offer: Offer): string | null {
  if (offer.type === "PERCENT_OFF" && offer.value) return `${offer.value}%`;
  if (offer.type === "BOGO") return "2 for 1";
  return null;
}

/** Bento tile: huge type first, imagery as atmosphere. */
export function OfferTile({
  offer,
  size = "sm",
  className,
}: {
  offer: Offer;
  size?: Size;
  className?: string;
}) {
  const big = headline(offer);
  const Icon = offer.membersOnly ? Lock : offer.type === "COMBO" ? Popcorn : Ticket;
  const withImage = size !== "sm";

  return (
    <article
      className={cn(
        "group bg-surface relative isolate flex min-h-[280px] flex-col overflow-hidden rounded-[28px] p-7 md:p-8",
        className,
      )}
    >
      {withImage ? (
        <>
          <Image
            src={offer.imageUrl}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 640px"
            className="ease-apple -z-10 object-cover opacity-70 transition-transform duration-[1.4s] group-hover:scale-105"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/55 to-black/10" />
        </>
      ) : (
        <div className="absolute -top-16 -right-16 -z-10 size-64 rounded-full bg-white/[0.06] blur-3xl transition-transform duration-700 group-hover:scale-125" />
      )}

      <p className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-white/60 uppercase">
        {offer.membersOnly && big && (
          <Lock className="size-3.5" aria-label="Members only" />
        )}
        {offer.tag}
      </p>

      {big ? (
        <p
          aria-hidden
          className={cn(
            "mt-4 leading-[0.85] font-semibold tracking-[-0.06em]",
            size === "xl" ? "text-[112px] md:text-[168px]" : "text-[64px] md:text-[72px]",
          )}
        >
          {big}
          <span className="ml-1.5 align-baseline text-[0.24em] tracking-[-0.01em] text-white/60">
            off
          </span>
        </p>
      ) : (
        <Icon
          className="mt-5 size-14 text-white/85 md:size-[60px]"
          strokeWidth={1.25}
          {...(offer.membersOnly ? { "aria-label": "Members only" } : { "aria-hidden": true })}
        />
      )}

      <div className={cn("mt-auto", size === "sm" ? "pt-6" : "pt-8")}>
        <h3
          className={cn(
            "font-semibold tracking-[-0.025em]",
            size === "xl" ? "text-[32px] md:text-[40px]" : "text-[24px]",
          )}
        >
          <Link
            href={`/offers/${offer.slug}`}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {offer.title}
          </Link>
        </h3>
        <p
          className={cn(
            "mt-2 text-white/70",
            size === "xl" ? "text-[19px]" : "text-[15px]",
          )}
        >
          {offer.description}
        </p>
        {size !== "sm" && <p className="mt-2 text-[13px] text-white/45">{offer.validity}</p>}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {offer.membersOnly ? (
            <Link
              href="/login"
              className="relative z-10 inline-flex h-9 items-center gap-1 rounded-full bg-white px-4 text-[14px] font-medium text-black transition-colors hover:bg-white/85"
            >
              Sign in to unlock
            </Link>
          ) : (
            <>
              {offer.promoCode && <CopyCode code={offer.promoCode} />}
              <span className="inline-flex items-center gap-1 text-[15px] font-medium text-white/90">
                Learn more{" "}
                <ChevronRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
