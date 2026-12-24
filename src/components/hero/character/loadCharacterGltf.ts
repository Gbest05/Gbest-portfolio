"use client";

import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import {
  CHARACTER_ANIMATION_CLIPS,
  CHARACTER_ASSET_PATHS,
  type CharacterAnimationName,
} from "@/lib/character-spec";

export interface ResolvedCharacterClips {
  readonly idle: THREE.AnimationClip | null;
  readonly walk: THREE.AnimationClip | null;
  readonly jumpStart: THREE.AnimationClip | null;
  readonly jumpAirborne: THREE.AnimationClip | null;
  readonly jumpLand: THREE.AnimationClip | null;
  readonly allByName: ReadonlyMap<string, THREE.AnimationClip>;
  readonly missing: readonly CharacterAnimationName[];
}

export interface CharacterInstance {
  readonly root: THREE.Object3D;
  readonly mixer: THREE.AnimationMixer;
  readonly clips: ResolvedCharacterClips;
  readonly actions: Partial<Record<CharacterAnimationName, THREE.AnimationAction>>;
  readonly clonedMaterials: THREE.Material[];
}

let cachedGltfPromise: Promise<GLTF> | null = null;
let cachedGltf: GLTF | null = null;

import { detectWebGLSupport } from "@/lib/webgl";

export { detectWebGLSupport };

/**
 * Loads and caches the primary GLB character with GLTF + Meshopt decoding support.
 */
export function loadCharacterGltf(): Promise<GLTF> {
  if (cachedGltf) {
    return Promise.resolve(cachedGltf);
  }
  if (cachedGltfPromise) {
    return cachedGltfPromise;
  }

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  cachedGltfPromise = new Promise<GLTF>((resolve, reject) => {
    loader.load(
      CHARACTER_ASSET_PATHS.primaryModelPublicUrl,
      (gltf) => {
        cachedGltf = gltf;
        resolve(gltf);
      },
      undefined,
      (error) => {
        cachedGltfPromise = null;
        reject(
          error instanceof Error
            ? error
            : new Error("Failed to load character GLB asset.")
        );
      }
    );
  });

  return cachedGltfPromise;
}

/**
 * Inspects actual animation clips from the loaded GLB without inventing clip names.
 */
export function resolveCharacterClips(
  animations: readonly THREE.AnimationClip[]
): ResolvedCharacterClips {
  const allByName = new Map<string, THREE.AnimationClip>();
  for (const clip of animations) {
    allByName.set(clip.name, clip);
  }

  const idle = allByName.get(CHARACTER_ANIMATION_CLIPS.idle) ?? null;
  const walk = allByName.get(CHARACTER_ANIMATION_CLIPS.walk) ?? null;
  const jumpStart = allByName.get(CHARACTER_ANIMATION_CLIPS.jumpStart) ?? null;
  const jumpAirborne =
    allByName.get(CHARACTER_ANIMATION_CLIPS.jumpAirborne) ?? null;
  const jumpLand = allByName.get(CHARACTER_ANIMATION_CLIPS.jumpLand) ?? null;

  const missing: CharacterAnimationName[] = [];
  if (!idle) missing.push(CHARACTER_ANIMATION_CLIPS.idle);
  if (!walk) missing.push(CHARACTER_ANIMATION_CLIPS.walk);
  if (!jumpStart) missing.push(CHARACTER_ANIMATION_CLIPS.jumpStart);
  if (!jumpAirborne) missing.push(CHARACTER_ANIMATION_CLIPS.jumpAirborne);
  if (!jumpLand) missing.push(CHARACTER_ANIMATION_CLIPS.jumpLand);

  return {
    idle,
    walk,
    jumpStart,
    jumpAirborne,
    jumpLand,
    allByName,
    missing,
  };
}

/**
 * Creates an independently animated instance using SkeletonUtils.clone so GPU
 * geometries and WebP textures remain shared across viewports while skeletons
 * and AnimationMixers stay completely isolated.
 */
