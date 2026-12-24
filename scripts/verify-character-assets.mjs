import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CHAR_DIR = path.join(ROOT, "public", "models", "character");
const PRIMARY_GLB = path.join(CHAR_DIR, "gbest-character.glb");
const ANIMATIONS_DIR = path.join(CHAR_DIR, "animations");
const TEXTURES_DIR = path.join(CHAR_DIR, "textures");
const OUTFITS_DIR = path.join(CHAR_DIR, "outfits");

const REQUIRED_ANIMATION_PATTERNS = [
  { key: "Idle", regex: /^idle$|idle|stand|breath/i },
  { key: "Walking", regex: /^walk$|walk|stroll|stride/i },
  { key: "Jump Takeoff", regex: /jump\s*start|jump\s*takeoff|^jump$/i },
  { key: "Jump Airborne", regex: /jump\s*airborne|airborne|fall\s*loop/i },
  { key: "Jump Landing", regex: /jump\s*land|landing|^land$/i },
];

const BUDGET = {
  maxBytes: 12 * 1024 * 1024,
  recommendedBytes: 8 * 1024 * 1024,
  maxTriangles: 65_000,
};

function parseGlbJsonChunk(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 20) {
    throw new Error("File is too small to be a valid GLB.");
  }

  const magic = buf.toString("ascii", 0, 4);
  const version = buf.readUInt32LE(4);
  const declaredLength = buf.readUInt32LE(8);

  if (magic !== "glTF" || version !== 2) {
    throw new Error(`Invalid GLB header (magic="${magic}", version=${version}).`);
  }

  const chunkLength = buf.readUInt32LE(12);
  const chunkType = buf.toString("ascii", 16, 20);
  if (chunkType !== "JSON") {
    throw new Error(`Expected JSON chunk first, found "${chunkType}".`);
  }

  const jsonString = buf.toString("utf8", 20, 20 + chunkLength);
  return {
    sizeBytes: buf.length,
    declaredLength,
    gltf: JSON.parse(jsonString),
  };
}

function countTriangles(gltf) {
  let total = 0;
  for (const mesh of gltf.meshes ?? []) {
    for (const prim of mesh.primitives ?? []) {
      if (prim.indices !== undefined && gltf.accessors?.[prim.indices]) {
        total += gltf.accessors[prim.indices].count / 3;
      } else if (prim.attributes?.POSITION !== undefined && gltf.accessors?.[prim.attributes.POSITION]) {
        total += gltf.accessors[prim.attributes.POSITION].count / 3;
      }
    }
  }
  return Math.round(total);
}

function getUniqueJointNames(gltf) {
  const names = new Set();
  for (const skin of gltf.skins ?? []) {
    for (const jointIdx of skin.joints ?? []) {
      const name = gltf.nodes?.[jointIdx]?.name;
      if (name) names.add(name);
    }
  }
  return names;
}

function getClipDuration(gltf, anim) {
  let maxT = 0;
  for (const sampler of anim.samplers ?? []) {
    const acc = gltf.accessors?.[sampler.input];
    if (acc?.max?.[0] && acc.max[0] > maxT) {
      maxT = acc.max[0];
    }
  }
  return maxT;
}

function listFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name);
}

