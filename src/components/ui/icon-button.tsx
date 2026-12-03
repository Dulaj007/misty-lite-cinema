import { cn } from "@/lib/utils";

export function IconButton({
  className,
  label,
  ...props
}: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "ease-apple grid size-11 place-items-center rounded-full bg-white/10 text-white backdrop-blur-xl transition-[background-color,transform] duration-300 hover:bg-white/20 active:scale-95 disabled:pointer-events-none disabled:opacity-30",
        className,
      )}
      {...props}
    />
  );
}
