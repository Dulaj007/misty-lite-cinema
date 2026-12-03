import { cn } from "@/lib/utils";

type Variant = "rating" | "format" | "solid";

const styles: Record<Variant, string> = {
  rating: "rounded-[5px] px-1.5 py-0.5 ring-1 ring-inset ring-white/30 text-white/80",
  format: "rounded-full bg-white/10 px-2.5 py-1 text-white/80",
  solid: "rounded-full bg-white px-2.5 py-1 text-black",
};

export function Badge({
  variant = "rating",
  className,
  ...props
}: React.ComponentProps<"span"> & { variant?: Variant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center text-[11px] leading-none font-semibold tracking-[0.06em] uppercase",
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}
