import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";

export function PageShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <Container as="section" className="py-14 md:py-20">
      <SectionHeader title={title} subtitle={subtitle} />
      {children}
    </Container>
  );
}

export function ComingSoon({ phase }: { phase: string }) {
  return (
    <p className="border-line-strong text-muted rounded-[12px] border border-dashed p-8 text-center text-sm">
      This page is a placeholder. The full experience arrives in {phase}.
    </p>
  );
}
