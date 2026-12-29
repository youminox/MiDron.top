#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiDron.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `midron-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs unique specs in data/used-image-prompts.json.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all-required
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/midron-images";
const TOKEN = process.env.MIDRON_IMG_TOKEN || "midron-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm low-angle outdoor editorial framing highlighting foldable rotor arms and 3-axis camera gimbal",
  "50mm eye-level three-quarter perspective overlooking a dramatic Mediterranean coastal cliff",
  "85mm shallow depth-of-field close-up emphasizing multi-coated optical ND filter glass and camera lens",
  "45-degree elevated field desk perspective displaying drone, screen controller, and spare batteries",
  "wide horizontal golden-hour mountain ridge framing with compact quadcopter hovering steadily",
  "clean side-profile studio-natural shot emphasizing aerodynamic matte-gray drone chassis and rotors",
  "tight editorial still life on weathered wood bench showing waterproof IP67 hard case and foam cutouts",
  "overhead 60-degree flat-lay on clean slate table with high-speed microSD cards, batteries, and USB-C GaN hub",
  "dynamic three-quarter front angle capturing omnidirectional vision sensors and dual-camera gimbal",
  "crisp morning lifestyle framing of a pilot preparing takeoff from an orange-blue foldable landing pad",
];

const LIGHTINGS = [
  "crisp early morning Mediterranean sunlight casting clean soft shadows",
  "warm late-afternoon golden-hour sunbeams glazing matte polymer and brushed aluminum textures",
  "bright overcast alpine daylight providing neutral accurate reflections without harsh glare",
  "soft natural skylight inside a bright modern minimalist studio workshop",
  "clean high-key coastal morning light highlighting optical filter coatings and carbon weave",
  "warm amber sunset horizon glow accentuating drone LED navigation lights without darkness",
  "diffused midday shade on a stone mountain overlook with crisp highlights on metallic lenses",
];

const SETTINGS = [
  "scenic sunlit coastal cliff trail in Mallorca with deep blue sea softly blurred behind",
  "high-altitude rocky overlook in the Pyrenees mountains with warm grass and pine trees",
  "minimalist oak creator desk in a sunlit loft studio next to a laptop and lens case",
  "quiet sandy beach boardwalk at sunrise with calm ocean waves in bokeh",
  "modern outdoor concrete terrace overlooking terraced hills at golden hour",
  "clean dark slate workbench inside a tidy aerial photography gear workshop",
  "open alpine meadow trail with a foldable drone landing pad resting on short grass",
  "rugged red sandstone canyon viewpoint under clear warm morning sky",
  "contemporary sunlit Scandinavian studio table with soft linen backdrop",
  "scenic lakeside wooden pier at dawn with mist rising softly in the distance",
];

const PALETTES = [
  "matte light-gray aerospace polymer, carbon-black blades, crimson accent, deep cobalt ocean",
  "anodized charcoal aluminum, warm ochre golden-hour stone, matte obsidian glass, pale cream sky",
  "titanium silver chassis, neutral dark slate, subtle emerald LED glow, sunlit pine greens",
  "stealth matte black hard case, precision charcoal foam, crisp silver latches, natural oak wood",
  "graphite drone arms, iridescent multi-coated ND filter reflections, warm sandstone backdrop",
  "cool gunmetal gray, high-visibility orange landing pad accent, soft coastal cream light",
  "deep matte obsidian, subtle amber copper optical ring, crisp bright studio daylight",
  "slate-gray waterproof nylon backpack, brushed steel clips, warm afternoon mountain sunlight",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function generateOne(item, idx, usedList) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const sz = fs.statSync(outPath).size;
    if (sz > 0 && sz < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(sz / 1024).toFixed(1)} KB)`);
      return;
    }
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(
      `HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`
    );
  }

  if (item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(`REFUSED: ${item.slug} is not transactional with requiresImage=true.`);
  }

  const angle = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(idx * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(idx * 7 + 2) % SETTINGS.length];
  const palette = PALETTES[(idx * 5 + 3) % PALETTES.length];

  const prompt = `${item.uniqueVisualBrief}. Camera angle: ${angle}. Setting: ${setting}. Lighting: ${lighting}. Color palette: ${palette}. Photorealistic DSLR editorial photography, zero text, zero logos, zero watermarks.`;

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-midron-token": TOKEN,
    },
    body: JSON.stringify({
      slug: item.slug,
      prompt,
      size: "landscape",
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`API error for ${item.slug}: ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const meta = await compressUnderLimit(rawBuf, outPath);
  if (meta.bytes >= MAX_BYTES) {
    throw new Error(`Compressed image ${item.slug}.webp still >= 100 KB (${meta.bytes} B)`);
  }

  const record = {
    slug: item.slug,
    subject: item.uniqueVisualBrief,
    cameraAngle: angle,
    setting,
    lighting,
    palette,
    model: "gpt-image-2.5-flare",
    quality: "low",
    width: meta.width,
    height: meta.height,
    bytes: meta.bytes,
    createdAt: new Date().toISOString(),
  };

  const existingIdx = usedList.findIndex((x) => x.slug === item.slug);
  if (existingIdx >= 0) usedList[existingIdx] = record;
  else usedList.push(record);
  saveUsedPrompts(usedList);

  console.log(
    `[OK] ${item.slug}.webp saved (${(meta.bytes / 1024).toFixed(1)} KB, ${meta.width}x${meta.height}, q=${meta.quality})`
  );
}

async function main() {
  const args = process.argv.slice(2);
  const allRequired = args.includes("--all-required");
  const slugIdx = args.indexOf("--slug");
  const targetSlug = slugIdx >= 0 ? args[slugIdx + 1] : null;

  if (!allRequired && !targetSlug) {
    console.error("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
    process.exit(1);
  }

  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const requiredItems = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);
  if (requiredItems.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${requiredItems.length} requiresImage items (> ${MAX_TOTAL_IMAGES})`);
  }

  const usedList = loadUsedPrompts();

  if (targetSlug) {
    const idx = requiredItems.findIndex((p) => p.slug === targetSlug);
    if (idx < 0) {
      throw new Error(`Slug "${targetSlug}" not found among requiresImage=true transactional items.`);
    }
    await generateOne(requiredItems[idx], idx, usedList);
    return;
  }

  for (let i = 0; i < requiredItems.length; i++) {
    await generateOne(requiredItems[i], i, usedList);
  }

  console.log(`DONE: ${countExistingImages()}/${MAX_TOTAL_IMAGES} WebP images ready (< 100 KB).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
