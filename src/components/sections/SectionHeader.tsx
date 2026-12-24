import type { ReactNode } from "react";

interface SectionHeaderProps {
  readonly index: string;
  readonly eyebrow: string;
  readonly headingId: string;
  readonly title: string;
  readonly aside?: ReactNode;
  readonly accent?: "primary" | "secondary" | "accent";
}

const DOT_COLOR = {
  primary: "bg-primary",
  secondary: "bg-secondary",
  accent: "bg-accent",
} as const;

export function SectionHeader({
  index,
  eyebrow,
  headingId,
  title,
  aside,
  accent = "primary",
}: SectionHeaderProps) {
  return (
    <div
      data-section-header
      className="mb-10 border-b border-[color:var(--border-subtle)] pb-6 sm:mb-12 sm:pb-7 lg:mb-14"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${DOT_COLOR[accent]}`}
          />
          <span className="font-mono text-[10.5px] tracking-[0.22em] text-primary uppercase">
            {index}
          </span>
          <span
            aria-hidden="true"
            className="h-px w-7 bg-[color:var(--border-medium)]"
          />
          <span className="font-mono text-[10.5px] tracking-[0.22em] text-muted uppercase">
            {eyebrow}
          </span>
        </div>

        <span className="hidden font-mono text-[10px] tracking-[0.2em] text-muted uppercase sm:inline">
          GBEST STUDIO
        </span>
      </div>

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <h2
          id={headingId}
          className="font-display text-[2rem] leading-[1.02] font-bold tracking-[-0.038em] text-foreground uppercase sm:text-[2.65rem] lg:text-[3.25rem]"
        >
          {title}
        </h2>

        {aside ? (
          <div className="max-w-[42ch] lg:text-right">{aside}</div>
        ) : null}
      </div>
    </div>
  );
}
