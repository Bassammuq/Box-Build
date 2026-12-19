/**
 * Render every page of the company profile PDF to public/images/pages/page-XX.jpg
 * Usage: node scripts/render-pdf-pages.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createCanvas } from "canvas";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const pdfPath = path.join(root, "public", "Box_Build_profile.pdf");
const outDir = path.join(root, "public", "images", "pages");

class NodeCanvasFactory {
  create(width, height) {
    const canvas = createCanvas(width, height);
    return { canvas, context: canvas.getContext("2d") };
  }
  reset(cc, width, height) {
    cc.canvas.width = width;
    cc.canvas.height = height;
  }
  destroy(cc) {
    cc.canvas.width = 0;
    cc.canvas.height = 0;
  }
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const data = new Uint8Array(fs.readFileSync(pdfPath));
  const doc = await pdfjs.getDocument({ data, disableWorker: true }).promise;

  for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
    const page = await doc.getPage(pageNum);
    const viewport = page.getViewport({ scale: 2 });
    const factory = new NodeCanvasFactory();
    const cc = factory.create(viewport.width, viewport.height);
    let ok = true;
    try {
      await page.render({ canvasContext: cc.context, viewport, canvasFactory: factory }).promise;
    } catch (err) {
      ok = false;
      console.warn("partial render page", pageNum, err.message);
    }
    const out = path.join(outDir, `page-${String(pageNum).padStart(2, "0")}.jpg`);
    fs.writeFileSync(out, cc.canvas.toBuffer("image/jpeg", { quality: 0.88 }));
    console.log(ok ? "ok" : "partial", pageNum, `${Math.round(viewport.width)}x${Math.round(viewport.height)}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
