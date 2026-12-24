"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";
import {
  EXPERTISE_AREAS,
  type ExpertiseArea,
} from "@/lib/portfolio-data";

const ACCENT_STYLE: Record<
  ExpertiseArea["accentToken"],
  {
    borderHover: string;
    badgeBg: string;
    badgeText: string;
    dot: string;
    glow: string;
    line: string;
  }
> = {
  primary: {
    borderHover: "hover:border-[color:var(--border-primary)]",
    badgeBg: "bg-primary/10 border-primary/35",
    badgeText: "text-primary",
    dot: "bg-primary",
    glow: "radial-gradient(65% 55% at 88% 12%, rgba(245, 189, 24, 0.14) 0%, rgba(25, 29, 27, 0) 72%)",
    line: "#F5BD18",
  },
  secondary: {
    borderHover: "hover:border-[color:var(--border-teal)]",
    badgeBg: "bg-secondary/18 border-secondary/50",
    badgeText: "text-[#38b8ae]",
    dot: "bg-secondary",
    glow: "radial-gradient(65% 55% at 88% 12%, rgba(7, 91, 85, 0.28) 0%, rgba(25, 29, 27, 0) 72%)",
    line: "#149A90",
  },
  ivory: {
    borderHover: "hover:border-[color:var(--border-strong)]",
    badgeBg: "bg-foreground/8 border-foreground/25",
    badgeText: "text-foreground/90",
    dot: "bg-foreground/80",
    glow: "radial-gradient(65% 55% at 88% 12%, rgba(243, 240, 232, 0.11) 0%, rgba(25, 29, 27, 0) 72%)",
    line: "#F3F0E8",
  },
  accent: {
    borderHover: "hover:border-accent/55",
    badgeBg: "bg-accent/14 border-accent/40",
    badgeText: "text-[#e17b74]",
    dot: "bg-accent",
    glow: "radial-gradient(65% 55% at 88% 12%, rgba(185, 77, 70, 0.22) 0%, rgba(25, 29, 27, 0) 72%)",
    line: "#B94D46",
  },
};

function DisciplineDiagram({ id, stroke }: { id: string; stroke: string }) {
  if (id === "graphics-design") {
    return (
      <svg aria-hidden="true" viewBox="0 0 88 56" fill="none" className="h-12 w-20 shrink-0">
        <rect x="6" y="8" width="42" height="40" rx="4" stroke={stroke} strokeOpacity="0.7" strokeWidth="1.2" />
        <circle cx="56" cy="28" r="18" stroke="#F3F0E8" strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray="3 3" />
        <path d="M14 40C24 14 42 14 54 38" stroke={stroke} strokeWidth="1.3" />
        <circle cx="14" cy="40" r="2.5" fill={stroke} />
        <circle cx="54" cy="38" r="2.5" fill={stroke} />
      </svg>
    );
  }
  if (id === "web-development") {
    return (
      <svg aria-hidden="true" viewBox="0 0 88 56" fill="none" className="h-12 w-20 shrink-0">
        <rect x="4" y="6" width="80" height="44" rx="5" stroke="#F3F0E8" strokeOpacity="0.2" strokeWidth="1.1" />
        <line x1="4" y1="16" x2="84" y2="16" stroke="#F3F0E8" strokeOpacity="0.14" />
        <path d="M26 28L18 34L26 40" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M62 28L70 34L62 40" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="48" y1="24" x2="40" y2="42" stroke="#F5BD18" strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "creative-technology") {
    return (
      <svg aria-hidden="true" viewBox="0 0 88 56" fill="none" className="h-12 w-20 shrink-0">
        <polygon points="44,6 76,22 44,38 12,22" stroke={stroke} strokeOpacity="0.7" strokeWidth="1.2" />
        <polygon points="44,18 76,34 44,50 12,34" stroke="#F5BD18" strokeOpacity="0.65" strokeWidth="1.2" />
        <circle cx="44" cy="28" r="3" fill="#F5BD18" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 88 56" fill="none" className="h-12 w-20 shrink-0">
      <rect x="6" y="10" width="76" height="36" rx="4" stroke={stroke} strokeOpacity="0.75" strokeWidth="1.2" />
      <path d="M16 18V14H22M72 18V14H66M16 38V42H22M72 38V42H66" stroke="#F3F0E8" strokeOpacity="0.4" strokeWidth="1.2" />
      <polygon points="39,21 53,28 39,35" stroke={stroke} strokeWidth="1.3" fill={stroke} fillOpacity="0.22" />
    </svg>
  );
}

export function ExpertiseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const container = sectionRef.current;
    if (!container) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-expertise-card]");
        cards.forEach((card, idx) => {
          const fromLeft = idx % 2 === 0;
          gsap.from(card, {
            x: fromLeft ? -32 : 32,
            y: 16,
            opacity: 0,
            duration: 0.72,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: card,
              start: "top 95%",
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
      id="expertise"
      ref={sectionRef}
      aria-labelledby="expertise-heading"
      className="relative scroll-mt-24 overflow-x-clip border-t border-[color:var(--border-subtle)] px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px]">
        <SectionHeader
          index="03"
          eyebrow="EXPERTISE & SKILLS"
          headingId="expertise-heading"
          title="FOUR DISCIPLINES."
          accent="primary"
          aside={
            <p className="text-sm leading-relaxed text-muted">
              Each capability stands on its own and interlocks cleanly across
              branding, full-stack web builds, interactive prototypes and AI
              cinema.
            </p>
          }
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7">
          {EXPERTISE_AREAS.map((area) => {
            const style = ACCENT_STYLE[area.accentToken];
            return (
              <motion.article
                key={area.id}
                data-expertise-card
                whileHover={{ y: -4 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[color:var(--border-subtle)] bg-surface/85 p-6 transition-colors duration-300 sm:p-8 ${style.borderHover}`}
              >
                {/* Disciplined radial studio accent */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-500 group-hover:opacity-100"
                  style={{ background: style.glow }}
                />

                <div className="relative z-10">
                  {/* Top Card Meta + Bespoke Architectural Diagram */}
                  <div className="mb-6 flex items-start justify-between gap-4 border-b border-[color:var(--border-subtle)] pb-5">
                    <div>
                      <span
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.2em] uppercase ${style.badgeBg} ${style.badgeText}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
                        />
                        {area.code}
                      </span>
                      <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-[1.75rem]">
                        {area.title}
                      </h3>
                      <p className="mt-1 font-mono text-[10.5px] tracking-[0.16em] text-muted uppercase">
                        {area.tagline}
                      </p>
                    </div>

                    <DisciplineDiagram id={area.id} stroke={style.line} />
                  </div>

                  <p className="text-sm leading-[1.72] text-foreground/82 sm:text-[0.95rem]">
                    {area.description}
                  </p>
                </div>

                {/* Structured Capability Ledger */}
                <div className="relative z-10 mt-7 border-t border-[color:var(--border-subtle)] pt-5">
                  <p className="mb-3 font-mono text-[9.5px] tracking-[0.22em] text-muted uppercase">
                    CORE CAPABILITIES
                  </p>
                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {area.skills.map((skill) => (
                      <li
                        key={skill}
                        className="flex items-center gap-2.5 rounded-lg border border-[color:var(--border-subtle)] bg-background/55 px-3 py-2 text-xs font-medium text-foreground/90 transition-colors duration-200 group-hover:border-[color:var(--border-medium)]"
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`}
                        />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
