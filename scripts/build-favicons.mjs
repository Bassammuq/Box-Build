/**
 * Generates the site icons from public/logo.png: the building mark in white on
 * a brand-teal tile (the wordmark is unreadable at favicon sizes).
 *
 *   node scripts/build-favicons.mjs
 *
 * Outputs (Next.js App Router file conventions, picked up automatically):
 *   src/app/favicon.ico    16/32/48 multi-size, rounded tile
 *   src/app/icon.png       512x512, rounded tile
 *   src/app/apple-icon.png 180x180, full-bleed tile (iOS rounds it itself)
 */
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const SRC = "public/logo.png";
const TEAL = { r: 0, g: 168, b: 176 }; // matches the logo's building colour
// Building mark bounds inside the 1024x929 logo (with a little breathing room).
const MARK = { left: 110, top: 95, width: 812, height: 365 };

const markAlpha = await sharp(SRC).extract(MARK).toBuffer();
// Recolour the mark to solid white, keeping its alpha.
const whiteMark = await sharp({
  create: { width: MARK.width, height: MARK.height, channels: 4, background: "#ffffff" },
})
  .composite([{ input: markAlpha, blend: "dest-in" }])
  .png()
  .toBuffer();

async function tile(size, { radius = 0.22, markWidth = 0.7 } = {}) {
  const w = Math.round(size * markWidth);
  const mark = await sharp(whiteMark).resize({ width: w, kernel: "lanczos3" }).toBuffer();
  const r = Math.round(size * radius);
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" ry="${r}"/></svg>`
  );
  const base = await sharp({
    create: { width: size, height: size, channels: 4, background: { ...TEAL, alpha: 1 } },
  })
    .composite([{ input: mark, gravity: "centre" }])
    .png()
    .toBuffer();
  return radius > 0
    ? sharp(base).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer()
    : base;
}

writeFileSync("src/app/icon.png", await tile(512));
writeFileSync("src/app/apple-icon.png", await tile(180, { radius: 0, markWidth: 0.68 }));

// favicon.ico with PNG-encoded entries
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => tile(s, { radius: 0.2, markWidth: 0.78 })));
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
