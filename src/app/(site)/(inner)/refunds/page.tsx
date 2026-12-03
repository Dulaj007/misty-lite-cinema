import type { Metadata } from "next";
import { ComingSoon, PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Refund policy" };

export default function Page() {
  return (
    <PageShell title="Refund policy">
      <ComingSoon phase="a later phase" />
    </PageShell>
  );
}
