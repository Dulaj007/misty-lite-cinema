import type { Metadata } from "next";
import { ComingSoon, PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Contact" };

export default function Page() {
  return (
    <PageShell title="Contact">
      <ComingSoon phase="a later phase" />
    </PageShell>
  );
}
