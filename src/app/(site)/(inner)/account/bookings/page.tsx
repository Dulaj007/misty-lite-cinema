import type { Metadata } from "next";
import { ComingSoon, PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "My bookings" };

export default function Page() {
  return (
    <PageShell title="My bookings">
      <ComingSoon phase="Phase 3" />
    </PageShell>
  );
}
