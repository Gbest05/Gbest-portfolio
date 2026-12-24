"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  CHARACTER_ANIMATION_CLIPS,
  type CharacterAnimationName,
} from "@/lib/character-spec";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";
import {
  createCharacterInstance,
  disposeCharacterInstance,
  loadCharacterGltf,
  transitionCharacterAction,
  type CharacterInstance,
} from "@/components/hero/character/loadCharacterGltf";
import { StudioEnvironmentRig } from "@/components/hero/character/StudioEnvironmentRig";

export interface LetterAnchor {
  readonly index: number;
  readonly char: string;
  readonly word: "GBEST" | "STUDIO";
  /** Horizontal center relative to the typography overlay container (px) */
  readonly centerX: number;
  /** Visual cap-height top edge relative to the typography overlay container (px) */
  readonly topY: number;
  readonly width: number;
  readonly height: number;
}

export interface HeroTypographyTelemetry {
  readonly activeClip: CharacterAnimationName;
  readonly activeLetterIndex: number;
  readonly activeLetterChar: string;
  readonly phase: "idle" | "crouch" | "airborne" | "land" | "walk";
  readonly sequenceComplete: boolean;
}

export interface HeroTypographySceneProps {
  readonly letters: readonly LetterAnchor[];
  readonly stageWidth: number;
  readonly stageHeight: number;
  readonly isVisible: boolean;
  readonly reducedMotion: boolean;
  readonly replayNonce: number;
  readonly onTelemetry?: (telemetry: HeroTypographyTelemetry) => void;
  readonly onLetterImpact?: (letterIndex: number) => void;
  readonly onLoadError?: () => void;
}

const CAMERA_FOV = 22;
const CAMERA_Z = 12;
const CHARACTER_NATURAL_HEIGHT = 1.8;

/**
 * Radial soft contact shadow texture generated procedurally once per mount.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, "rgba(0, 0, 0, 0.72)");
    grad.addColorStop(0.45, "rgba(0, 0, 0, 0.34)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Selects well-spaced letter indices for the hero jump choreography so every jump
 * covers an athletic, believable horizontal span on both desktop and mobile.
 *
 * Letters layout: 0:G 1:B 2:E 3:S 4:T | 5:S 6:T 7:U 8:D 9:I 10:O
 */
function buildRouteStops(
  letters: readonly LetterAnchor[],
  stageWidth: number
): Array<{ letterIndex: number; mode: "jump" | "walk" }> {
  if (letters.length < 11) {
    return letters.map((_, i) => ({
      letterIndex: i,
      mode: "jump",
    }));
  }

  // On compact mobile viewports, skip every other interior letter so arcs stay clean
  if (stageWidth < 640) {
    return [
      { letterIndex: 0, mode: "jump" }, // Start G
      { letterIndex: 2, mode: "jump" }, // E
      { letterIndex: 4, mode: "jump" }, // T
      { letterIndex: 5, mode: "jump" }, // S (word gap)
      { letterIndex: 6, mode: "walk" }, // Reposition walk S -> T
      { letterIndex: 8, mode: "jump" }, // D
      { letterIndex: 10, mode: "jump" }, // O (finale)
    ];
  }

  // Full desktop choreography covering GBEST -> STUDIO with an intentional Walk reposition on S -> T
  return [
    { letterIndex: 0, mode: "jump" }, // Start on G
    { letterIndex: 1, mode: "jump" }, // G -> B
    { letterIndex: 2, mode: "jump" }, // B -> E
    { letterIndex: 3, mode: "jump" }, // E -> S
    { letterIndex: 4, mode: "jump" }, // S -> T
    { letterIndex: 5, mode: "jump" }, // T -> S (athletic word-gap leap)
    { letterIndex: 6, mode: "walk" }, // S -> T (brief in-place-synced Walk reposition)
    { letterIndex: 7, mode: "jump" }, // T -> U
    { letterIndex: 8, mode: "jump" }, // U -> D
    { letterIndex: 10, mode: "jump" }, // D -> O (clears narrow I onto O finale)
  ];
}

interface InnerProps extends HeroTypographySceneProps {
  readonly instance: CharacterInstance;
}

