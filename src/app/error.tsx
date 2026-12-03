"use client";

import { Button } from "@/components/ui/button";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid flex-1 place-items-center px-4 py-32 text-center">
      <div>
        <h1 className="text-[48px] leading-none font-semibold tracking-[-0.045em]">
          Something went wrong
        </h1>
        <p className="text-muted mt-4">An unexpected error occurred. Please try again.</p>
        <Button onClick={reset} className="mt-8">
          Try again
        </Button>
      </div>
    </main>
  );
}