function formatMb(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function main() {
  console.log("=== GBEST STUDIO — Phase 2B Character Asset Verifier ===\n");

  const animationFiles = listFiles(ANIMATIONS_DIR).filter((f) => /\.(glb|gltf)$/i.test(f));
  const outfitFiles = listFiles(OUTFITS_DIR).filter((f) => /\.(glb|gltf)$/i.test(f));
  const textureFiles = listFiles(TEXTURES_DIR).filter((f) =>
    /\.(webp|png|jpg|jpeg|ktx2)$/i.test(f)
  );
  const licenseFiles = listFiles(CHAR_DIR).filter((f) => /license|credit|attribution/i.test(f));

  if (!fs.existsSync(PRIMARY_GLB)) {
    console.log("STATUS: MISSING PRIMARY RIGGED MODEL");
    console.log(`Expected: ${path.relative(ROOT, PRIMARY_GLB)}`);
    process.exitCode = 1;
    return;
  }

  let parsed;
  try {
    parsed = parseGlbJsonChunk(PRIMARY_GLB);
  } catch (err) {
    console.error(`ERROR: Primary GLB failed binary validation: ${err.message}`);
    process.exitCode = 1;
    return;
  }

  const { sizeBytes, gltf } = parsed;
  const skins = gltf.skins ?? [];
  const meshes = gltf.meshes ?? [];
  const images = gltf.images ?? [];
  const materials = gltf.materials ?? [];
  const animations = gltf.animations ?? [];
  const extensionsUsed = gltf.extensionsUsed ?? [];
  const triangles = countTriangles(gltf);
  const charJoints = getUniqueJointNames(gltf);

  const allClips = animations.map((a, i) => ({
    source: "gbest-character.glb",
    name: a.name || `clip_${i}`,
    durationSec: getClipDuration(gltf, a),
  }));

  const hardErrors = [];

  for (const animFile of animationFiles) {
    const animPath = path.join(ANIMATIONS_DIR, animFile);
    try {
      const animParsed = parseGlbJsonChunk(animPath);
      const animGltf = animParsed.gltf;
      for (const anim of animGltf.animations ?? []) {
        allClips.push({
          source: animFile,
          name: anim.name || "unnamed",
          durationSec: getClipDuration(animGltf, anim),
        });
      }
    } catch (err) {
      hardErrors.push(`Failed to parse animation file "${animFile}": ${err.message}`);
    }
  }

  console.log(`Primary Model    : ${path.relative(ROOT, PRIMARY_GLB)} (${formatMb(sizeBytes)})`);
  console.log(`Triangles        : ${triangles.toLocaleString()} (budget <= ${BUDGET.maxTriangles.toLocaleString()})`);
  console.log(`Skeleton         : ${skins.length} skin(s), ${charJoints.size} unique joint(s)`);
  console.log(`Meshes/Materials : ${meshes.length} mesh(es), ${materials.length} material(s)`);
  console.log(
    `Embedded Textures: ${images.length} (${[...new Set(images.map((i) => i.mimeType || "unknown"))].join(", ") || "none"})`
  );
  console.log(`Extensions Used  : ${extensionsUsed.join(", ") || "none"}`);
  console.log(`License / Credits: ${licenseFiles.join(", ") || "MISSING"}`);
  console.log(`Optional Outfits : ${outfitFiles.length} | External Textures: ${textureFiles.length}`);

  console.log(`\nEmbedded / Loaded Clips (${allClips.length}):`);
  for (const clip of allClips) {
    console.log(`  - "${clip.name}" (${clip.durationSec.toFixed(3)}s) [${clip.source}]`);
  }

  console.log("\nRequired Animation Coverage:");
  for (const req of REQUIRED_ANIMATION_PATTERNS) {
    const matches = allClips.filter((c) => req.regex.test(c.name)).map((c) => `"${c.name}"`);
    if (matches.length > 0) {
      console.log(`  [OK]      ${req.key}: ${matches.join(", ")}`);
    } else {
      console.log(`  [MISSING] ${req.key}: none found`);
      hardErrors.push(`Missing required animation clip matching "${req.key}".`);
    }
  }

  if (skins.length === 0 || charJoints.size < 15) {
    hardErrors.push("Model does not contain a full humanoid skeleton (skins/joints missing).");
  }
  if (sizeBytes > BUDGET.maxBytes) {
    hardErrors.push(`Primary GLB exceeds 12 MB ceiling (${formatMb(sizeBytes)}).`);
  }
  if (triangles > BUDGET.maxTriangles) {
    hardErrors.push(
      `Primary GLB exceeds ${BUDGET.maxTriangles.toLocaleString()} triangle budget (${triangles.toLocaleString()}).`
    );
  }
  if (licenseFiles.length === 0) {
    hardErrors.push("No license/attribution file found in public/models/character/.");
  }

  if (hardErrors.length > 0) {
    console.log("\nVERIFICATION FAILED:");
    for (const err of hardErrors) {
      console.log(`  - ${err}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(
    "\nVERIFICATION PASSED: Animated humanoid GLB, license docs, and all 5 required animation clips verified."
  );
}

main();