function LetterJumpingActor({
  instance,
  letters,
  stageWidth,
  stageHeight,
  isVisible,
  reducedMotion,
  replayNonce,
  onTelemetry,
  onLetterImpact,
}: InnerProps) {
  const { invalidate } = useThree();
  const actorGroupRef = useRef<THREE.Group | null>(null);
  const shadowMeshRef = useRef<THREE.Mesh | null>(null);
  const currentClipRef = useRef<CharacterAnimationName | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const onTelemetryRef = useRef(onTelemetry);
  const onLetterImpactRef = useRef(onLetterImpact);
  useEffect(() => {
    onTelemetryRef.current = onTelemetry;
    onLetterImpactRef.current = onLetterImpact;
  }, [onTelemetry, onLetterImpact]);

  // Procedural contact shadow texture + cleanup
  const shadowTexture = useMemo(() => createContactShadowTexture(), []);
  useEffect(() => {
    return () => {
      shadowTexture.dispose();
    };
  }, [shadowTexture]);

  // Precompute world-space letter landing coordinates on z = 0 plane
  const worldMetrics = useMemo(() => {
    const safeW = Math.max(stageWidth, 1);
    const safeH = Math.max(stageHeight, 1);
    const worldHeight = 2 * CAMERA_Z * Math.tan((CAMERA_FOV * Math.PI) / 360);
    const worldWidth = worldHeight * (safeW / safeH);
    const pxToWorldY = worldHeight / safeH;

    const avgLetterH =
      letters.length > 0
        ? letters.reduce((sum, l) => sum + l.height, 0) / letters.length
        : 90;

    // Scale character naturally relative to oversized typography without clipping top of stage
    const desiredPxHeight = Math.min(
      Math.max(avgLetterH * 0.86, 54),
      Math.min(110, safeH * 0.46)
    );
    const charScale = (desiredPxHeight * pxToWorldY) / CHARACTER_NATURAL_HEIGHT;

    const toWorld = (px: number, py: number) => ({
      x: (px / safeW - 0.5) * worldWidth,
      y: (0.5 - py / safeH) * worldHeight,
    });

    const anchors = letters.map((l) => {
      const pt = toWorld(l.centerX, l.topY);
      return {
        ...l,
        worldX: pt.x,
        worldY: pt.y,
        worldWidth: (l.width / safeW) * worldWidth,
      };
    });

    return {
      worldHeight,
      worldWidth,
      charScale,
      anchors,
      topCeilingY: worldHeight * 0.5 - charScale * CHARACTER_NATURAL_HEIGHT - 0.04,
    };
  }, [letters, stageWidth, stageHeight]);

  // Mutable animation state read every frame without React re-renders
  const poseStateRef = useRef({
    x: 0,
    y: 0,
    groundY: 0,
    rotY: 0.25,
    airHeight: 0,
  });

  // Pause/resume GSAP timeline smoothly when scrolled out of viewport
  useEffect(() => {
    if (!timelineRef.current) return;
    if (isVisible) {
      timelineRef.current.resume();
    } else {
      timelineRef.current.pause();
    }
  }, [isVisible]);

  // Build synchronized GSAP choreography whenever anchors, reducedMotion, or replayNonce change
  useEffect(() => {
    const anchors = worldMetrics.anchors;
    if (anchors.length === 0) return;

    ensureGsapRegistered();

    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }

    const startAnchor = anchors[0];
    const pose = poseStateRef.current;
    pose.x = startAnchor.worldX;
    pose.y = startAnchor.worldY;
    pose.groundY = startAnchor.worldY;
    pose.rotY = 0.22;
    pose.airHeight = 0;

    if (actorGroupRef.current) {
      actorGroupRef.current.position.set(pose.x, pose.y, 0);
      actorGroupRef.current.rotation.set(0, pose.rotY, 0);
    }

    // Reduced-motion mode: calm standing pose on G, zero jump choreography
    if (reducedMotion || instance.clips.missing.length > 0) {
      transitionCharacterAction(
        instance,
        currentClipRef,
        CHARACTER_ANIMATION_CLIPS.idle,
        0.15,
        { reset: true }
      );
      instance.mixer.update(0.016);
      invalidate();
      onTelemetryRef.current?.({
        activeClip: CHARACTER_ANIMATION_CLIPS.idle,
        activeLetterIndex: startAnchor.index,
        activeLetterChar: startAnchor.char,
        phase: "idle",
        sequenceComplete: true,
      });
      return;
    }

    const emitState = (
      clip: CharacterAnimationName,
      letterIdx: number,
      phase: HeroTypographyTelemetry["phase"],
      sequenceComplete = false
    ) => {
      const anchor = anchors[letterIdx] ?? startAnchor;
      onTelemetryRef.current?.({
        activeClip: clip,
        activeLetterIndex: anchor.index,
        activeLetterChar: anchor.char,
        phase,
        sequenceComplete,
      });
    };

    const stops = buildRouteStops(anchors, stageWidth);
    const tl = gsap.timeline({
      repeat: -1,
      repeatDelay: 4.5,
      paused: !isVisible,
    });

    // 1. Start in natural standing Idle pose on the first letter (G)
    tl.call(() => {
      pose.x = startAnchor.worldX;
      pose.y = startAnchor.worldY;
      pose.groundY = startAnchor.worldY;
      pose.airHeight = 0;
      transitionCharacterAction(
        instance,
        currentClipRef,
        CHARACTER_ANIMATION_CLIPS.idle,
        0.2,
        { reset: true }
      );
      emitState(CHARACTER_ANIMATION_CLIPS.idle, startAnchor.index, "idle");
    });

    // Initial calm standing beat before turning into the first jump
    tl.to(pose, {
      rotY: 0.22,
      duration: 0.7,
      ease: "none",
    });

    // Turn naturally toward the next letter (+X)
    tl.to(pose, {
      rotY: Math.PI * 0.48,
      duration: 0.28,
      ease: "power2.inOut",
    });

    // 2. Step through every letter segment (Jump or Walk reposition)
    for (let s = 1; s < stops.length; s++) {
      const prevAnchor = anchors[stops[s - 1].letterIndex];
      const nextAnchor = anchors[stops[s].letterIndex];
      if (!prevAnchor || !nextAnchor) continue;

      const dx = nextAnchor.worldX - prevAnchor.worldX;
      const dy = nextAnchor.worldY - prevAnchor.worldY;
      const absDx = Math.abs(dx);
      const facingYaw = dx >= 0 ? Math.PI * 0.48 : -Math.PI * 0.48;
      const sameBaseline = Math.abs(dy) < worldMetrics.charScale * 0.35;

      // Use Walk ONLY when repositioning across an adjacent continuous baseline step
      const shouldWalk = stops[s].mode === "walk" && sameBaseline && absDx > 0.02;

      if (shouldWalk) {
        // Real stride-matched speed so feet never slide
        const walkSpeed = Math.max(worldMetrics.charScale * 1.18, 0.35);
        const walkDur = Math.min(Math.max(absDx / walkSpeed, 0.42), 1.05);

        tl.call(() => {
          transitionCharacterAction(
            instance,
            currentClipRef,
            CHARACTER_ANIMATION_CLIPS.walk,
            0.14,
            { reset: true, timeScale: 1.05 }
          );
          emitState(CHARACTER_ANIMATION_CLIPS.walk, prevAnchor.index, "walk");
        });

        tl.to(pose, {
          x: nextAnchor.worldX,
          y: nextAnchor.worldY,
          groundY: nextAnchor.worldY,
          rotY: facingYaw,
          airHeight: 0,
          duration: walkDur,
          ease: "none",
        });

        tl.call(() => {
          onLetterImpactRef.current?.(nextAnchor.index);
          transitionCharacterAction(
            instance,
            currentClipRef,
            CHARACTER_ANIMATION_CLIPS.idle,
            0.16,
            { reset: false }
          );
          emitState(CHARACTER_ANIMATION_CLIPS.idle, nextAnchor.index, "idle");
        });

        tl.to({}, { duration: 0.32 });
        continue;
      }

      // === AUTHENTIC 3-PHASE JUMP: Jump start (crouch) -> Jump airborne (arc) -> Jump land (absorb) ===
      // Keyframe-verified timings from gbest-character.glb:
      // - Jump start: crouch anticipation 0.00-0.27s, liftoff at 0.32s
      // - Jump airborne: looped across apex & descent
      // - Jump land: touchdown at ~0.07s, absorption trough at 0.20s, stand recovery at 0.56s
      const crouchAnticipationSec = 0.32;
      const isWordGap = prevAnchor.word !== nextAnchor.word;
      const flightDurationSec = isWordGap ? 0.54 : 0.44;
      const preTouchdownLeadSec = 0.08;
      const landSettleSec = 0.5;

      const rawArcHeight = Math.min(
        Math.max(worldMetrics.charScale * (isWordGap ? 0.62 : 0.46), absDx * 0.24),
        worldMetrics.charScale * 0.76
      );
      const maxBaseY = Math.max(prevAnchor.worldY, nextAnchor.worldY);
      const availableCeiling = Math.max(
        0.12,
        worldMetrics.topCeilingY - maxBaseY
      );
      const arcHeight = Math.min(rawArcHeight, availableCeiling);

      const jumpStartLabel = `jump_${s}_start`;
      tl.addLabel(jumpStartLabel);

      // Phase A: Prepare & Crouch (ZERO horizontal sliding while feet are still planted!)
      tl.call(
        () => {
          pose.x = prevAnchor.worldX;
          pose.y = prevAnchor.worldY;
          pose.groundY = prevAnchor.worldY;
          pose.airHeight = 0;
          transitionCharacterAction(
            instance,
            currentClipRef,
            CHARACTER_ANIMATION_CLIPS.jumpStart,
            0.09,
            { reset: true }
          );
          emitState(
            CHARACTER_ANIMATION_CLIPS.jumpStart,
            prevAnchor.index,
            "crouch"
          );
        },
        undefined,
        jumpStartLabel
      );

      tl.to(
        pose,
        {
          rotY: facingYaw,
          duration: crouchAnticipationSec,
          ease: "power1.out",
        },
        jumpStartLabel
      );

      // Phase B: Liftoff & Ballistic Parabolic Arc (synchronized to liftoff at +0.32s)
      const liftoffLabel = `jump_${s}_liftoff`;
      tl.addLabel(liftoffLabel, `${jumpStartLabel}+=${crouchAnticipationSec}`);

      const flightProxy = { u: 0 };
      tl.fromTo(
        flightProxy,
        { u: 0 },
        {
          u: 1,
          duration: flightDurationSec,
          ease: "none",
          onUpdate: () => {
            const u = flightProxy.u;
            const baseX = prevAnchor.worldX + dx * u;
            const baseY = prevAnchor.worldY + dy * u;
            const parabola = 4 * arcHeight * u * (1 - u);
            pose.x = baseX;
            pose.y = baseY + parabola;
            pose.groundY = u < 0.5 ? prevAnchor.worldY : nextAnchor.worldY;
            pose.airHeight = parabola;
          },
          onComplete: () => {
            pose.x = nextAnchor.worldX;
            pose.y = nextAnchor.worldY;
            pose.groundY = nextAnchor.worldY;
            pose.airHeight = 0;
          },
        },
        liftoffLabel
      );

      // Blend cleanly from Jump start -> Jump airborne right after liftoff
      tl.call(
        () => {
          transitionCharacterAction(
            instance,
            currentClipRef,
            CHARACTER_ANIMATION_CLIPS.jumpAirborne,
            0.12,
            { reset: true }
          );
          emitState(
            CHARACTER_ANIMATION_CLIPS.jumpAirborne,
            nextAnchor.index,
            "airborne"
          );
        },
        undefined,
        `${liftoffLabel}+=0.10`
      );

      // Phase C: Trigger Jump land slightly before touchdown so feet plant right at contact frame (~0.07s)
      tl.call(
        () => {
          transitionCharacterAction(
            instance,
            currentClipRef,
            CHARACTER_ANIMATION_CLIPS.jumpLand,
            0.09,
            { reset: true }
          );
          emitState(
            CHARACTER_ANIMATION_CLIPS.jumpLand,
            nextAnchor.index,
            "land"
          );
        },
        undefined,
        `${liftoffLabel}+=${Math.max(0.16, flightDurationSec - preTouchdownLeadSec)}`
      );

      // Touchdown impact reaction on the target letter + grounded absorption phase (ZERO sliding)
      const touchdownLabel = `jump_${s}_touchdown`;
      tl.addLabel(touchdownLabel, `${liftoffLabel}+=${flightDurationSec}`);

      tl.call(
        () => {
          onLetterImpactRef.current?.(nextAnchor.index);
        },
        undefined,
        touchdownLabel
      );

      tl.to({}, { duration: landSettleSec }, touchdownLabel);

      // Phase D: Brief Idle settle on the landed letter before next jump
      const isFinalStop = s === stops.length - 1;
      tl.call(() => {
        transitionCharacterAction(
          instance,
          currentClipRef,
          CHARACTER_ANIMATION_CLIPS.idle,
          0.18,
          { reset: false }
        );
        emitState(
          CHARACTER_ANIMATION_CLIPS.idle,
          nextAnchor.index,
          "idle",
          isFinalStop
        );
      });

      if (!isFinalStop) {
        tl.to({}, { duration: isWordGap ? 0.42 : 0.34 });
      }
    }

    // 3. Finale on O: smoothly turn toward the viewer in natural Idle pose
    tl.to(pose, {
      rotY: 0,
      duration: 0.45,
      ease: "power2.out",
    });

    // Composed studio hold on the final letter before next replay cycle
    tl.to({}, { duration: 3.2 });

    // Smoothly turn back & prepare to loop cleanly from G
    tl.to(pose, {
      rotY: 0.22,
      duration: 0.25,
      ease: "power1.inOut",
    });

    timelineRef.current = tl;
    if (isVisible) {
      tl.play(0);
    }

    return () => {
      tl.kill();
      timelineRef.current = null;
    };
  }, [
    instance,
    worldMetrics,
    stageWidth,
    reducedMotion,
    replayNonce,
    isVisible,
    invalidate,
  ]);

  // Advance AnimationMixer + sync Three.js transforms & contact shadow every frame
  useFrame((_, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    instance.mixer.update(clampedDelta);

    const pose = poseStateRef.current;
    if (actorGroupRef.current) {
      actorGroupRef.current.position.set(pose.x, pose.y, 0);
      actorGroupRef.current.rotation.y = pose.rotY;
      actorGroupRef.current.scale.setScalar(worldMetrics.charScale);
    }

    if (shadowMeshRef.current) {
      const heightRatio = Math.min(
        pose.airHeight / Math.max(worldMetrics.charScale * 0.85, 0.1),
        1
      );
      const baseRadius = worldMetrics.charScale * 0.42;
      const scale = baseRadius * (1 + heightRatio * 0.45);
      shadowMeshRef.current.position.set(pose.x, pose.groundY + 0.004, 0);
      shadowMeshRef.current.scale.set(scale, scale * 0.42, 1);
      const mat = shadowMeshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.62 * (1 - heightRatio * 0.68);
    }
  });

  return (
    <>
      <StudioEnvironmentRig castShadows={false} shadowExtent={4} />
      <group ref={actorGroupRef}>
        <primitive object={instance.root} />
      </group>
      {/* Grounded dynamic contact shadow on the letter top edge */}
      <mesh
        ref={shadowMeshRef}
        rotation={[-Math.PI / 2.2, 0, 0]}
        renderOrder={-1}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={shadowTexture}
          transparent
          depthWrite={false}
          opacity={0.55}
        />
      </mesh>
    </>
  );
}

