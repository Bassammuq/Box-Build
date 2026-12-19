/**
 * Extract real project photos from the official company profile PDF.
 *
 * For each project page it saves every embedded photo to
 *   public/images/projects/<slug>/NN.jpg
 * copies the largest one to public/images/projects/<cover>.jpg (the cover),
 * and writes:
 *   src/lib/data/seed-project-images.json   (local/demo store seed)
 *   supabase/seed-project-images.sql        (Supabase seed)
 *
 * Usage: node scripts/extract-pdf-images.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const pdfPath = path.join(root, "public", "Box_Build_profile.pdf");
const projectsDir = path.join(root, "public", "images", "projects");

// PDF page number -> [project id suffix, slug, cover file name]
const PAGES = {
  10: ["001", "king-abdullah-financial-city", "kafd.jpg"],
  12: ["002", "adwaa-al-hidaya-schools", "adwaa-schools.jpg"],
  14: ["003", "gulf-training-company", "gulf-training.jpg"],
  16: ["004", "villa-hittin-riyadh", "villa-hittin.jpg"],
  18: ["005", "al-jawf-college-education", "al-jawf-college.jpg"],
  20: ["006", "tabuk-mall", "tabuk-mall.jpg"],
  22: ["007", "hafar-al-batin-mall", "hafar-mall.jpg"],
  24: ["008", "haqql-girls-college", "haqql-college.jpg"],
  26: ["009", "higher-community-medical", "medical-riyadh.jpg"],
  28: ["010", "electricity-company-club-dawadmi", "electricity-club.jpg"],
  30: ["011", "najran-university", "najran-university.jpg"],
  32: ["012", "al-hammadi-hospital", "hammadi-hospital.jpg"],
  34: ["013", "al-nasr-club-coffee", "nasr-coffee.jpg"],
  36: ["014", "al-takhasosi-palace", "takhasosi-palace.jpg"],
  38: ["015", "financial-center-tower-506", "tower-506.jpg"],
  40: ["016", "lareen-suite", "lareen-suite.jpg"],
  42: ["017", "the-park-mall-taif", "park-mall-taif.jpg"],
  44: ["018", "bank-al-bilad", "bank-al-bilad.jpg"],
  46: ["019", "riyadh-banks", "riyadh-banks.jpg"],
  48: ["020", "tharawat-holding", "tharawat.jpg"],
  50: ["021", "ibis-riyadh-hotel", "ibis-hotel.jpg"],
};

// Decorative page-template backgrounds that repeat across pages
const TEMPLATE_SIZES = new Set(["1446x916", "1772x1122"]);
const MIN_W = 180;
const MIN_H = 140;

function getObj(page, name) {
  return new Promise((resolve) => {
    const store = name.startsWith("g_") ? page.commonObjs : page.objs;
    const timer = setTimeout(() => resolve(null), 4000);
    store.get(name, (obj) => {
      clearTimeout(timer);
      resolve(obj);
    });
  });
}

async function main() {
  const data = new Uint8Array(fs.readFileSync(pdfPath));
  const doc = await pdfjs.getDocument({ data, disableWorker: true }).promise;
  const { OPS } = pdfjs;
  const records = [];

  for (const [pageStr, [idSuffix, slug, coverFile]] of Object.entries(PAGES)) {
    const pageNum = Number(pageStr);
    const page = await doc.getPage(pageNum);
    const ops = await page.getOperatorList();
    const names = [];
    ops.fnArray.forEach((fn, i) => {
      if (fn === OPS.paintImageXObject) {
        const name = ops.argsArray[i][0];
        if (!names.includes(name)) names.push(name);
      }
    });

    const dir = path.join(projectsDir, slug);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });

    const saved = [];
    for (const name of names) {
      const img = await getObj(page, name);
      if (!img?.data) continue;
      const { width, height } = img;
      if (width < MIN_W || height < MIN_H) continue;
      if (TEMPLATE_SIZES.has(`${width}x${height}`)) continue;
      const channels = img.data.length / (width * height);
      if (![3, 4].includes(channels)) continue;

      const index = String(saved.length + 1).padStart(2, "0");
      const file = path.join(dir, `${index}.jpg`);
      await sharp(Buffer.from(img.data), { raw: { width, height, channels } })
        .flatten({ background: "#ffffff" })
        .jpeg({ quality: 88, mozjpeg: true })
        .toFile(file);
      saved.push({ url: `/images/projects/${slug}/${index}.jpg`, area: width * height, file });
    }

    if (saved.length === 0) {
      console.warn("no photos for", slug);
      continue;
    }

    const cover = [...saved].sort((a, b) => b.area - a.area)[0];
    fs.copyFileSync(cover.file, path.join(projectsDir, coverFile));

    // Cover first, then the rest in page order
    const ordered = [cover, ...saved.filter((s) => s !== cover)];
    ordered.forEach((s, i) => {
      records.push({
        id: `55555555-5555-5555-5555-555555${idSuffix}${String(i + 1).padStart(3, "0")}`,
        project_id: `33333333-3333-3333-3333-333333333${idSuffix}`,
        image_url: s.url,
        alt_en: null,
        alt_ar: null,
        sort_order: i,
        is_cover: i === 0,
        created_at: "2010-01-01T00:00:00.000Z",
      });
    });
    console.log(`${slug}: ${saved.length} photos`);
  }

  fs.writeFileSync(
    path.join(root, "src", "lib", "data", "seed-project-images.json"),
    JSON.stringify(records, null, 2)
  );

  const values = records
    .map(
      (r) =>
        `  ('${r.id}', '${r.project_id}', '${r.image_url}', ${r.sort_order}, ${r.is_cover})`
    )
    .join(",\n");
  fs.writeFileSync(
    path.join(root, "supabase", "seed-project-images.sql"),
    `-- Real project photos extracted from the official company profile PDF\n-- Run after seed.sql\n\ninsert into public.project_images (id, project_id, image_url, sort_order, is_cover) values\n${values}\non conflict (id) do nothing;\n`
  );

  console.log(`total images: ${records.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
