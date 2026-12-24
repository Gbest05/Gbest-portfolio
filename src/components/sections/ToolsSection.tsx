"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";
import { STUDIO_TOOLS, type StudioTool } from "@/lib/portfolio-data";

const TOOL_ACCENT: Record<
  StudioTool["accentToken"],
  {
    monoBg: string;
    monoText: string;
    dot: string;
  }
> = {
  primary: {
    monoBg: "border-primary/35 bg-primary/10",
    monoText: "text-primary",
    dot: "bg-primary",
  },
  secondary: {
    monoBg: "border-secondary/50 bg-secondary/16",
    monoText: "text-[#38b8ae]",
    dot: "bg-secondary",
  },
  accent: {
    monoBg: "border-accent/45 bg-accent/14",
    monoText: "text-[#e17b74]",
    dot: "bg-accent",
  },
};

export function ToolsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const container = sectionRef.current;
    if (!container) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const tiles = gsap.utils.toArray<HTMLElement>("[data-tool-tile]");
        tiles.forEach((tile, idx) => {
          const fromLeft = idx % 2 === 0;
          gsap.from(tile, {
            x: fromLeft ? -20 : 20,
            y: 14,
            opacity: 0,
            duration: 0.56,
            delay: (idx % 5) * 0.04,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: container,
              start: "top 92%",
              fastScrollEnd: true,
              once: true,
            },
          });
        });
      }, container);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="tools"
      ref={sectionRef}
      aria-labelledby="tools-heading"
      className="relative scroll-mt-24 overflow-x-clip border-t border-[color:var(--border-subtle)] px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px]">
        <SectionHeader
          index="05"
          eyebrow="TOOLS & TECHNOLOGIES"
          headingId="tools-heading"
          title="STUDIO STACK."
          accent="secondary"
          aside={
            <p className="text-sm leading-relaxed text-muted">
              A focused production stack spanning vector print graphics,
              full-stack web engineering and AI-driven cinema production.
            </p>
          }
        />

        {/* Compact, Typographic Tool Matrix (zero oversized generic icons) */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {STUDIO_TOOLS.map((tool, index) => {
            const accent = TOOL_ACCENT[tool.accentToken];
            return (
              <motion.div
                key={tool.id}
                data-tool-tile
                whileHover={{ y: -3 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="group flex flex-col justify-between rounded-2xl border border-[color:var(--border-subtle)] bg-surface/80 p-5 transition-colors duration-250 hover:border-[color:var(--border-medium)] hover:bg-surface-elevated/90"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-9 min-w-[40px] items-center justify-center rounded-lg border px-2 font-mono text-xs font-semibold tracking-[0.08em] ${accent.monoBg} ${accent.monoText}`}
                    >
                      {tool.monogram}
                    </span>
                    <span className="font-mono text-[9.5px] tracking-[0.18em] text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-foreground transition-colors group-hover:text-primary">
                    {tool.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    {tool.role}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-[color:var(--border-subtle)] pt-3">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${accent.dot}`}
                  />
                  <span className="font-mono text-[9.5px] tracking-[0.16em] text-muted uppercase">
                    {tool.group}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
