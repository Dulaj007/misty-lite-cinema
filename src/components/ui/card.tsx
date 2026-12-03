import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "bg-surface rounded-[22px] transition-colors duration-300",
        className,
      )}
      {...props}
    />
  );
}
