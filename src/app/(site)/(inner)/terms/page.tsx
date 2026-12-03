import type { Metadata } from "next";
import { ComingSoon, PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Terms" };

export default function Page() {
  return (
    <PageShell title="Terms">
      <ComingSoon phase="a later phase" />
    </PageShell>
  );
}
