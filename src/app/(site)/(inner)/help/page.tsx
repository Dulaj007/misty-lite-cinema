import type { Metadata } from "next";
import { ComingSoon, PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Help & FAQ" };

export default function Page() {
  return (
    <PageShell title="Help & FAQ">
      <ComingSoon phase="a later phase" />
    </PageShell>
  );
}
