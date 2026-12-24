"use client";

import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

interface ScrollIndicatorProps {
  targetHref?: string;
}

export function ScrollIndicator({
  targetHref = "#about",
}: ScrollIndicatorProps) {
  const { scrollTo } = useSmoothScroll();

  return (
    <motion.a
      href={targetHref}
      onClick={(event) => {
        event.preventDefault();
        scrollTo(targetHref, -96);
      }}
      whileHover={{ y: 2 }}
      whileTap={{ scale: 0.97 }}
      aria-label="Scroll to explore studio sections"
      className="group inline-flex cursor-pointer items-center gap-3 rounded-full py-1 pr-3 text-muted transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--border-medium)] bg-surface/70 transition-colors duration-300 group-hover:border-[color:var(--border-primary)] group-hover:text-primary">
        <motion.span
          animate={{ y: [0, 3, 0] }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="inline-flex"
        >
          <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.85} />
        </motion.span>
      </span>
      <span className="flex flex-col text-left">
        <span className="font-mono text-[10px] tracking-[0.22em] text-foreground/85 uppercase">
          SCROLL
        </span>
        <span className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
          TO EXPLORE
        </span>
      </span>
    </motion.a>
  );
}
