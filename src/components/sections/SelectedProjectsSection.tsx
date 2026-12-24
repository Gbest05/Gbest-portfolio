"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Layers, X } from "lucide-react";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";
import {
  PROJECT_CATEGORIES,
  PROJECT_SLOTS,
  type ProjectCategory,
  type ProjectSlot,
} from "@/lib/portfolio-data";

const ACCENT_VISUAL = {
  primary: {
    hex: "#F5BD18",
    gradient:
      "radial-gradient(65% 65% at 72% 24%, rgba(245, 189, 24, 0.2) 0%, rgba(13, 16, 15, 0) 70%), radial-gradient(50% 50% at 20% 84%, rgba(7, 91, 85, 0.18) 0%, rgba(13, 16, 15, 0) 70%)",
    dot: "bg-primary",
  },
  secondary: {
    hex: "#149A90",
    gradient:
      "radial-gradient(65% 65% at 75% 22%, rgba(7, 91, 85, 0.34) 0%, rgba(13, 16, 15, 0) 72%), radial-gradient(45% 45% at 18% 85%, rgba(245, 189, 24, 0.12) 0%, rgba(13, 16, 15, 0) 70%)",
    dot: "bg-secondary",
  },
  accent: {
    hex: "#B94D46",
    gradient:
      "radial-gradient(65% 65% at 72% 24%, rgba(185, 77, 70, 0.28) 0%, rgba(13, 16, 15, 0) 72%), radial-gradient(50% 50% at 22% 85%, rgba(245, 189, 24, 0.11) 0%, rgba(13, 16, 15, 0) 70%)",
    dot: "bg-accent",
  },
} as const;

function ProjectPlaceholderArtboard({ slot }: { slot: ProjectSlot }) {
  const accent = ACCENT_VISUAL[slot.accentToken];

  return (
    <div
      data-project-media-inner
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[color:var(--viewport-obsidian)] p-5 transition-transform duration-700 ease-[var(--ease-studio)] group-hover:scale-[1.035]"
    >
      <div
        aria-hidden="true"
        className="stage-grid pointer-events-none absolute inset-0 opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: accent.gradient }}
      />

      {/* Top Artboard Registration */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border-subtle)] bg-background/75 px-2.5 py-1 font-mono text-[9.5px] tracking-[0.18em] text-foreground/85 uppercase backdrop-blur-sm">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${accent.dot}`}
          />
          {slot.code}
        </span>
        <span className="font-mono text-[9.5px] tracking-[0.18em] text-muted uppercase">
          {slot.recommendedAspect}
        </span>
      </div>

      {/* Center Minimal Architectural Composition Marker */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-6 text-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 200 92"
          fill="none"
          className="mb-3 h-16 w-40 opacity-85"
        >
          <rect
            x="16"
            y="8"
            width="168"
            height="76"
            rx="6"
            stroke="#F3F0E8"
            strokeOpacity="0.16"
            strokeDasharray="4 4"
          />
          <line
            x1="16"
            y1="46"
            x2="184"
            y2="46"
            stroke={accent.hex}
            strokeOpacity="0.35"
          />
          <line
            x1="100"
            y1="8"
            x2="100"
            y2="84"
            stroke="#F3F0E8"
            strokeOpacity="0.14"
          />
          <circle
            cx="100"
            cy="46"
            r="18"
            stroke={accent.hex}
            strokeOpacity="0.8"
            strokeWidth="1.25"
          />
          <circle cx="100" cy="46" r="3" fill={accent.hex} />
        </svg>
        <span className="font-mono text-[10px] tracking-[0.22em] text-foreground/75 uppercase">
          {slot.formatLabel}
        </span>
      </div>

      {/* Bottom Artboard Corner Guides */}
      <div className="relative z-10 flex items-center justify-between border-t border-[color:var(--border-subtle)] pt-3">
        <span className="font-mono text-[9.5px] tracking-[0.18em] text-muted uppercase">
          READY FOR REAL PROJECT MEDIA
        </span>
        <Layers className="h-3.5 w-3.5 text-muted/70" strokeWidth={1.6} />
      </div>
    </div>
  );
}