export function createCharacterInstance(gltf: GLTF): CharacterInstance {
  const root = SkeletonUtils.clone(gltf.scene);
  const clonedMaterials: THREE.Material[] = [];

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;

    mesh.castShadow = true;
    mesh.receiveShadow = true;
    // Prevent skinned mesh bounding-box culling during jump arcs or off-center poses
    mesh.frustumCulled = false;

    const applyStudioMaterialTuning = (mat: THREE.Material): THREE.Material => {
      const cloned = mat.clone();
      clonedMaterials.push(cloned);

      if (cloned instanceof THREE.MeshStandardMaterial) {
        cloned.envMapIntensity = 0.88;

        // Hair alpha-card mesh (m006_opacity): crisp alpha cutout prevents sorting artifacts
        if (cloned.name.toLowerCase().includes("opacity")) {
          cloned.transparent = false;
          cloned.alphaTest = 0.38;
          cloned.depthWrite = true;
          cloned.side = THREE.DoubleSide;
          cloned.roughness = Math.max(cloned.roughness, 0.85);
        } else if (cloned.name.toLowerCase().includes("head")) {
          cloned.roughness = Math.min(Math.max(cloned.roughness, 0.52), 0.78);
        } else {
          cloned.roughness = Math.min(Math.max(cloned.roughness, 0.48), 0.82);
        }

        cloned.needsUpdate = true;
      }

      return cloned;
    };

    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map(applyStudioMaterialTuning);
    } else if (mesh.material) {
      mesh.material = applyStudioMaterialTuning(mesh.material);
    }
  });

  const mixer = new THREE.AnimationMixer(root);
  const clips = resolveCharacterClips(gltf.animations);
  const actions: Partial<Record<CharacterAnimationName, THREE.AnimationAction>> =
    {};

  const registerAction = (
    name: CharacterAnimationName,
    clip: THREE.AnimationClip | null,
    loopMode: THREE.AnimationActionLoopStyles
  ) => {
    if (!clip) return;
    const action = mixer.clipAction(clip, root);
    action.setLoop(loopMode, loopMode === THREE.LoopOnce ? 1 : Infinity);
    action.clampWhenFinished = loopMode === THREE.LoopOnce;
    actions[name] = action;
  };

  registerAction(CHARACTER_ANIMATION_CLIPS.idle, clips.idle, THREE.LoopRepeat);
  registerAction(CHARACTER_ANIMATION_CLIPS.walk, clips.walk, THREE.LoopRepeat);
  registerAction(
    CHARACTER_ANIMATION_CLIPS.jumpStart,
    clips.jumpStart,
    THREE.LoopOnce
  );
  registerAction(
    CHARACTER_ANIMATION_CLIPS.jumpAirborne,
    clips.jumpAirborne,
    THREE.LoopRepeat
  );
  registerAction(
    CHARACTER_ANIMATION_CLIPS.jumpLand,
    clips.jumpLand,
    THREE.LoopOnce
  );

  return {
    root,
    mixer,
    clips,
    actions,
    clonedMaterials,
  };
}

/**
 * Cleanly stops animations and disposes per-instance cloned materials on unmount.
 */
export function disposeCharacterInstance(instance: CharacterInstance): void {
  instance.mixer.stopAllAction();
  instance.mixer.uncacheRoot(instance.root);
  for (const mat of instance.clonedMaterials) {
    mat.dispose();
  }
}

/**
 * Smoothly crossfades to the target animation clip without snapping.
 */
export function transitionCharacterAction(
  instance: CharacterInstance,
  currentRef: { current: CharacterAnimationName | null },
  nextName: CharacterAnimationName,
  fadeDuration = 0.16,
  options?: { reset?: boolean; timeScale?: number }
): THREE.AnimationAction | null {
  const nextAction = instance.actions[nextName];
  if (!nextAction) return null;

  const prevName = currentRef.current;
  const prevAction = prevName ? instance.actions[prevName] : null;

  if (prevName === nextName && !options?.reset) {
    if (options?.timeScale !== undefined) {
      nextAction.setEffectiveTimeScale(options.timeScale);
    }
    return nextAction;
  }

  nextAction.enabled = true;
  nextAction.setEffectiveTimeScale(options?.timeScale ?? 1);
  nextAction.setEffectiveWeight(1);
  if (options?.reset ?? true) {
    nextAction.reset();
  }
  nextAction.play();

  if (prevAction && prevAction !== nextAction) {
    nextAction.crossFadeFrom(prevAction, fadeDuration, false);
  } else if (fadeDuration > 0 && !prevAction) {
    nextAction.fadeIn(fadeDuration);
  }

  currentRef.current = nextName;
  return nextAction;
}
