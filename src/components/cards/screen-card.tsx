import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { featureIcon } from "@/lib/feature-icons";
import { FORMAT_SLUGS, type ScreenType } from "@/lib/types";

export function ScreenCard({ screen }: { screen: ScreenType }) {
  return (
    <article className="group bg-surface relative isolate flex aspect-[3/4] w-full flex-col justify-end overflow-hidden rounded-[28px] p-6">
      <Image
        src={screen.imageUrl}
        alt=""
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 45vw, 300px"
        className="ease-apple -z-10 object-cover transition-transform duration-[1.2s] group-hover:scale-105"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/50 to-transparent" />
      {screen.logoUrl && (
        <Image
          src={screen.logoUrl}
          alt=""
          width={96}
          height={20}
          className="mb-3 h-4 w-auto brightness-0 invert"
        />
      )}
      <h3 className="text-[28px] leading-tight font-semibold tracking-[-0.03em]">
        <Link
          href={`/screens/${screen.slug}`}
          className="after:absolute after:inset-0 after:content-['']"
        >
          {screen.name}
        </Link>
      </h3>
      <p className="mt-2 text-[15px] leading-snug text-white/75">{screen.tagline}</p>
      <ul className="mt-4 space-y-1.5 text-[13px] text-white/70">
        {screen.features.slice(0, 3).map((f) => {
          const Icon = featureIcon(f);
          return (
            <li key={f} className="flex items-center gap-2">
              <Icon className="size-3.5 shrink-0" aria-hidden />
              {f}
            </li>
          );
        })}
      </ul>
      <Link
        href={`/schedule?format=${FORMAT_SLUGS[screen.format]}`}
        className="relative z-10 mt-5 inline-flex items-center gap-1 self-start text-[15px] font-medium hover:underline hover:underline-offset-4"
      >
        Showtimes <ChevronRight className="size-4" aria-hidden />
      </Link>
    </article>
  );
}
