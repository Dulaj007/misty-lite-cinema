"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          /* clipboard unavailable */
        }
      }}
      aria-label={`Copy promo code ${code}`}
      className="relative z-10 inline-flex h-9 items-center gap-2 rounded-full bg-white/[0.12] px-4 font-mono text-[13px] tracking-[0.08em] text-white backdrop-blur-xl transition-colors duration-300 hover:bg-white/[0.22]"
    >
      {code}
      {copied ? (
        <Check className="size-3.5" aria-hidden />
      ) : (
        <Copy className="size-3.5" aria-hidden />
      )}
      <span className="sr-only" role="status">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}
