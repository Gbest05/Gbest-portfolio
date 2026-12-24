"use client";

import dynamic from "next/dynamic";
import {
  memo,
  useCallback,
  useEffect,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Box, RotateCcw } from "lucide-react";
import {
  CHARACTER_ANIMATION_CLIPS,
  type CharacterAnimationName,
} from "@/lib/character-spec";
import { detectWebGLSupport } from "@/lib/webgl";
import type { HeroTypographyTelemetry } from "@/components/hero/character/HeroTypographyScene";
import type { StudioPreviewMode } from "@/components/hero/character/StudioViewportScene";
import { WebGLErrorBoundary } from "@/components/hero/character/WebGLErrorBoundary";

const LazyStudioViewportScene = dynamic(
  () =>
    import("@/components/hero/character/StudioViewportScene").then(
      (mod) => mod.StudioViewportScene
    ),
  { ssr: false }
);

export interface CharacterStageProps {
  /**
   * Optional custom render slot overriding the built-in Phase 2B R3F studio viewport.
   */
  sceneSlot?: ReactNode;
  /** Whether the hero section is currently visible in the viewport (pauses GPU work offscreen) */
  isVisible?: boolean;
  /** Honors prefers-reduced-motion */
  reducedMotion?: boolean;
  /** Subscription for live headline telemetry without triggering HeroSection re-renders */
  subscribeHeroTelemetry?: (
    listener: (t: HeroTypographyTelemetry) => void
  ) => () => void;
  /** Trigger to replay the headline letter-jump choreography */
  onReplayHeroJump?: () => void;
}

const PREVIEW_MODES: ReadonlyArray<{ id: StudioPreviewMode; label: string }> = [
  { id: "idle", label: "IDLE" },
  { id: "walk", label: "WALK" },
  { id: "jump", label: "JUMP" },
];

function HeroTelemetryReadout({
  subscribe,
}: {
  subscribe?: (listener: (t: HeroTypographyTelemetry) => void) => () => void;
}) {
  const [telemetry, setTelemetry] = useState<HeroTypographyTelemetry | null>(
    null
  );

  useEffect(() => {
    if (!subscribe) return;
    return subscribe(setTelemetry);
  }, [subscribe]);

  return (
    <span className="hidden font-mono text-[9.5px] tracking-[0.18em] text-muted uppercase sm:inline">
      {telemetry
        ? `HERO · ${telemetry.activeLetterChar} · ${telemetry.activeClip}`
        : "35MM RIG"}
    </span>
  );
}

