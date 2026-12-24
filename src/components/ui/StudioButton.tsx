"use client";

import type { MouseEvent, ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

type StudioButtonVariant = "primary" | "secondary";
type IconDirection = "up-right" | "down-right";

interface StudioButtonProps {
  href: string;
  children: ReactNode;
  variant?: StudioButtonVariant;
  icon?: ReactNode;
  iconDirection?: IconDirection;
  className?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export function StudioButton({
  href,
  children,
  variant = "primary",
  icon,
  iconDirection = "up-right",
  className = "",
  onClick,
}: StudioButtonProps) {
  const { scrollTo } = useSmoothScroll();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (href.startsWith("#")) {
      event.preventDefault();
      scrollTo(href, href === "#home" ? 0 : -96);
    }
    onClick?.(event);
  };

  const renderedIcon = icon ?? (
    <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
  );

  const primaryGlideOut =
    iconDirection === "down-right"
      ? "group-hover:translate-x-5 group-hover:translate-y-5"
      : "group-hover:translate-x-5 group-hover:-translate-y-5";

  const secondaryGlideIn =
    iconDirection === "down-right"
      ? "-translate-x-5 -translate-y-5 group-hover:translate-x-0 group-hover:translate-y-0"
      : "-translate-x-5 translate-y-5 group-hover:translate-x-0 group-hover:translate-y-0";

  const baseStyles =
    "group relative inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-full px-7 py-3.5 font-mono text-[11.5px] font-medium tracking-[0.16em] uppercase transition-all duration-300 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  const variantStyles: Record<StudioButtonVariant, string> = {
    primary:
      "border border-primary/80 bg-primary text-background shadow-[0_14px_34px_-14px_rgba(245,189,24,0.44),0_1px_0_rgba(255,255,255,0.28)_inset] hover:bg-[#f7c83b] hover:shadow-[0_18px_40px_-14px_rgba(245,189,24,0.56),0_1px_0_rgba(255,255,255,0.34)_inset] active:bg-[#e3ad10]",
    secondary:
      "border border-[color:var(--border-medium)] bg-surface/85 text-foreground shadow-[0_1px_0_rgba(243,240,232,0.06)_inset] hover:border-[color:var(--border-primary)] hover:bg-surface-secondary/90 hover:text-primary hover:shadow-[0_14px_32px_-18px_rgba(0,0,0,0.85),0_1px_0_rgba(245,189,24,0.14)_inset]",
  };

  return (
    <motion.a
      href={href}
      onClick={handleClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
    >
      {/* Subtle diagonal top sheen on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
      />

      <span className="relative z-10">{children}</span>

      <span
        aria-hidden="true"
        className="relative z-10 inline-flex h-4 w-4 items-center justify-center overflow-hidden"
      >
        <span
          className={`inline-flex transition-transform duration-300 ease-[var(--ease-studio)] ${primaryGlideOut}`}
        >
          {renderedIcon}
        </span>
        <span
          className={`absolute inset-0 inline-flex items-center justify-center transition-transform duration-300 ease-[var(--ease-studio)] ${secondaryGlideIn}`}
        >
          {renderedIcon}
        </span>
      </span>
    </motion.a>
  );
}