export function HeroTypographyScene(props: HeroTypographySceneProps) {
  const [instance, setInstance] = useState<CharacterInstance | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const canvasDomRef = useRef<HTMLCanvasElement | null>(null);

  const onLoadErrorRef = useRef(props.onLoadError);
  useEffect(() => {
    onLoadErrorRef.current = props.onLoadError;
  }, [props.onLoadError]);

  useEffect(() => {
    let active = true;
    let created: CharacterInstance | null = null;

    loadCharacterGltf()
      .then((gltf) => {
        if (!active) return;
        created = createCharacterInstance(gltf);
        setInstance(created);
      })
      .catch(() => {
        if (!active) return;
        onLoadErrorRef.current?.();
      });

    return () => {
      active = false;
      if (created) {
        disposeCharacterInstance(created);
      }
    };
  }, []);

  useEffect(() => {
    const dom = canvasDomRef.current;
    if (!dom) return;
    const onLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    dom.addEventListener("webglcontextlost", onLost, false);
    return () => {
      dom.removeEventListener("webglcontextlost", onLost, false);
    };
  }, [instance]);

  if (contextLost || props.stageWidth < 120 || props.stageHeight < 60) {
    return null;
  }

  const frameloop = !props.isVisible
    ? "never"
    : props.reducedMotion
      ? "demand"
      : "always";

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={frameloop}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      camera={{ fov: CAMERA_FOV, position: [0, 0, CAMERA_Z], near: 0.5, far: 40 }}
      onCreated={({ gl }) => {
        canvasDomRef.current = gl.domElement;
      }}
      style={{
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      {instance ? <LetterJumpingActor {...props} instance={instance} /> : null}
    </Canvas>
  );
}
