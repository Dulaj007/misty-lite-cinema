import Link from "next/link";
import { cn } from "@/lib/utils";

interface ChipProps {
  selected?: boolean;
  disabled?: boolean;
  soldOut?: boolean;
  almostFull?: boolean;
  href?: string;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  "aria-label"?: string;
  "aria-pressed"?: boolean;
}

/** Pill for showtimes, days and filters: default, selected, almost-full, sold-out and disabled states. */
export function Chip({
  selected,
  disabled,
  soldOut,
  almostFull,
  href,
  className,
  children,
  ...rest
}: ChipProps) {
  const isDisabled = disabled || soldOut;
  const cls = cn(
    "relative inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[15px] font-medium tabular-nums transition-[background-color,color] duration-300 ease-apple",
    selected ? "bg-white text-black" : "bg-white/[0.08] text-fg hover:bg-white/[0.16]",
    isDisabled && "pointer-events-none text-subtle line-through opacity-50",
    className,
  );
  const dot =
    almostFull && !isDisabled ? (
      <span
        aria-hidden
        className="bg-warn absolute -top-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-black"
      />
    ) : null;

  if (href && !isDisabled) {
    return (
      <Link href={href} className={cls} {...rest}>
        {children}
        {dot}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={cls}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      {...rest}
    >
      {children}
      {dot}
    </button>
  );
}
