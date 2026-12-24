"use client";

import { useEffect, useRef, useState } from "react";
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

export type StudioPreviewMode = "idle" | "walk" | "jump";

export interface StudioViewportSceneProps {
  readonly mode: StudioPreviewMode;
  readonly isVisible: boolean;
  readonly reducedMotion: boolean;
  readonly pointerX: number;
  readonly pointerY: number;
  readonly onActiveClipChange?: (clip: CharacterAnimationName) => void;
  readonly onReady?: () => void;
  readonly onLoadError?: () => void;
}

interface InnerStudioProps extends StudioViewportSceneProps {
  readonly instance: CharacterInstance;
}

function StudioTurntableActor({
  instance,
  mode,
  reducedMotion,
  pointerX,
  pointerY,
  onActiveClipChange,
}: InnerStudioProps) {
  const { invalidate } = useThree();
  const groupRef = useRef<THREE.Group | null>(null);
  const currentClipRef = useRef<CharacterAnimationName | null>(null);
  const jumpTlRef = useRef<gsap.core.Timeline | null>(null);
  const jumpHeightRef = useRef({ y: 0 });
  const smoothYawRef = useRef(0.18);

  const onActiveClipRef = useRef(onActiveClipChange);
  useEffect(() => {
    onActiveClipRef.current = onActiveClipChange;
  }, [onActiveClipChange]);

  useEffect(() => {
    if (jumpTlRef.current) {
      jumpTlRef.current.kill();
      jumpTlRef.current = null;
    }
    jumpHeightRef.current.y = 0;

    if (reducedMotion || mode === "idle") {
      transitionCharacterAction(
        instance,
        currentClipRef,
        CHARACTER_ANIMATION_CLIPS.idle,
        0.22,
        { reset: false }
      );
      onActiveClipRef.current?.(CHARACTER_ANIMATION_CLIPS.idle);
      if (reducedMotion) {
        instance.mixer.update(0.016);
        invalidate();
      }
      return;
    }

    if (mode === "walk") {
      transitionCharacterAction(
        instance,
        currentClipRef,
        CHARACTER_ANIMATION_CLIPS.walk,
        0.2,
        { reset: true }
      );
      onActiveClipRef.current?.(CHARACTER_ANIMATION_CLIPS.walk);
      return;
    }

    // Authentic 3-stage jump preview on the studio turntable:
    // Jump start (crouch 0.32s) -> liftoff -> Jump airborne (parabolic arc) -> Jump land (absorb) -> Idle
    ensureGsapRegistered();
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.1 });
    const proxy = { u: 0 };

    tl.call(() => {
      jumpHeightRef.current.y = 0;
      transitionCharacterAction(
        instance,
        currentClipRef,
        CHARACTER_ANIMATION_CLIPS.jumpStart,
        0.1,
        { reset: true }
      );
      onActiveClipRef.current?.(CHARACTER_ANIMATION_CLIPS.jumpStart);
    });

    // Wait grounded during crouch anticipation (0.32s)
    tl.to({}, { duration: 0.32 });

    // Parabolic vertical lift synchronized with liftoff
    tl.addLabel("liftoff");
    tl.fromTo(
      proxy,
      { u: 0 },
      {
        u: 1,
        duration: 0.46,
        ease: "none",
        onUpdate: () => {
          const u = proxy.u;
          jumpHeightRef.current.y = 4 * 0.32 * u * (1 - u);
        },
        onComplete: () => {
          jumpHeightRef.current.y = 0;
        },
      },
      "liftoff"
    );

    tl.call(
      () => {
        transitionCharacterAction(
          instance,
          currentClipRef,
          CHARACTER_ANIMATION_CLIPS.jumpAirborne,
          0.12,
          { reset: true }
        );
        onActiveClipRef.current?.(CHARACTER_ANIMATION_CLIPS.jumpAirborne);
      },
      undefined,
      "liftoff+=0.10"
    );

    tl.call(
      () => {
        transitionCharacterAction(
          instance,
          currentClipRef,
          CHARACTER_ANIMATION_CLIPS.jumpLand,
          0.09,
          { reset: true }
        );
        onActiveClipRef.current?.(CHARACTER_ANIMATION_CLIPS.jumpLand);
      },
      undefined,
      "liftoff+=0.38"
    );

    // Grounded landing absorption recovery
    tl.to({}, { duration: 0.56 }, "liftoff+=0.46");

    tl.call(() => {
      transitionCharacterAction(
        instance,
        currentClipRef,
        CHARACTER_ANIMATION_CLIPS.idle,
        0.2,
        { reset: false }
      );
      onActiveClipRef.current?.(CHARACTER_ANIMATION_CLIPS.idle);
    });

    const heightState = jumpHeightRef.current;
    jumpTlRef.current = tl;
    return () => {
      tl.kill();
      jumpTlRef.current = null;
      heightState.y = 0;
    };
  }, [instance, mode, reducedMotion, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    instance.mixer.update(dt);

    const targetYaw = reducedMotion ? 0.16 : 0.16 + pointerX * 0.34;
    smoothYawRef.current += (targetYaw - smoothYawRef.current) * Math.min(dt * 6, 1);

    if (groupRef.current) {
      groupRef.current.position.set(0, -0.92 + jumpHeightRef.current.y, 0);
      groupRef.current.rotation.y = smoothYawRef.current;
    }
  });

  return (
    <>
      <StudioEnvironmentRig
        castShadows
        pointerX={pointerX}
        pointerY={pointerY}
        shadowExtent={2.1}
      />

      {/* Grounded Studio Character */}
      <group ref={groupRef} position={[0, -0.92, 0]} scale={1.04}>
        <primitive object={instance.root} />
      </group>

      {/* Architectural Obsidian Studio Turntable Floor & Calibrated Rings */}
      <group position={[0, -0.925, 0]}>
        {/* Shadow-receiving studio floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[1.65, 48]} />
          <shadowMaterial transparent opacity={0.48} color="#050706" />
        </mesh>

        {/* Subtle matte plinth disc */}
        <mesh position={[0, -0.025, 0]} receiveShadow>
          <cylinderGeometry args={[0.92, 0.98, 0.04, 48]} />
          <meshStandardMaterial
            color="#151917"
            roughness={0.82}
            metalness={0.18}
          />
        </mesh>

        {/* Inner Signature Yellow Rim Ring (#F5BD18) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
          <ringGeometry args={[0.62, 0.635, 64]} />
          <meshBasicMaterial
            color="#f5bd18"
            transparent
            opacity={0.48}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Outer Deep Teal Calibration Ring (#075B55) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
          <ringGeometry args={[0.915, 0.935, 64]} />
          <meshBasicMaterial
            color="#075b55"
            transparent
            opacity={0.72}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </>
  );
}

export function StudioViewportScene(props: StudioViewportSceneProps) {
  const [instance, setInstance] = useState<CharacterInstance | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const canvasDomRef = useRef<HTMLCanvasElement | null>(null);

  const onReadyRef = useRef(props.onReady);
  const onLoadErrorRef = useRef(props.onLoadError);
  useEffect(() => {
    onReadyRef.current = props.onReady;
    onLoadErrorRef.current = props.onLoadError;
  }, [props.onReady, props.onLoadError]);

  useEffect(() => {
    let active = true;
    let created: CharacterInstance | null = null;

    loadCharacterGltf()
      .then((gltf) => {
        if (!active) return;
        created = createCharacterInstance(gltf);
        setInstance(created);
        onReadyRef.current?.();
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
      onLoadErrorRef.current?.();
    };
    dom.addEventListener("webglcontextlost", onLost, false);
    return () => {
      dom.removeEventListener("webglcontextlost", onLost, false);
    };
  }, [instance]);

  if (contextLost) {
    return null;
  }

  const frameloop = !props.isVisible
    ? "never"
    : props.reducedMotion
      ? "demand"
      : "always";

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.5]}
      frameloop={frameloop}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      camera={{ fov: 30, position: [0, 0.16, 4.68], near: 0.1, far: 30 }}
      onCreated={({ gl }) => {
        canvasDomRef.current = gl.domElement;
      }}
      style={{ width: "100%", height: "100%" }}
    >
      {instance ? <StudioTurntableActor {...props} instance={instance} /> : null}
    </Canvas>
  );
}