export const CharacterStage = memo(function CharacterStage({
  sceneSlot,
  isVisible = true,
  reducedMotion = false,
  subscribeHeroTelemetry,
  onReplayHeroJump,
}: CharacterStageProps) {
  const [pointer, setPointer] = useState({ x: 50, y: 36, active: false });
  const [webglReady, setWebglReady] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [previewMode, setPreviewMode] = useState<StudioPreviewMode>("idle");
  const [stageClip, setStageClip] = useState<CharacterAnimationName>(
    CHARACTER_ANIMATION_CLIPS.idle
  );

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
  }, []);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setPointer({ x, y, active: true });
  };

  const handleMouseLeave = () => {
    setPointer({ x: 50, y: 36, active: false });
  };

  const handleReady = useCallback(() => {
    setModelReady(true);
  }, []);

  const handleError = useCallback(() => {
    setHasError(true);
  }, []);

  const pointerNormX = pointer.active ? (pointer.x - 50) / 50 : 0;
  const pointerNormY = pointer.active ? (pointer.y - 50) / 50 : 0;
  const showInteractive3D = !sceneSlot && webglReady && !hasError;

  const architecturalFallback = (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-4 py-5 sm:px-6">
      {/* Architectural 3D Perspective Studio Floor & Turntable Geometry */}
      <svg
        aria-hidden="true"
        viewBox="0 0 460 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none h-full max-h-[295px] w-full max-w-[440px]"
      >
        <defs>
          <linearGradient
            id="stage-axis-fade"
            x1="230"
            y1="26"
            x2="230"
            y2="255"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#075B55" stopOpacity="0" />
            <stop offset="0.45" stopColor="#F3F0E8" stopOpacity="0.14" />
            <stop offset="0.88" stopColor="#F5BD18" stopOpacity="0.38" />
            <stop offset="1" stopColor="#F5BD18" stopOpacity="0" />
          </linearGradient>

          <linearGradient
            id="stage-horizon-fade"
            x1="20"
            y1="214"
            x2="440"
            y2="214"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#F3F0E8" stopOpacity="0" />
            <stop offset="0.22" stopColor="#075B55" stopOpacity="0.35" />
            <stop offset="0.5" stopColor="#F3F0E8" stopOpacity="0.2" />
            <stop offset="0.78" stopColor="#F5BD18" stopOpacity="0.32" />
            <stop offset="1" stopColor="#F3F0E8" stopOpacity="0" />
          </linearGradient>

          <radialGradient
            id="stage-plinth-fill"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(230 232) rotate(90) scale(46 138)"
          >
            <stop offset="0" stopColor="#F5BD18" stopOpacity="0.2" />
            <stop offset="0.45" stopColor="#075B55" stopOpacity="0.22" />
            <stop offset="1" stopColor="#0D100F" stopOpacity="0" />
          </radialGradient>

          <linearGradient
            id="stage-shaft-glow"
            x1="230"
            y1="44"
            x2="230"
            y2="232"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#075B55" stopOpacity="0" />
            <stop offset="0.55" stopColor="#075B55" stopOpacity="0.16" />
            <stop offset="1" stopColor="#F5BD18" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        <g opacity="0.55">
          <line
            x1="20"
            y1="214"
            x2="440"
            y2="214"
            stroke="url(#stage-horizon-fade)"
            strokeWidth="1"
          />
          <line
            x1="44"
            y1="238"
            x2="416"
            y2="238"
            stroke="#F3F0E8"
            strokeOpacity="0.06"
            strokeWidth="1"
          />
          <line
            x1="12"
            y1="274"
            x2="448"
            y2="274"
            stroke="#F3F0E8"
            strokeOpacity="0.05"
            strokeWidth="1"
          />
          <line
            x1="230"
            y1="214"
            x2="22"
            y2="306"
            stroke="#F3F0E8"
            strokeOpacity="0.06"
            strokeWidth="1"
          />
          <line
            x1="230"
            y1="214"
            x2="112"
            y2="306"
            stroke="#F3F0E8"
            strokeOpacity="0.06"
            strokeWidth="1"
          />
          <line
            x1="230"
            y1="214"
            x2="348"
            y2="306"
            stroke="#F3F0E8"
            strokeOpacity="0.06"
            strokeWidth="1"
          />
          <line
            x1="230"
            y1="214"
            x2="438"
            y2="306"
            stroke="#F3F0E8"
            strokeOpacity="0.06"
            strokeWidth="1"
          />
        </g>

        <path
          d="M178 44L282 44L306 232L154 232Z"
          fill="url(#stage-shaft-glow)"
        />
        <line
          x1="230"
          y1="28"
          x2="230"
          y2="254"
          stroke="url(#stage-axis-fade)"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        <ellipse
          cx="230"
          cy="234"
          rx="148"
          ry="42"
          fill="url(#stage-plinth-fill)"
        />
        <ellipse
          cx="230"
          cy="234"
          rx="144"
          ry="38"
          stroke="#F3F0E8"
          strokeOpacity="0.14"
          strokeWidth="1"
        />
        <ellipse
          cx="230"
          cy="233"
          rx="108"
          ry="27"
          stroke="#075B55"
          strokeOpacity="0.65"
          strokeWidth="1.25"
        />
        <ellipse
          cx="230"
          cy="232"
          rx="70"
          ry="16"
          stroke="#F5BD18"
          strokeOpacity="0.58"
          strokeWidth="1.25"
        />
        <path
          d="M160 232V238C160 246.8 191.3 254 230 254C268.7 254 300 246.8 300 238V232"
          stroke="#F5BD18"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <line
          x1="214"
          y1="232"
          x2="246"
          y2="232"
          stroke="#F5BD18"
          strokeOpacity="0.65"
          strokeWidth="1"
        />
        <circle cx="230" cy="232" r="3" fill="#F5BD18" fillOpacity="0.9" />

        <g className="stage-orbit-slow" opacity="0.55">
          <circle
            cx="230"
            cy="126"
            r="58"
            stroke="#F3F0E8"
            strokeOpacity="0.11"
            strokeWidth="1"
            strokeDasharray="2 7"
          />
          <path
            d="M230 62V70M230 182V190M166 126H174M286 126H294"
            stroke="#075B55"
            strokeOpacity="0.85"
            strokeWidth="1.25"
          />
        </g>

        <path
          d="M188 90A56 56 0 0 1 272 90"
          stroke="#F5BD18"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        <path
          d="M272 162A56 56 0 0 1 188 162"
          stroke="#075B55"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <circle cx="230" cy="126" r="2.5" fill="#F3F0E8" fillOpacity="0.45" />
        <path
          d="M218 126H224M236 126H242M230 114V120M230 132V138"
          stroke="#F3F0E8"
          strokeOpacity="0.24"
          strokeWidth="1"
        />
      </svg>

      {/* Subtle Recessed Stage Status Pill */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2">
        <div className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border-subtle)] bg-background/80 px-3 py-1 backdrop-blur-md">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-primary"
          />
          <span className="font-mono text-[9.5px] tracking-[0.2em] whitespace-nowrap text-foreground/80 uppercase">
            {hasError || !webglReady
              ? "STUDIO STAGE · STATIC VIEW"
              : "LOADING 3D RIG..."}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <aside
      aria-label="Interactive 3D character display stage"
      data-stage-ready="r3f-live"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative flex min-h-[375px] w-full flex-col overflow-hidden rounded-[24px] border border-[color:var(--border-medium)] bg-surface/90 p-1.5 shadow-[var(--shadow-stage)] transition-colors duration-500 hover:border-[color:var(--border-strong)] sm:min-h-[415px] lg:h-full lg:min-h-[420px]"
    >
      {/* Subtle outer specular hover illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[24px] transition-opacity duration-500"
        style={{
          opacity: pointer.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${pointer.x}% ${pointer.y}%, rgba(245, 189, 24, 0.08), transparent 70%)`,
        }}
      />

      {/* Recessed Obsidian 3D Viewport Cavity */}
      <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[18px] border border-[color:var(--border-subtle)] bg-[color:var(--viewport-obsidian)]">
        {/* Multi-Layer Studio Lighting Rig: Overhead Deep Teal Key + Warm Yellow Rim + Ground Falloff */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(72% 52% at 50% 6%, rgba(7, 91, 85, 0.34) 0%, rgba(13, 16, 15, 0) 68%), radial-gradient(48% 36% at 86% 74%, rgba(245, 189, 24, 0.13) 0%, rgba(13, 16, 15, 0) 70%), radial-gradient(62% 38% at 50% 92%, rgba(245, 189, 24, 0.11) 0%, rgba(7, 91, 85, 0.08) 46%, rgba(13, 16, 15, 0) 74%)",
          }}
        />

        {/* Soft volumetric overhead cone descending to stage center */}
        <div
          aria-hidden="true"
          className="stage-beam-breathe pointer-events-none absolute inset-x-0 top-0 h-[78%]"
          style={{
            background:
              "conic-gradient(from 164deg at 50% -6%, transparent 0deg, rgba(7, 91, 85, 0.18) 12deg, rgba(243, 240, 232, 0.045) 16deg, rgba(7, 91, 85, 0.14) 22deg, transparent 34deg)",
          }}
        />

        {/* Subtle interactive pointer fill light inside viewport */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            opacity: pointer.active ? 0.85 : 0,
            background: `radial-gradient(240px circle at ${pointer.x}% ${pointer.y}%, rgba(7, 91, 85, 0.18), transparent 72%)`,
          }}
        />

        {/* Top Perimeter Viewport HUD Bar */}
        <div className="relative z-10 flex items-center justify-between border-b border-[color:var(--border-subtle)] bg-background/45 px-4 py-2.5 backdrop-blur-sm sm:px-5">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_rgba(185,77,70,0.6)]"
            />
            <span className="font-mono text-[10px] tracking-[0.2em] text-foreground/75 uppercase">
              VIEWPORT 01
            </span>
            <span
              aria-hidden="true"
              className="hidden h-2.5 w-px bg-[color:var(--border-medium)] sm:inline-block"
            />
            <HeroTelemetryReadout subscribe={subscribeHeroTelemetry} />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--border-subtle)] bg-surface/75 px-2.5 py-0.5 font-mono text-[9.5px] tracking-[0.18em] text-muted uppercase">
            <Box className="h-3 w-3 text-primary" strokeWidth={1.75} />
            {modelReady ? "R3F LIVE" : "R3F READY"}
          </span>
        </div>

        {/* Interactive 3D Viewport Canvas Mount */}
        <div
          data-r3f-canvas-mount
          className="relative z-10 flex min-h-[290px] flex-1 flex-col items-center justify-center overflow-hidden sm:min-h-[320px]"
        >
          {/* Perimeter Optical Corner Brackets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-2.5 z-20 h-3.5 w-3.5 border-t border-l border-foreground/22"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-2.5 z-20 h-3.5 w-3.5 border-t border-r border-foreground/22"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 h-3.5 w-3.5 border-b border-l border-foreground/22"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 h-3.5 w-3.5 border-r border-b border-foreground/22"
          />

          {sceneSlot ? (
            sceneSlot
          ) : showInteractive3D ? (
            <WebGLErrorBoundary
              fallback={architecturalFallback}
              onError={handleError}
            >
              <div className="relative h-full w-full flex-1">
                {!modelReady ? (
                  <div className="pointer-events-none absolute inset-0 z-10">
                    {architecturalFallback}
                  </div>
                ) : null}

                <div
                  className={`h-full w-full transition-opacity duration-500 ${
                    modelReady ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <LazyStudioViewportScene
                    mode={previewMode}
                    isVisible={isVisible}
                    reducedMotion={reducedMotion}
                    pointerX={pointerNormX}
                    pointerY={pointerNormY}
                    onActiveClipChange={setStageClip}
                    onReady={handleReady}
                    onLoadError={handleError}
                  />
                </div>

                {/* Restrained Studio Clip Controls (hidden under reduced-motion) */}
                {modelReady && !reducedMotion ? (
                  <div className="absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-2">
                    <div
                      role="group"
                      aria-label="Character animation preview"
                      className="inline-flex items-center gap-1 rounded-full border border-[color:var(--border-subtle)] bg-background/80 p-1 backdrop-blur-md"
                    >
                      {PREVIEW_MODES.map((m) => {
                        const active = previewMode === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setPreviewMode(m.id)}
                            aria-pressed={active}
                            className={`min-h-[30px] cursor-pointer rounded-full px-2.5 py-1 font-mono text-[9.5px] tracking-[0.16em] uppercase transition-colors ${
                              active
                                ? "bg-primary text-background font-medium"
                                : "text-foreground/75 hover:text-foreground"
                            }`}
                          >
                            {m.label}
                          </button>
                        );
                      })}
                    </div>

                    {onReplayHeroJump ? (
                      <button
                        type="button"
                        onClick={onReplayHeroJump}
                        className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[color:var(--border-subtle)] bg-background/80 px-3 py-1.5 font-mono text-[9.5px] tracking-[0.16em] text-foreground/85 uppercase backdrop-blur-md transition-colors hover:border-[color:var(--border-primary)] hover:text-primary"
                        title="Replay character jumping across GBEST STUDIO"
                      >
                        <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                        REPLAY
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </WebGLErrorBoundary>
          ) : (
            architecturalFallback
          )}
        </div>

        {/* Bottom Art-Direction Metadata Strip */}
        <div className="relative z-10 border-t border-[color:var(--border-subtle)] bg-background/65 px-4 py-3 backdrop-blur-md sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="font-mono text-[9.5px] tracking-[0.2em] text-muted uppercase">
                ACTIVE CLIP · MALE_ADULT_04
              </p>
              <p className="text-xs font-medium text-foreground/88">
                {modelReady
                  ? `${stageClip} · Black Streetwear`
                  : "Black Streetwear · Yellow Accent"}
              </p>
            </div>

            {/* Restrained Studio Colour Calibration Swatches */}
            <div
              aria-label="Studio lighting and palette calibration"
              className="flex items-center gap-2 rounded-full border border-[color:var(--border-subtle)] bg-surface/75 px-2.5 py-1"
            >
              <span className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
                CAL
              </span>
              <span
                title="Primary Yellow (#F5BD18)"
                className="h-2 w-2 rounded-full bg-primary"
              />
              <span
                title="Secondary Teal (#075B55)"
                className="h-2 w-2 rounded-full bg-secondary"
              />
              <span
                title="Accent Detail (#B94D46)"
                className="h-2 w-2 rounded-full bg-accent"
              />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
});
