/**
 * Builds one consistent banner per project from curated free-licence stock photos (Pexels).
 *
 *   npm run build-banners
 *
 * - Downloads each source photo (cached in .cache/project-banners).
 * - Crops to a single 16:10 aspect ratio around a per-photo focal point.
 * - Writes 2400x1500 optimised JPEGs to public/images/projects/banners/<slug>.jpg
 * - Writes CREDITS.md next to the images.
 *
 * Pexels licence: free for commercial use, attribution not required (credited anyway).
 */
import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CACHE = path.join(ROOT, ".cache", "project-banners");
const OUT = path.join(ROOT, "public", "images", "projects", "banners");

export const WIDTH = 2400;
export const HEIGHT = 1500; // 16:10 for every banner

/**
 * fx / fy = focal point as a fraction of the source (0..1). The 16:10 window is centred on it
 * and clamped to the image bounds.
 */
export const BANNERS = [
  { slug: "king-abdullah-financial-city", id: 20591230, fx: 0.5, fy: 0.5, by: "yajna S R", what: "Workers pouring concrete over rebar on a high-rise" },
  { slug: "adwaa-al-hidaya-schools", id: 28444536, fx: 0.5, fy: 0.5, by: "Kevin Watzal", what: "School-style corridor with fire extinguisher" },
  { slug: "gulf-training-company", id: 6473966, fx: 0.55, fy: 0.45, by: "Tima Miroshnichenko", what: "Plasterer smoothing an interior wall" },
  { slug: "villa-hittin-riyadh", id: 6527068, fx: 0.5, fy: 0.5, by: "Max Vakhtbovych", what: "Finished modern villa living space" },
  { slug: "al-jawf-college-education", id: 29181494, fx: 0.5, fy: 0.5, by: "Sergei Starostin", what: "Worker laying floor tiles during interior works" },
  { slug: "tabuk-mall", id: 11806489, fx: 0.5, fy: 0.5, by: "Vladimir Srajber", what: "Large-format stone floor tile installation" },
  { slug: "hafar-al-batin-mall", id: 2869215, fx: 0.5, fy: 0.62, by: "K", what: "Grand lobby with polished patterned granite floor" },
  { slug: "haqql-girls-college", id: 37469055, fx: 0.5, fy: 0.55, by: "Abdelrahman Lela", what: "College plaza with stone paving" },
  { slug: "higher-community-medical", id: 5423283, fx: 0.5, fy: 0.45, by: "Everett Bumstead", what: "Ceiling HVAC ductwork" },
  { slug: "electricity-company-club-dawadmi", id: 38228166, fx: 0.55, fy: 0.5, by: "Mesayu Elida Irawati", what: "Rooftop air-conditioning units" },
  { slug: "najran-university", id: 40085735, fx: 0.5, fy: 0.5, by: "Javier Balseiro", what: "University library hall with marble floor" },
  { slug: "al-hammadi-hospital", id: 6758532, fx: 0.5, fy: 0.5, by: "Max Vakhtbovych", what: "Marble-clad lobby and floor" },
  { slug: "al-nasr-club-coffee", id: 40756939, fx: 0.5, fy: 0.55, by: "Faheem Ahamad", what: "Cafe with marble bar" },
  { slug: "al-takhasosi-palace", id: 5825366, fx: 0.5, fy: 0.5, by: "Charlotte May", what: "Marble colonnade hall" },
  { slug: "financial-center-tower-506", id: 37352142, fx: 0.5, fy: 0.55, by: "Loc Ho", what: "Fire-protection pipe network" },
  { slug: "lareen-suite", id: 31569140, fx: 0.5, fy: 0.5, by: "CK Seng", what: "Facade restoration on scaffolding" },
  { slug: "the-park-mall-taif", id: 39390502, fx: 0.5, fy: 0.5, by: "Joshuan Barboza", what: "Fire department connection / hydrant" },
  { slug: "bank-al-bilad", id: 38583095, fx: 0.5, fy: 0.45, by: "see source page", what: "Stone-clad building facade" },
  { slug: "riyadh-banks", id: 37375950, fx: 0.5, fy: 0.5, by: "Travel with Lenses", what: "Cladding-panel office facade" },
  { slug: "tharawat-holding", id: 40325299, fx: 0.5, fy: 0.5, by: "Valentin Ivantsov", what: "Office fit-out with glass partitions" },
  { slug: "ibis-riyadh-hotel", id: 36595991, fx: 0.5, fy: 0.5, by: "Steppe Walker", what: "Fire alarm bell with red fire-system piping" },
];

async function download(id) {
  await mkdir(CACHE, { recursive: true });
  const file = path.join(CACHE, `${id}.jpg`);
  if (existsSync(file)) return readFile(file);
  const url = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2400`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed for ${id}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(file, buf);
  return buf;
}

async function render({ slug, id, fx, fy }) {
  const src = await download(id);
  const { width, height } = await sharp(src).metadata();
  const target = WIDTH / HEIGHT;
  let cw = width;
  let ch = Math.round(width / target);
  if (ch > height) {
    ch = height;
    cw = Math.round(height * target);
  }
  const left = Math.min(Math.max(Math.round(fx * width - cw / 2), 0), width - cw);
  const top = Math.min(Math.max(Math.round(fy * height - ch / 2), 0), height - ch);

  await sharp(src)
    .extract({ left, top, width: cw, height: ch })
    .resize(WIDTH, HEIGHT, { fit: "fill", kernel: "lanczos3" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(OUT, `${slug}.jpg`));
  return { slug, srcSize: `${width}x${height}`, crop: `${cw}x${ch}` };
}

async function main() {
  await mkdir(OUT, { recursive: true });
  for (const banner of BANNERS) {
    const r = await render(banner);
    console.log(`${r.slug.padEnd(36)} src ${r.srcSize.padEnd(10)} crop ${r.crop}`);
  }

  const credits = [
    "# Project banner credits",
    "",
    "Stock photography from [Pexels](https://www.pexels.com) (Pexels License: free for commercial use,",
    "no attribution required). Cropped to 16:10 (2400x1500) by `scripts/build-project-banners.mjs`.",
    "",
    "| Project slug | Photo | Photographer |",
    "| --- | --- | --- |",
    ...BANNERS.map(
      (b) =>
        `| ${b.slug} | [${b.what}](https://www.pexels.com/photo/${b.id}/) | ${b.by} |`
    ),
    "",
  ].join("\n");
  await writeFile(path.join(OUT, "CREDITS.md"), credits, "utf-8");
  console.log(`\nWrote ${BANNERS.length} banners to ${path.relative(ROOT, OUT)}`);
}

await main();

