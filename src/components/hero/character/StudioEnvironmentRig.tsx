"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

interface StudioEnvironmentRigProps {
  /** Enable shadows for the primary directional key light */
  castShadows?: boolean;
  /** Subtle pointer-driven rim/key parallax offsets (-1..1) */
  pointerX?: number;
  pointerY?: number;
  /** Tight shadow frustum extent in world units */
  shadowExtent?: number;
}

/**
 * Dark architectural studio 3-point lighting rig calibrated to the GBEST palette:
 * - Warm off-white key (#F3F0E8) for realistic skin & matte-black leather separation
 * - Deep Teal (#075B55) overhead/side atmospheric fill
 * - Signature Yellow (#F5BD18) restrained back-rim highlight
 * - Procedural PMREM RoomEnvironment for natural PBR specular response (no external HDRI)
 */
export function StudioEnvironmentRig({
  castShadows = true,
  pointerX = 0,
  pointerY = 0,
  shadowExtent = 3.2,
}: StudioEnvironmentRigProps) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);

    const prevEnv = scene.environment;
    scene.environment = envTarget.texture;

    return () => {
      scene.environment = prevEnv;
      envTarget.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return (
    <>
      {/* Balanced dark-studio hemisphere fill so matte-black jacket preserves fold detail */}
      <hemisphereLight args={["#dfe7e4", "#151a18", 0.72]} />

      {/* Warm studio front-right key light */}
      <directionalLight
        position={[2.8 + pointerX * 0.6, 5.2 - pointerY * 0.4, 4.5]}
        intensity={2.15}
        color="#f5f1e6"
        castShadow={castShadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
      />

      {/* Deep Teal overhead/left studio architectural fill */}
      <directionalLight
        position={[-4.2, 3.4, 2.2]}
        intensity={1.15}
        color="#149a90"
      />

      {/* Signature GBEST Yellow back-rim edge light */}
      <directionalLight
        position={[2.4, 2.8, -3.6]}
        intensity={1.45}
        color="#f5bd18"
      />
    </>
  );
}
