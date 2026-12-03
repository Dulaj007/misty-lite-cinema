import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-white text-black hover:bg-white/85",
  secondary: "bg-white/[0.14] text-white backdrop-blur-xl hover:bg-white/[0.22]",
  ghost: "text-white ring-1 ring-inset ring-white/25 hover:bg-white/10",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[14px]",
  md: "h-11 px-6 text-[15px]",
  lg: "h-[52px] px-7 text-[17px]",
};

export const buttonClasses = (
  variant: Variant = "primary",
  size: Size = "md",
  className?: string,
) =>
  cn(
    "inline-flex shrink-0 select-none items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-[background-color,color,transform] duration-300 ease-apple active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40",
    variants[variant],
    sizes[size],
    className,
  );

type Props = { variant?: Variant; size?: Size } & (
  | ({ href: string } & Omit<React.ComponentProps<typeof Link>, "href">)
  | ({ href?: undefined } & React.ComponentProps<"button">)
);

export function Button({ variant, size, className, ...props }: Props) {
  const cls = buttonClasses(variant, size, className);
  if (props.href !== undefined) {
    return <Link className={cls} {...(props as React.ComponentProps<typeof Link>)} />;
  }
  const { href: _href, ...rest } = props as React.ComponentProps<"button"> & {
    href?: undefined;
  };
  void _href;
  return <button type="button" className={cls} {...rest} />;
}
