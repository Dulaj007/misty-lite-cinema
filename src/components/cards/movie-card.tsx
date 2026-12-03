import { Ticket } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export interface MovieTile {
  id: string;
  slug: string;
  title: string;
  posterUrl: string;
  accent: string;
  rating: string;
  meta: string; // "Drama · 1h 52m" or "Opens December 18"
}

/**
 * Big poster, clear title, nothing hidden behind hover. Booking actions are always visible:
 * a "Book now" tag on the poster (when `bookHref` is set) and showtimes passed as children.
 */
export function MovieCard({
  movie,
  children,
  priority,
  bookHref,
}: {
  movie: MovieTile;
  children?: React.ReactNode;
  priority?: boolean;
  bookHref?: string;
}) {
  const href = `/movies/${movie.slug}`;
  return (
    <article style={{ "--accent": movie.accent } as React.CSSProperties}>
      {/* The lift lives on this wrapper so the poster and its Book tag move together. */}
      <div className="group/poster ease-apple relative transition-transform duration-500 hover:-translate-y-1.5">
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden
          className="bg-surface ease-apple relative block aspect-[2/3] overflow-hidden rounded-[18px] transition-shadow duration-500 group-hover/poster:shadow-[0_30px_80px_-24px_var(--accent)] sm:rounded-[22px]"
        >
          <Image
            src={movie.posterUrl}
            alt=""
            fill
            priority={priority}
            sizes="(max-width: 768px) 46vw, (max-width: 1024px) 31vw, 300px"
            className="ease-apple object-cover transition-transform duration-700 group-hover/poster:scale-[1.03]"
          />
          <span className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-white/10 ring-inset" />
          {bookHref && (
            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />
          )}
        </Link>
        {bookHref && (
          <Link
            href={bookHref}
            className="group/book ease-apple absolute bottom-2.5 left-2.5 inline-flex h-8 items-center gap-1.5 rounded-full bg-white pr-3 pl-2.5 text-[13px] font-semibold text-black shadow-[0_8px_24px_-6px_rgba(0,0,0,0.7)] transition-[transform,background-color] duration-300 hover:bg-white/90 active:scale-[0.96] sm:bottom-3.5 sm:left-3.5 sm:h-9 sm:pr-3.5 sm:pl-3 sm:text-[14px]"
          >
            <Ticket
              className="ease-apple size-3.5 transition-transform duration-500 group-hover/book:-rotate-12 sm:size-4"
              aria-hidden
            />
            Book now
            <span className="sr-only">: {movie.title}</span>
          </Link>
        )}
      </div>
      <h3 className="mt-4 text-[17px] leading-tight font-semibold tracking-[-0.02em] sm:mt-5 sm:text-[20px] lg:text-[22px]">
        <Link href={href} className="hover:underline hover:underline-offset-4">
          {movie.title}
        </Link>
      </h3>
      <p className="text-muted mt-2 flex items-center gap-2 text-[13px] sm:text-[15px]">
        <Badge>{movie.rating}</Badge>
        <span className="truncate">{movie.meta}</span>
      </p>
      {children ? <div className="mt-4">{children}</div> : null}
    </article>
  );
}
