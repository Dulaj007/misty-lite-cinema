"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { subscribeNewsletter } from "@/server/actions/newsletter";

export function NewsletterForm() {
  const [pending, start] = useTransition();
  const [state, setState] = useState<{ ok: boolean; msg: string } | null>(null);

  return (
    <form
      noValidate
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        start(async () => {
          const res = await subscribeNewsletter({
            email: String(fd.get("email") ?? ""),
            consent: fd.get("consent") === "on",
          });
          setState(
            res.ok
              ? { ok: true, msg: "You are on the list. Thank you!" }
              : { ok: false, msg: res.error },
          );
          if (res.ok) form.reset();
        });
      }}
    >
      <div className="flex gap-2">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@email.com"
          className="text-fg placeholder:text-subtle h-11 min-w-0 flex-1 rounded-full bg-white/[0.07] px-5 text-[15px] ring-1 ring-white/10 ring-inset focus:ring-white/40 focus:outline-none"
        />
        <Button type="submit" size="md" disabled={pending}>
          {pending ? "…" : "Subscribe"}
        </Button>
      </div>
      <label className="text-muted flex items-start gap-2 text-[12px] leading-relaxed">
        <input type="checkbox" name="consent" className="mt-0.5 size-4 accent-white" />
        <span>
          Yes, email me about new releases, offers and events. Unsubscribe anytime.
        </span>
      </label>
      <p
        role="status"
        aria-live="polite"
        className={state?.ok ? "text-success text-xs" : "text-danger text-xs"}
      >
        {state?.msg}
      </p>
    </form>
  );
}
