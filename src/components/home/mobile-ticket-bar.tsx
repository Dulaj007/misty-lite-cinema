"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Phones: a floating "Get Tickets" pill once the hero is gone (hidden while showtimes are on screen). */
export function MobileTicketBar() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Hidden while the showtimes or the footer are on screen (it would cover them).
    const targets = [document.getElementById("now-showing"), document.querySelector("footer")];
    const visible = new Set<Element>();
    let pastHero = false;
    const update = () => setShow(pastHero && visible.size === 0);
    const onScroll = () => {
      pastHero = window.scrollY > window.innerHeight * 0.85;
      update();
    };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      update();
    });
    for (const t of targets) if (t) io.observe(t);
    window.addEventListener("scroll", onScroll, { passive: true });
    const raf = requestAnimationFrame(onScroll);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden={!show}
      className={cn(
        "ease-apple fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 transition-[opacity,transform] duration-500 md:hidden",
        show
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      <Link
        href="#now-showing"
        tabIndex={show ? 0 : -1}
        className="flex h-14 w-full max-w-sm items-center justify-between rounded-full bg-white pr-4 pl-6 text-[17px] font-semibold text-black shadow-[0_20px_60px_-10px_rgba(0,0,0,0.9)]"
      >
        Book tickets
        <span className="flex items-center gap-1 text-[14px] font-medium text-black/55">
          Today&apos;s shows <ChevronRight className="size-4" aria-hidden />
        </span>
      </Link>
    </div>
  );
}
