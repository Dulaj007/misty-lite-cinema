import type { Metadata } from "next";
import { MovieCard } from "@/components/cards/movie-card";
import { PageShell } from "@/components/page-shell";
import { toMovieTile } from "@/lib/movie-card-data";
import { getMovies } from "@/server/queries";

export const metadata: Metadata = { title: "Movies" };
export const revalidate = 60;

export default async function MoviesPage() {
  const [now, soon] = await Promise.all([
    getMovies({ statuses: ["NOW_SHOWING"] }),
    getMovies({ statuses: ["COMING_SOON"] }),
  ]);
  return (
    <>
      {[
        { id: "now-showing", title: "Now showing.", list: now },
        { id: "coming-soon", title: "Coming soon.", list: soon },
      ].map(({ id, title, list }) => (
        <div key={id} id={id} className="scroll-mt-20">
          <PageShell title={title}>
            <ul className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
              {list.map((m, i) => (
                <li key={m.id}>
                  <MovieCard
                    movie={toMovieTile(m)}
                    priority={id === "now-showing" && i < 4}
                    bookHref={id === "now-showing" ? `/movies/${m.slug}#showtimes` : undefined}
                  />
                </li>
              ))}
            </ul>
          </PageShell>
        </div>
      ))}
    </>
  );
}
