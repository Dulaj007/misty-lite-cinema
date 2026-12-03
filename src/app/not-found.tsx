import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center px-4 py-32 text-center">
      <div>
        <p className="text-muted text-xs tracking-[0.3em] uppercase">Error 404</p>
        <h1 className="mt-4 text-[56px] leading-none font-semibold tracking-[-0.05em] md:text-[88px]">
          Scene not found
        </h1>
        <p className="text-muted mt-4">
          The page you are looking for has left the theater.
        </p>
        <Link href="/" className={buttonClasses("primary", "md", "mt-8")}>
          Back to home
        </Link>
      </div>
    </main>
  );
}
