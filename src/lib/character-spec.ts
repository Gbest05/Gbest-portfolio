/**
 * Exact animation clip names verified inside `public/models/character/gbest-character.glb`.
 * Never invent clip names — keep in strict sync with the binary GLB inspection.
 */
export const CHARACTER_ANIMATION_CLIPS = {
  idle: "Idle",
  walk: "Walk",
  jumpStart: "Jump start",
  jumpAirborne: "Jump airborne",
  jumpLand: "Jump land",
} as const;

export type CharacterAnimationName =
  (typeof CHARACTER_ANIMATION_CLIPS)[keyof typeof CHARACTER_ANIMATION_CLIPS];

export interface CharacterSourceMetadata {
  readonly assetId: string;
  readonly displayName: string;
  readonly upstreamSource: string;
  readonly riggingAndAnimations: string;
  readonly format: "GLB (glTF 2.0)";
  readonly skeletonConvention: string;
  readonly license: string;
  readonly commercialUseAllowed: boolean;
  readonly websiteAttribution: string;
  readonly gltfExtensions: readonly string[];
}

export interface CharacterAnimationTiming {
  readonly clip: CharacterAnimationName;
  readonly durationSec: number;
  readonly loop: boolean;
  readonly notes: string;
}

export const CHARACTER_ASSET_PATHS = {
  rootDir: "public/models/character",
  primaryModel: "public/models/character/gbest-character.glb",
  primaryModelPublicUrl: "/models/character/gbest-character.glb",
  animationsDir: "public/models/character/animations",
  texturesDir: "public/models/character/textures",
  outfitsDir: "public/models/character/outfits",
  licenseRocketboxFile: "public/models/character/LICENSE-ROCKETBOX.md",
  licenseMarrowFile: "public/models/character/LICENSE-MARROW.txt",
  creditsFile: "public/models/character/CREDITS.md",
  attributionFile: "public/models/character/ATTRIBUTION.md",
} as const;

export const SELECTED_CHARACTER_METADATA: CharacterSourceMetadata = {
  assetId: "Male_Adult_04",
  displayName: "Microsoft Rocketbox Male_Adult_04 (Animated WebP GLB)",
  upstreamSource:
    "https://github.com/microsoft/Microsoft-Rocketbox/tree/master/Assets/Avatars/Adults/Male_Adult_04",
  riggingAndAnimations: "Marrow by bxzex (https://marrowrig.com)",
  format: "GLB (glTF 2.0)",
  skeletonConvention: "Marrow Humanoid Rig (22 joints, in-place root)",
  license:
    "MIT License (Microsoft Rocketbox, Copyright (c) 2020 Microsoft) + Marrow Free Commercial License (bxzex)",
  commercialUseAllowed: true,
  websiteAttribution:
    "3D Character: Microsoft Rocketbox Avatar Library (MIT License). Rigged and animated with Marrow by bxzex (marrowrig.com).",
  gltfExtensions: [
    "KHR_mesh_quantization",
    "EXT_texture_webp",
    "EXT_meshopt_compression",
  ],
} as const;

export const REQUIRED_ANIMATION_CLIPS: readonly CharacterAnimationName[] = [
  CHARACTER_ANIMATION_CLIPS.idle,
  CHARACTER_ANIMATION_CLIPS.walk,
  CHARACTER_ANIMATION_CLIPS.jumpStart,
  CHARACTER_ANIMATION_CLIPS.jumpAirborne,
  CHARACTER_ANIMATION_CLIPS.jumpLand,
] as const;

/**
 * Keyframe-verified durations and motion phases inspected directly from
 * `public/models/character/gbest-character.glb`.
 */
export const CHARACTER_ANIMATION_TIMINGS: Record<
  keyof typeof CHARACTER_ANIMATION_CLIPS,
  CharacterAnimationTiming
> = {
  idle: {
    clip: CHARACTER_ANIMATION_CLIPS.idle,
    durationSec: 2.5,
    loop: true,
    notes: "Standing breathing loop (Hips Y 0.802–0.811m).",
  },
  walk: {
    clip: CHARACTER_ANIMATION_CLIPS.walk,
    durationSec: 1.333,
    loop: true,
    notes: "In-place walking cycle for smooth surface repositioning.",
  },
  jumpStart: {
    clip: CHARACTER_ANIMATION_CLIPS.jumpStart,
    durationSec: 0.6,
    loop: false,
    notes:
      "Crouch anticipation 0.00–0.27s (Hips Y dips to 0.595m), liftoff at ~0.33s.",
  },
  jumpAirborne: {
    clip: CHARACTER_ANIMATION_CLIPS.jumpAirborne,
    durationSec: 2.5,
    loop: true,
    notes: "Mid-air suspension loop played across apex and descent.",
  },
  jumpLand: {
    clip: CHARACTER_ANIMATION_CLIPS.jumpLand,
    durationSec: 0.667,
    loop: false,
    notes:
      "Touchdown ~0.07s, crouch absorption trough at 0.20s (Hips Y 0.532m), recovery to stand by 0.56s.",
  },
} as const;

export const CHARACTER_OPTIMIZATION_BUDGET = {
  maxPrimaryGlbBytes: 12 * 1024 * 1024,
  recommendedGlbBytes: 8 * 1024 * 1024,
  maxTriangleCount: 65_000,
  recommendedTriangleCount: 45_000,
  maxTextureDimensionPx: 2048,
} as const;
