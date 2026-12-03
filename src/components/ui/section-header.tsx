import { cn } from "@/lib/utils";

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  right,
  id,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-6 md:mb-14",
        className,
      )}
    >
      <div className="max-w-3xl">
        {eyebrow ? (
          <p className="text-muted mb-3 text-[15px] font-semibold md:text-[17px]">
            {eyebrow}
          </p>
        ) : null}
        <h2
          id={id}
          className="text-[40px] leading-[1.04] font-semibold tracking-[-0.035em] text-balance md:text-[64px]"
        >
          {title}
        </h2>
        {subtitle ? (
          <div className="text-muted mt-4 text-[19px] leading-snug md:text-[21px]">
            {subtitle}
          </div>
        ) : null}
      </div>
      {right}
    </div>
  );
}
