import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";

export default function InnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <Nav variant="page" />
      <main className="flex-1 pt-20">{children}</main>
      <Footer />
    </div>
  );
}
