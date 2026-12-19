/**
 * Build section imagery (hero, about, CTA, services) from the official
 * company profile: cover artwork + real project photos extracted by
 * scripts/extract-pdf-images.mjs. No stock photography.
 *
 * Usage: node scripts/build-site-images.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const pub = (...p) => path.join(root, "public", ...p);
const proj = (slug, file) => pub("images", "projects", slug, file);

/** Crop using fractions of the source size: [left, top, right, bottom] */
async function cropFraction(src, out, [l, t, r, b], width = 1400) {
  const meta = await sharp(src).metadata();
  const left = Math.round(meta.width * l);
  const top = Math.round(meta.height * t);
  const w = Math.round(meta.width * (r - l));
  const h = Math.round(meta.height * (b - t));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await sharp(src)
    .extract({ left, top, width: w, height: h })
    .resize({ width: Math.max(width, w), withoutEnlargement: false, kernel: "lanczos3" })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(out);
  console.log("built", path.relative(root, out));
}

async function grid(srcs, out, cols, cellW, cellH, gap = 6) {
  const rows = Math.ceil(srcs.length / cols);
  const width = cols * cellW + (cols - 1) * gap;
  const height = rows * cellH + (rows - 1) * gap;
  const composites = await Promise.all(
    srcs.map(async (src, i) => ({
      input: await sharp(src).resize(cellW, cellH, { fit: "cover" }).toBuffer(),
      left: (i % cols) * (cellW + gap),
      top: Math.floor(i / cols) * (cellH + gap),
    }))
  );
  await sharp({ create: { width, height, channels: 3, background: "#2d2f33" } })
    .composite(composites)
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(out);
  console.log("built", path.relative(root, out));
}

async function hero() {
  // Official profile cover (rendered page 1): keep the teal building slats,
  // remove the small logo / "COMPANY | PROFILE" text on the right.
  const src = pub("images", "pages", "page-01.jpg");
  const meta = await sharp(src).metadata();
  const { data } = await sharp(src)
    .extract({ left: Math.round(meta.width * 0.75), top: 10, width: 1, height: 1 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const [r, g, b] = data;
  const patchLeft = Math.round(meta.width * 0.5);
  const patch = await sharp({
    create: {
      width: meta.width - patchLeft,
      height: meta.height,
      channels: 3,
      background: { r, g, b },
    },
  })
    .png()
    .toBuffer();
  // sharp applies resize before composite, so composite in a separate pass
  const patched = await sharp(src)
    .composite([{ input: patch, left: patchLeft, top: 0 }])
    .png()
    .toBuffer();
  await sharp(patched)
    .resize({ width: 2400, kernel: "lanczos3" })
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(pub("images", "hero", "hero-main.jpg"));
  console.log("built hero (bg rgb", r, g, b, ")");
}

async function main() {
  await hero();

  // Al Hammadi Hospital atrium (left panel of collage)
  await cropFraction(proj("al-hammadi-hospital", "01.jpg"), pub("images", "hero", "about-preview.jpg"), [0, 0.02, 0.42, 1], 900);
  // Tabuk Mall granite flooring (top-right panel)
  await cropFraction(proj("tabuk-mall", "01.jpg"), pub("images", "about", "overview.jpg"), [0.425, 0, 1, 0.59], 1200);
  // Bank Al Bilad marble lobby (left panel) for CTA
  await cropFraction(proj("bank-al-bilad", "01.jpg"), pub("images", "cta", "cta-bg.jpg"), [0, 0, 0.5, 1], 1200);

  // Services
  const kafd = ["01", "02", "03", "04", "05", "06"].map((n) => proj("king-abdullah-financial-city", `${n}.jpg`));
  await grid(kafd, pub("images", "services", "construction.jpg"), 3, 420, 300);
  await cropFraction(proj("riyadh-banks", "01.jpg"), pub("images", "services", "architectural.jpg"), [0.425, 0.405, 1, 1], 1200);
  await cropFraction(proj("riyadh-banks", "01.jpg"), pub("images", "services", "interior.jpg"), [0, 0, 0.41, 1], 900);
  await cropFraction(proj("al-jawf-college-education", "02.jpg"), pub("images", "services", "project-management.jpg"), [0, 0, 1, 1], 1600);
  await cropFraction(proj("higher-community-medical", "02.jpg"), pub("images", "services", "electrical.jpg"), [0, 0, 1, 1], 1000);
  await cropFraction(proj("financial-center-tower-506", "01.jpg"), pub("images", "services", "firefighting.jpg"), [0, 0, 1, 1], 1400);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
