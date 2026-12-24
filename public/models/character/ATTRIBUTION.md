# GBEST STUDIO — Free 3D Character Asset & Licensing Record

## Selected Hero Character

- **Asset ID:** `Male_Adult_04` (Microsoft Rocketbox Avatar Library)
- **Local Animated GLB:** `public/models/character/gbest-character.glb` (`1.15 MB`, single self-contained `.glb`)
- **Appearance:** Adult African/Black male with natural human proportions (`1.80 m`), sculpted afro hair and light beard, layered matte-black zip jacket over a grey hoodie, dark casual trousers, and modern sneakers.
- **Technical Specs:**
  - Format: Binary glTF 2.0 (`.glb`)
  - Triangles: `8,684`
  - Skeleton: Marrow Humanoid Rig (`22` unique joints, feet grounded at `y = 0.000`, in-place root)
  - Textures: `7` embedded WebP PBR maps (`m006_head`, `m006_body`, `m006_opacity`)
  - Extensions: `KHR_mesh_quantization`, `EXT_texture_webp` (with `MeshoptDecoder` configured on the loader)

## Embedded Animation Clips (All 5 Verified)

1. `"Idle"` (`2.500s`, loop) — standing breathing pose
2. `"Walk"` (`1.333s`, loop, in-place) — surface walk cycle for repositioning
3. `"Jump start"` (`0.600s`, one-shot) — anticipation crouch (`0.00–0.27s`) + liftoff (`~0.33s`)
4. `"Jump airborne"` (`2.500s`, loop) — mid-air flight pose
5. `"Jump land"` (`0.667s`, one-shot) — touchdown (`~0.07s`), crouch absorption (`0.20s`), stand recovery (`0.56s`)

## Source & Licensing

- **Base Character Model & Textures:** [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox/tree/master/Assets/Avatars/Adults/Male_Adult_04)
  - License: **MIT License**, Copyright (c) 2020 Microsoft (`LICENSE-ROCKETBOX.md`)
- **Web GLB Optimization:** [`ch-bas/rocketbox-threejs`](https://github.com/ch-bas/rocketbox-threejs) (`v0.2.0`) — **MIT License**
- **Rigging & Animations:** [Marrow by bxzex](https://marrowrig.com)
  - License: Free for personal and commercial projects (`LICENSE-MARROW.txt`)

### Website Credits / Attribution Line

```text
3D Character: Microsoft Rocketbox Avatar Library (MIT License). Rigged and animated with Marrow by bxzex (marrowrig.com).
```