export function SelectedProjectsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const closeModalButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>("All");
  const [selectedSlot, setSelectedSlot] = useState<ProjectSlot | null>(null);

  const visibleSlots = useMemo(() => {
    if (activeCategory === "All") return PROJECT_SLOTS;
    return PROJECT_SLOTS.filter(
      (slot) =>
        slot.category === activeCategory || slot.tags.includes(activeCategory)
    );
  }, [activeCategory]);

  // Modal focus management, body scroll lock, and Escape close
  useEffect(() => {
    if (!selectedSlot) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeModalButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedSlot(null);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      lastFocusedRef.current?.focus();
    };
  }, [selectedSlot]);

  useEffect(() => {
    const container = sectionRef.current;
    if (!container) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-project-card]");
        cards.forEach((card) => {
          const media = card.querySelector<HTMLElement>(
            "[data-project-media-wrap]"
          );
          if (media) {
            gsap.fromTo(
              media,
              { y: -10 },
              {
                y: 10,
                ease: "none",
                scrollTrigger: {
                  trigger: card,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.65,
                },
              }
            );
          }
        });
      }, container);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className="relative scroll-mt-24 overflow-x-clip border-t border-[color:var(--border-subtle)] px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px]">
        <SectionHeader
          index="04"
          eyebrow="SELECTED PROJECTS"
          headingId="work-heading"
          title="SELECTED WORK."
          accent="primary"
          aside={
            <p className="text-sm leading-relaxed text-muted">
              Curated showcase architecture ready for verified GBEST STUDIO
              artwork, web deployments and AI film stills—structured for instant
              content drop-in.
            </p>
          }
        />

        {/* Category Filter Bar */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-10 md:flex-row md:items-center">
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {PROJECT_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`relative isolate cursor-pointer rounded-full px-4 py-2 font-mono text-[10.5px] tracking-[0.15em] uppercase transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isActive
                      ? "text-background font-medium"
                      : "border border-[color:var(--border-subtle)] bg-surface/65 text-muted hover:border-[color:var(--border-medium)] hover:text-foreground"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="work-category-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 z-0 rounded-full bg-primary shadow-[0_8px_22px_-8px_rgba(245,189,24,0.5)]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>

          <p
            aria-live="polite"
            className="font-mono text-[10.5px] tracking-[0.2em] text-muted uppercase"
          >
            SHOWING {String(visibleSlots.length).padStart(2, "0")} /{" "}
            {String(PROJECT_SLOTS.length).padStart(2, "0")} SLOTS
          </p>
        </div>

        {/* Asymmetric Studio Project Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12 lg:gap-7"
        >
          <AnimatePresence mode="popLayout">
            {visibleSlots.map((slot, idx) => {
              const isFeatureWide = activeCategory === "All" && idx === 0;
              const colSpanClass = isFeatureWide
                ? "md:col-span-2 lg:col-span-8"
                : activeCategory === "All" && idx === 1
                  ? "lg:col-span-4"
                  : "lg:col-span-6";

              return (
                <motion.article
                  key={slot.id}
                  layout
                  initial={{
                    opacity: 0,
                    x: idx % 2 === 0 ? -24 : 24,
                    y: 16,
                  }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  data-project-card
                  className={`group flex flex-col overflow-hidden rounded-[22px] border border-[color:var(--border-subtle)] bg-surface/85 transition-colors duration-300 hover:border-[color:var(--border-primary)] ${colSpanClass}`}
                >
                  {/* Visual Media / Artboard Frame */}
                  <button
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    aria-label={`Inspect ${slot.title} details`}
                    className={`relative block w-full cursor-pointer overflow-hidden border-b border-[color:var(--border-subtle)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset ${
                      isFeatureWide
                        ? "aspect-[16/9] sm:aspect-[16/9]"
                        : "aspect-[16/10]"
                    }`}
                  >
                    <div
                      data-project-media-wrap
                      className="h-[112%] w-full -translate-y-[6%]"
                    >
                      {slot.imageSrc ? (
                        <Image
                          src={slot.imageSrc}
                          alt={slot.imageAlt ?? slot.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 66vw"
                          className="object-cover transition-transform duration-700 ease-[var(--ease-studio)] group-hover:scale-105"
                        />
                      ) : (
                        <ProjectPlaceholderArtboard slot={slot} />
                      )}
                    </div>
                  </button>

                  {/* Card Metadata & Details */}
                  <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                    <div>
                      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[10px] tracking-[0.18em] text-primary uppercase">
                          {slot.category}
                        </span>
                        <span className="rounded-full border border-[color:var(--border-subtle)] bg-background/70 px-2.5 py-0.5 font-mono text-[9.5px] tracking-[0.15em] text-muted uppercase">
                          ASSET SLOT
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-semibold tracking-[-0.025em] text-foreground transition-colors duration-200 group-hover:text-primary sm:text-2xl">
                        {slot.title}
                      </h3>

                      <p className="mt-2 text-sm leading-[1.68] text-muted">
                        {slot.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-[color:var(--border-subtle)] pt-4">
                      <span className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                        {slot.recommendedAspect}
                      </span>

                      <button
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10.5px] font-medium tracking-[0.16em] text-foreground/85 uppercase transition-colors hover:text-primary"
                      >
                        <span>SLOT SPEC</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          strokeWidth={2}
                        />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Slot Detail Preview Modal */}
      <AnimatePresence>
        {selectedSlot ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-slot-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSlot(null)}
              className="absolute inset-0 bg-background/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-xl overflow-hidden rounded-[22px] border border-[color:var(--border-medium)] bg-surface p-6 shadow-[var(--shadow-stage)] sm:p-7"
            >
              <div className="mb-4 flex items-center justify-between border-b border-[color:var(--border-subtle)] pb-4">
                <span className="font-mono text-[10.5px] tracking-[0.2em] text-primary uppercase">
                  {selectedSlot.code} · {selectedSlot.category}
                </span>
                <button
                  ref={closeModalButtonRef}
                  type="button"
                  onClick={() => setSelectedSlot(null)}
                  aria-label="Close slot specification"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[color:var(--border-medium)] bg-background/70 text-foreground transition-colors hover:border-[color:var(--border-primary)] hover:text-primary"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              <h3
                id="project-slot-modal-title"
                className="font-display text-2xl font-bold tracking-[-0.03em] text-foreground"
              >
                {selectedSlot.title}
              </h3>

              <p className="mt-3 text-sm leading-[1.72] text-foreground/85">
                {selectedSlot.summary}
              </p>

              <div className="mt-5 rounded-xl border border-[color:var(--border-subtle)] bg-background/75 p-4">
                <p className="font-mono text-[10px] tracking-[0.2em] text-primary uppercase">
                  HOW TO POPULATE THIS SLOT
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  {selectedSlot.placeholderNote}
                </p>
                <p className="mt-2 font-mono text-[10px] tracking-[0.14em] text-foreground/75 uppercase">
                  RECOMMENDED FORMAT: {selectedSlot.recommendedAspect}
                </p>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
