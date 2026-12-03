"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Play, X } from "lucide-react";
import { useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { parseVideo } from "@/lib/video";
import { cn } from "@/lib/utils";

/** A button that opens a trailer (YouTube / Vimeo embed or a video file) in a modal. */
export function TrailerButton({
  url,
  title,
  variant = "ghost",
  size = "md",
  className,
  tabIndex,
  label = "Watch Trailer",
}: {
  url: string;
  title: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  tabIndex?: number;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const video = parseVideo(url);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className={cn(buttonClasses(variant, size), className)}
        tabIndex={tabIndex}
      >
        <Play className="size-3.5" aria-hidden /> {label}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-sm" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 z-[90] w-[min(960px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 outline-none"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">{`${title} trailer`}</Dialog.Title>
          <div className="aspect-video overflow-hidden rounded-[22px] bg-black ring-1 ring-white/10">
            {open &&
              (video.kind === "iframe" ? (
                <iframe
                  src={video.src}
                  title={`${title} trailer`}
                  className="size-full"
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : (
                <video src={video.src} controls autoPlay className="size-full" />
              ))}
          </div>
          <Dialog.Close
            aria-label="Close trailer"
            className="absolute -top-14 right-0 grid size-10 place-items-center rounded-full bg-white/10 text-white backdrop-blur-xl transition-colors hover:bg-white/20"
          >
            <X className="size-5" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
