import type { Metadata } from "next";
import { ScreenCard } from "@/components/cards/screen-card";
import { PageShell } from "@/components/page-shell";
import { getScreenTypes } from "@/server/queries";

export const metadata: Metadata = { title: "Screens" };
export const revalidate = 60;

export default async function ScreensPage() {
  const screens = await getScreenTypes();
  return (
    <PageShell
      title="Experiences."
      subtitle="Three halls: Standard in C1, Dolby Atmos in C2, IMAX in C3."
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {screens.map((s) => (
          <li key={s.id}>
            <ScreenCard screen={s} />
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
