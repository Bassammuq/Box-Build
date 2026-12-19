/**
 * Generates the site icons from scripts/favicon-source.jpg (the Box Build logo
 * on its dark slate background).
 *
 *   node scripts/build-favicons.mjs
 *
 * Outputs (Next.js App Router file conventions, picked up automatically):
 *   src/app/favicon.ico    16/32/48 — buildings only (text is unreadable that small)
 *   src/app/icon.png       512x512  — full logo, rounded corners
 *   src/app/apple-icon.png 180x180  — full logo, square (iOS rounds it itself)
 */
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const SRC = "scripts/favicon-source.jpg"; // 827 x 822
// Square crops (left/top/side) in source pixels.
const FULL_LOGO = { left: 150, top: 170, width: 540, height: 540 };
// Buildings only (wide crop), centred on the slate background colour.
const BUILDINGS = { left: 198, top: 238, width: 444, height: 214 };
const BG = { r: 55, g: 64, b: 73, alpha: 1 };

async function render(crop, size, radius) {
  const base = await sharp(SRC)
    .extract(crop)
    .resize(size, size, { fit: "contain", background: BG, kernel: "lanczos3" })
    .png()
    .toBuffer();
  if (!radius) return base;
  const r = Math.round(size * radius);
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" ry="${r}"/></svg>`
  );
  return sharp(base).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
}

writeFileSync("src/app/icon.png", await render(FULL_LOGO, 512, 0.18));
writeFileSync("src/app/apple-icon.png", await render(FULL_LOGO, 180, 0));

// favicon.ico with PNG-encoded entries
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => render(BUILDINGS, s, 0.18)));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const entries = sizes.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0); // width
  e.writeUInt8(s, 1); // height
  e.writeUInt8(0, 2); // palette
  e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4); // planes
  e.writeUInt16LE(32, 6); // bpp
  e.writeUInt32LE(pngs[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += pngs[i].length;
  return e;
});
writeFileSync("src/app/favicon.ico", Buffer.concat([header, ...entries, ...pngs]));
console.log("favicons written");
