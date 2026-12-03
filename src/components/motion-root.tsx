"use client";

import { MotionConfig } from "motion/react";

/** Respects prefers-reduced-motion for every motion component below. */
export function MotionRoot({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
