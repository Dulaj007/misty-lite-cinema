import type { Metadata } from "next";
import { ComingSoon, PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return (
    <PageShell title="Sign in">
      <ComingSoon phase="Phase 3" />
    </PageShell>
  );
}
