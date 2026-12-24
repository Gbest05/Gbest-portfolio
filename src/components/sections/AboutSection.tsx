"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";
import { STUDIO_DISCIPLINES } from "@/lib/navigation";
import { ABOUT_CONTENT } from "@/lib/portfolio-data";

export function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const container = sectionRef.current;
    if (!container) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-about-reveal]", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: container,
            start: "top 92%",
            fastScrollEnd: true,
            once: true,
          },
        });

        gsap.from("[data-about-visual]", {
          x: 28,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: container,
            start: "top 92%",
            fastScrollEnd: true,
            once: true,
          },
        });

        // Subtle scroll-linked parallax depth on the architectural composition
        gsap.to("[data-about-parallax]", {
          y: -18,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.75,
          },
        });
      }, container);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative scroll-mt-24 overflow-x-clip border-t border-[color:var(--border-subtle)] px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      {/* Subtle architectural ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px]"
        style={{
          background:
            "radial-gradient(45% 55% at 15% 25%, rgba(7, 91, 85, 0.14) 0%, rgba(16, 18, 17, 0) 72%), radial-gradient(35% 45% at 88% 60%, rgba(245, 189, 24, 0.05) 0%, rgba(16, 18, 17, 0) 70%)",
        }}
      />

      <div className="mx-auto max-w-[1280px]">
        <SectionHeader
          index="02"
          eyebrow={ABOUT_CONTENT.eyebrow}
          headingId="about-heading"
          title="ABOUT ME."
          accent="secondary"
          aside={
            <p className="font-mono text-[11px] leading-relaxed tracking-[0.16em] text-muted uppercase">
              GRAPHICS DESIGN · WEB DEVELOPMENT · CREATIVE TECHNOLOGY · AI
              FILMMAKING
            </p>
          }
        />

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Introduction & Pillars */}
          <div className="space-y-8 lg:col-span-7">
            <h3
              data-about-reveal
              className="font-display text-2xl leading-[1.18] font-semibold tracking-[-0.03em] text-pretty text-foreground sm:text-3xl lg:text-[2.1rem]"
            >
              {ABOUT_CONTENT.headline}
            </h3>

            <p
              data-about-reveal
              className="max-w-[58ch] text-base leading-[1.7] text-foreground/88 sm:text-[1.08rem]"
            >
              {ABOUT_CONTENT.lead}
            </p>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {ABOUT_CONTENT.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  data-about-reveal
                  className="text-sm leading-[1.75] text-muted sm:text-[0.94rem]"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Three Practice Pillars */}
            <div
              data-about-reveal
              className="grid grid-cols-1 divide-y divide-[color:var(--border-subtle)] rounded-2xl border border-[color:var(--border-subtle)] bg-surface/65 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
            >
              {ABOUT_CONTENT.pillars.map((pillar) => (
                <div key={pillar.index} className="p-5">
                  <div className="mb-2.5 flex items-center gap-2">
                    <span className="font-mono text-[10.5px] tracking-[0.18em] text-primary">
                      {pillar.index}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-px flex-1 bg-[color:var(--border-subtle)]"
                    />
                  </div>
                  <p className="font-display text-base font-semibold tracking-[-0.02em] text-foreground">
                    {pillar.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Bespoke Architectural Studio Dossier Composition */}
          <div data-about-visual className="lg:col-span-5">
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden rounded-[22px] border border-[color:var(--border-medium)] bg-surface/90 p-1.5 shadow-[var(--shadow-stage)]"
            >
              <div className="relative overflow-hidden rounded-[16px] border border-[color:var(--border-subtle)] bg-[color:var(--viewport-obsidian)] p-6 sm:p-7">
                {/* Architectural Grid + Subtle Parallax Depth */}
                <div
                  aria-hidden="true"
                  className="stage-grid pointer-events-none absolute inset-0 opacity-65"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(70% 60% at 82% 16%, rgba(7, 91, 85, 0.32) 0%, rgba(13, 16, 15, 0) 68%), radial-gradient(50% 45% at 18% 88%, rgba(245, 189, 24, 0.14) 0%, rgba(13, 16, 15, 0) 70%)",
                  }}
                />

                {/* Top Registration Strip */}
                <div className="relative z-10 flex items-center justify-between border-b border-[color:var(--border-subtle)] pb-4">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-primary"
                    />
                    <span className="font-mono text-[10px] tracking-[0.22em] text-foreground/85 uppercase">
                      STUDIO PROFILE · 04 DISCIPLINES
                    </span>
                  </div>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                    MULTI-CRAFT
                  </span>
                </div>

                {/* Geometric Intersection Diagram */}
                <div
                  data-about-parallax
                  className="relative z-10 my-6 flex items-center justify-center py-2"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 360 210"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-auto w-full max-w-[340px]"
                  >
                    {/* Precision outer guide frame */}
                    <rect
                      x="14"
                      y="14"
                      width="332"
                      height="182"
                      rx="12"
                      stroke="#F3F0E8"
                      strokeOpacity="0.1"
                      strokeDasharray="3 5"
                    />
                    {/* Converging discipline orbits */}
                    <circle
                      cx="132"
                      cy="105"
                      r="64"
                      stroke="#F5BD18"
                      strokeOpacity="0.65"
                      strokeWidth="1.25"
                      fill="#F5BD18"
                      fillOpacity="0.045"
                    />
                    <circle
                      cx="180"
                      cy="105"
                      r="64"
                      stroke="#075B55"
                      strokeOpacity="0.85"
                      strokeWidth="1.25"
                      fill="#075B55"
                      fillOpacity="0.08"
                    />
                    <circle
                      cx="228"
                      cy="105"
                      r="64"
                      stroke="#B94D46"
                      strokeOpacity="0.65"
                      strokeWidth="1.25"
                      fill="#B94D46"
                      fillOpacity="0.045"
                    />
                    {/* Central axis & studio focal point */}
                    <line
                      x1="34"
                      y1="105"
                      x2="326"
                      y2="105"
                      stroke="#F3F0E8"
                      strokeOpacity="0.16"
                      strokeWidth="1"
                    />
                    <circle cx="180" cy="105" r="5" fill="#F5BD18" />
                    <circle
                      cx="180"
                      cy="105"
                      r="14"
                      stroke="#F3F0E8"
                      strokeOpacity="0.32"
                      strokeWidth="1"
                    />
                    {/* Micro axis labels */}
                    <text
                      x="64"
                      y="36"
                      fill="#F5BD18"
                      fontSize="9"
                      fontFamily="monospace"
                      letterSpacing="2"
                    >
                      DESIGN
                    </text>
                    <text
                      x="154"
                      y="36"
                      fill="#149A90"
                      fontSize="9"
                      fontFamily="monospace"
                      letterSpacing="2"
                    >
                      CODE &amp; TECH
                    </text>
                    <text
                      x="252"
                      y="36"
                      fill="#B94D46"
                      fontSize="9"
                      fontFamily="monospace"
                      letterSpacing="2"
                    >
                      AI FILM
                    </text>
                  </svg>
                </div>

                {/* Compact Discipline Matrix */}
                <div className="relative z-10 grid grid-cols-2 gap-2.5 border-t border-[color:var(--border-subtle)] pt-5">
                  {STUDIO_DISCIPLINES.map((item) => (
                    <div
                      key={item.index}
                      className="rounded-xl border border-[color:var(--border-subtle)] bg-surface/75 px-3.5 py-2.5"
                    >
                      <span className="block font-mono text-[9.5px] tracking-[0.18em] text-primary">
                        {item.index}
                      </span>
                      <span className="mt-0.5 block font-mono text-[10.5px] font-medium tracking-[0.12em] text-foreground/90 uppercase">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
