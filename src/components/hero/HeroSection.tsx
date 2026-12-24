"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { CharacterStage } from "@/components/hero/CharacterStage";
import { ScrollIndicator } from "@/components/hero/ScrollIndicator";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { StudioButton } from "@/components/ui/StudioButton";
import { detectWebGLSupport } from "@/lib/webgl";
import type {
  HeroTypographyTelemetry,
  LetterAnchor,
} from "@/components/hero/character/HeroTypographyScene";
import { WebGLErrorBoundary } from "@/components/hero/character/WebGLErrorBoundary";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";
import { STUDIO_DISCIPLINES } from "@/lib/navigation";

const LazyHeroTypographyScene = dynamic(
  () =>
    import("@/components/hero/character/HeroTypographyScene").then(
      (mod) => mod.HeroTypographyScene
    ),
  { ssr: false }
);

const GBEST_LETTERS = ["G", "B", "E", "S", "T"] as const;
const STUDIO_LETTERS = ["S", "T", "U", "D", "I", "O"] as const;

/**
 * Space Grotesk uppercase glyphs sit slightly below the CSS inline-box top
 * (half-leading / ascent cap-height inset). Calibrated so shoes rest flush
 * on the visible letter top stroke without floating or clipping.
 */
const CAP_TOP_INSET_RATIO = 0.085;

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const typographyStageRef = useRef<HTMLDivElement | null>(null);
  const letterElsRef = useRef<Array<HTMLSpanElement | null>>([]);
  const { reducedMotion } = useSmoothScroll();

  const [isVisible, setIsVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [webglSupported, setWebglSupported] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const telemetryListenersRef = useRef<Set<(t: HeroTypographyTelemetry) => void>>(
    new Set()
  );
  const [stageMetrics, setStageMetrics] = useState<{
    width: number;
    height: number;
    letters: LetterAnchor[];
  }>({ width: 0, height: 0, letters: [] });

  useEffect(() => {
    setWebglSupported(detectWebGLSupport());
    const onVisibilityChange = () => {
      setTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  const handleTelemetry = useCallback((next: HeroTypographyTelemetry) => {
    telemetryListenersRef.current.forEach((listener) => listener(next));
  }, []);

  const subscribeHeroTelemetry = useCallback(
    (listener: (t: HeroTypographyTelemetry) => void) => {
      telemetryListenersRef.current.add(listener);
      return () => {
        telemetryListenersRef.current.delete(listener);
      };
    },
    []
  );

  // Pause 3D rendering & GSAP jump choreography when hero scrolls offscreen
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Measure live DOM positions of every oversized letter in GBEST STUDIO
  const measureLetters = useCallback(() => {
    const stageEl = typographyStageRef.current;
    if (!stageEl) return;

    const stageRect = stageEl.getBoundingClientRect();
    if (stageRect.width < 100 || stageRect.height < 40) return;

    const anchors: LetterAnchor[] = [];
    const allChars: Array<{ char: string; word: "GBEST" | "STUDIO" }> = [
      ...GBEST_LETTERS.map((char) => ({ char, word: "GBEST" as const })),
      ...STUDIO_LETTERS.map((char) => ({ char, word: "STUDIO" as const })),
    ];

    allChars.forEach((item, index) => {
      const el = letterElsRef.current[index];
      if (!el) return;
      const r = el.getBoundingClientRect();
      anchors.push({
        index,
        char: item.char,
        word: item.word,
        centerX: r.left - stageRect.left + r.width * 0.5,
        topY: r.top - stageRect.top + r.height * CAP_TOP_INSET_RATIO,
        width: r.width,
        height: r.height,
      });
    });

    if (anchors.length > 0) {
      setStageMetrics({
        width: stageRect.width,
        height: stageRect.height,
        letters: anchors,
      });
    }
  }, []);

  useEffect(() => {
    const stageEl = typographyStageRef.current;
    if (!stageEl) return;

    // Wait for fonts so Space Grotesk glyph metrics are finalized
    let cancelled = false;
    const scheduleMeasure = () => {
      if (!cancelled) {
        requestAnimationFrame(measureLetters);
      }
    };

    scheduleMeasure();
    if (document.fonts?.ready) {
      document.fonts.ready.then(scheduleMeasure);
    }

    const resizeObserver = new ResizeObserver(scheduleMeasure);
    resizeObserver.observe(stageEl);
    window.addEventListener("resize", scheduleMeasure, { passive: true });

    // Re-measure right after the entrance timeline settles (~900ms)
    const settleTimer = window.setTimeout(scheduleMeasure, 950);

    return () => {
      cancelled = true;
      resizeObserver.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      window.clearTimeout(settleTimer);
    };
  }, [measureLetters]);

  // Tactile spring micro-reaction on the exact DOM letter upon landing impact
  const handleLetterImpact = useCallback(
    (letterIndex: number) => {
      if (reducedMotion) return;
      const el = letterElsRef.current[letterIndex];
      if (!el) return;

      ensureGsapRegistered();
      gsap.killTweensOf(el);
      gsap
        .timeline()
        .to(el, {
          y: 3,
          color: "#f5bd18",
          duration: 0.11,
          ease: "power2.out",
        })
        .to(el, {
          y: 0,
          color: "#f3f0e8",
          duration: 0.34,
          ease: "elastic.out(1, 0.55)",
          clearProps: "transform,color",
        });
    },
    [reducedMotion]
  );

  const handleReplayHeroJump = useCallback(() => {
    measureLetters();
    setReplayNonce((n) => n + 1);
  }, [measureLetters]);

  const handleSceneError = useCallback(() => {
    setSceneFailed(true);
  }, []);

  // Preserved Phase 1 GSAP entrance choreography
  useEffect(() => {
    const container = sectionRef.current;
    if (!container) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
          onComplete: () => {
            measureLetters();
          },
        });

        tl.from("[data-hero-meta]", {
          y: 8,
          opacity: 0,
          duration: 0.42,
        })
          .from(
            "[data-hero-heading-word]",
            {
              y: 24,
              opacity: 0,
              duration: 0.62,
              stagger: 0.06,
            },
            "-=0.28"
          )
          .from(
            "[data-hero-colophon]",
            {
              y: 12,
              opacity: 0,
              duration: 0.45,
            },
            "-=0.4"
          )
          .from(
            "[data-hero-discipline]",
            {
              y: 12,
              opacity: 0,
              duration: 0.45,
              stagger: 0.04,
            },
            "-=0.38"
          )
          .from(
            "[data-hero-intro]",
            {
              y: 14,
              opacity: 0,
              duration: 0.48,
            },
            "-=0.34"
          )
          .from(
            "[data-hero-actions]",
            {
              y: 12,
              opacity: 0,
              duration: 0.45,
            },
            "-=0.32"
          )
          .from(
            "[data-hero-stage]",
            {
              y: 16,
              opacity: 0,
              duration: 0.6,
            },
            "-=0.52"
          )
          .from(
            "[data-hero-scroll]",
            {
              y: 8,
              opacity: 0,
              duration: 0.38,
            },
            "-=0.3"
          );
      }, container);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [measureLetters]);

  const active3D = isVisible && tabVisible;

  const showTypography3D =
    webglSupported &&
    !sceneFailed &&
    stageMetrics.width >= 120 &&
    stageMetrics.letters.length > 0;

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-labelledby="hero-studio-heading"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip px-4 pt-24 pb-6 sm:px-6 sm:pt-26 sm:pb-7 lg:px-8 lg:pt-[96px] lg:pb-7"
    >
      {/* Subtle architectural studio ambient atmosphere — deep teal & warm yellow, never neon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[780px]"
        style={{
          background:
            "radial-gradient(50% 48% at 78% 28%, rgba(7, 91, 85, 0.18) 0%, rgba(16, 18, 17, 0) 72%), radial-gradient(38% 36% at 14% 14%, rgba(245, 189, 24, 0.055) 0%, rgba(16, 18, 17, 0) 68%)",
        }}
      />

      <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-between gap-5 lg:gap-6">
        {/* Top Editorial Registration Bar */}
        <div
          data-hero-meta
          className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--border-subtle)] pb-3"
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-primary"
            />
            <span className="font-mono text-[10.5px] tracking-[0.22em] text-foreground/85 uppercase">
              01 / CREATIVE STUDIO
            </span>
          </div>

          <div className="flex items-center gap-4 font-mono text-[10px] tracking-[0.2em] text-muted uppercase sm:text-[10.5px]">
            <span className="hidden sm:inline">
              VISUALS · INTERACTIVE SYSTEMS · AI CINEMA
            </span>
            <span className="inline-flex items-center gap-1.5 text-foreground/78">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-secondary"
              />
              PORTFOLIO EDITION
            </span>
          </div>
        </div>

        {/* Main Oversized Hero Typography Row + Synchronized R3F Character Jumping Stage */}
        <div
          ref={typographyStageRef}
          className="relative flex flex-col justify-between gap-4 border-b border-[color:var(--border-subtle)] pt-18 pb-6 sm:pt-22 lg:flex-row lg:items-end lg:pt-28 lg:pb-7"
        >
          {/* Transparent R3F Canvas synchronized to DOM letter cap-height anchors */}
          {showTypography3D ? (
            <div
              aria-hidden="true"
              data-hero-character-overlay
              className="pointer-events-none absolute inset-0 z-20 overflow-visible"
            >
              <WebGLErrorBoundary fallback={null} onError={handleSceneError}>
                <LazyHeroTypographyScene
                  letters={stageMetrics.letters}
                  stageWidth={stageMetrics.width}
                  stageHeight={stageMetrics.height}
                  isVisible={active3D}
                  reducedMotion={reducedMotion}
                  replayNonce={replayNonce}
                  onTelemetry={handleTelemetry}
                  onLetterImpact={handleLetterImpact}
                  onLoadError={handleSceneError}
                />
              </WebGLErrorBoundary>
            </div>
          ) : null}

          <h1
            id="hero-studio-heading"
            aria-label="GBEST STUDIO."
            className="hero-display-type relative z-10 text-foreground uppercase"
          >
            <span
              aria-hidden="true"
              className="inline-flex flex-wrap items-baseline gap-x-[0.22em] gap-y-14 sm:gap-y-16"
            >
              <span data-hero-heading-word className="inline-flex items-baseline">
                {GBEST_LETTERS.map((char, i) => (
                  <span
                    key={`gbest-${i}`}
                    ref={(el) => {
                      letterElsRef.current[i] = el;
                    }}
                    data-hero-letter={char}
                    data-hero-letter-index={i}
                    className="inline-block will-change-transform"
                  >
                    {char}
                  </span>
                ))}
              </span>
              <span
                data-hero-heading-word
                className="inline-flex items-baseline whitespace-nowrap"
              >
                <span className="inline-flex items-baseline">
                  {STUDIO_LETTERS.map((char, i) => {
                    const globalIdx = GBEST_LETTERS.length + i;
                    return (
                      <span
                        key={`studio-${i}`}
                        ref={(el) => {
                          letterElsRef.current[globalIdx] = el;
                        }}
                        data-hero-letter={char}
                        data-hero-letter-index={globalIdx}
                        className="inline-block will-change-transform"
                      >
                        {char}
                      </span>
                    );
                  })}
                </span>
                <span className="-ml-[0.02em] text-primary">.</span>
              </span>
            </span>
          </h1>

          {/* Right-aligned editorial colophon anchoring the upper-right grid edge on large desktop */}
          <div
            data-hero-colophon
            className="relative z-10 hidden shrink-0 flex-col items-end gap-1 pb-1.5 text-right xl:flex"
          >
            <span className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
              MULTI-DISCIPLINARY PRACTICE
            </span>
            <span className="inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-foreground/80 uppercase">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-accent"
              />
              DESIGN · ENGINEERING · FILM
            </span>
          </div>
        </div>

        {/* Unified Asymmetric Editorial Composition: Left Narrative & CTAs / Right 3D Stage */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10 xl:gap-12">
          {/* Left Column: Professional Descriptors, Intro, CTAs */}
          <div className="flex flex-col justify-between gap-7 lg:col-span-6 lg:gap-8 xl:col-span-7">
            {/* Professional Descriptors — Structured 2x2 Architectural Ledger */}
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
                  DISCIPLINES
                </p>
                <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                  01 — 04
                </span>
              </div>

              <ul
                aria-label="Core studio disciplines"
                className="grid grid-cols-1 border-t border-[color:var(--border-subtle)] sm:grid-cols-2"
              >
                {STUDIO_DISCIPLINES.map((discipline) => (
                  <li
                    key={discipline.index}
                    data-hero-discipline
                    className="group/item flex items-center gap-3.5 border-b border-[color:var(--border-subtle)] py-3.5 transition-colors duration-200 hover:bg-foreground/[0.02] sm:odd:border-r sm:odd:pr-5 sm:even:pl-5"
                  >
                    <span className="font-mono text-[11px] tracking-[0.14em] text-primary transition-transform duration-200 group-hover/item:translate-x-0.5">
                      {discipline.index}
                    </span>
                    <span className="font-mono text-xs font-medium tracking-[0.15em] text-foreground/90 uppercase transition-colors duration-200 group-hover/item:text-foreground sm:text-[12.5px]">
                      {discipline.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Hero Introduction */}
            <div data-hero-intro className="space-y-3">
              <p className="max-w-[32ch] font-sans text-[1.22rem] leading-[1.42] font-normal tracking-[-0.018em] text-pretty text-foreground/92 sm:text-[1.42rem] lg:text-[1.52rem] xl:text-[1.64rem]">
                I design visuals, build digital experiences and create stories
                through technology.
              </p>
            </div>

            {/* Primary & Secondary Call-To-Action Buttons */}
            <div
              data-hero-actions
              className="flex flex-col gap-3.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
            >
              <StudioButton
                href="#work"
                variant="primary"
                iconDirection="down-right"
                icon={<ArrowDownRight className="h-4 w-4" strokeWidth={2} />}
                className="w-full sm:w-auto"
              >
                EXPLORE MY WORK
              </StudioButton>

              <StudioButton
                href="#contact"
                variant="secondary"
                iconDirection="up-right"
                icon={<ArrowUpRight className="h-4 w-4" strokeWidth={2} />}
                className="w-full sm:w-auto"
              >
                LET&apos;S CONNECT
              </StudioButton>
            </div>
          </div>

          {/* Right Column: Dedicated Architectural 3D Character Display Stage */}
          <div data-hero-stage className="lg:col-span-6 xl:col-span-5">
            <CharacterStage
              isVisible={active3D}
              reducedMotion={reducedMotion}
              subscribeHeroTelemetry={subscribeHeroTelemetry}
              onReplayHeroJump={handleReplayHeroJump}
            />
          </div>
        </div>

        {/* Bottom Hero Bar: Scroll Indicator + Subtle Architectural Note */}
        <div
          data-hero-scroll
          className="flex flex-wrap items-center justify-between gap-4 border-t border-[color:var(--border-subtle)] pt-4"
        >
          <ScrollIndicator targetHref="#about" />

          <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-accent"
            />
            <span>DESIGN · CODE · CINEMA</span>
          </div>
        </div>
      </div>
    </section>
  );
}
