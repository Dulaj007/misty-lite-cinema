import type { Metadata } from "next";
import { ComingSoon, PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Privacy" };

export default function Page() {
  return (
    <PageShell title="Privacy">
      <ComingSoon phase="a later phase" />
    </PageShell>
  );
}
