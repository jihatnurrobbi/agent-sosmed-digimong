import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { findBrowserExecutable } from './browser.mjs';

/**
 * Zero-dependency transparent sticker cutout tool using Playwright's HTML5 Canvas.
 * Flood-fills connected light/solid background from image borders only (preserves internal white highlights!),
 * applies smooth anti-aliased edge feathering, and auto-crops with clean padding.
 *
 * Usage:
 *   node tools/cutout-sticker.mjs <input.jpg|png> <output.png> [--threshold 38]
 */
async function cutoutBatch(pairs, threshold = 38) {
  const executablePath = findBrowserExecutable();
  const browser = await chromium.launch({ executablePath, headless: true });
  const page = await browser.newPage();

  for (const { input, output } of pairs) {
    const absIn = path.resolve(input);
    const absOut = path.resolve(output);
    const ext = path.extname(absIn).toLowerCase().replace('.', '') || 'png';
    const mime = ext === 'jpg' ? 'jpeg' : ext;
    const dataUri = `data:image/${mime};base64,${fs.readFileSync(absIn).toString('base64')}`;

    const result = await page.evaluate(
      async ({ src, thr }) => {
        const img = new Image();
        img.src = src;
        await img.decode();

        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;

        // Average background color from 4 corners
        const corners = [
          [2, 2],
          [w - 3, 2],
          [2, h - 3],
          [w - 3, h - 3],
        ];
        let bgR = 0, bgG = 0, bgB = 0;
        for (const [cx, cy] of corners) {
          const off = (cy * w + cx) * 4;
          bgR += d[off];
          bgG += d[off + 1];
          bgB += d[off + 2];
        }
        bgR /= 4;
        bgG /= 4;
        bgB /= 4;

        const dist = (idx) => {
          const o = idx * 4;
          const dr = d[o] - bgR;
          const dg = d[o + 1] - bgG;
          const db = d[o + 2] - bgB;
          return Math.sqrt(dr * dr + dg * dg + db * db);
        };

        const total = w * h;
        const visited = new Uint8Array(total);
        const bgMask = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0, tail = 0;

        const trySeed = (x, y) => {
          const idx = y * w + x;
          if (!visited[idx] && dist(idx) <= thr) {
            visited[idx] = 1;
            bgMask[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < w; x++) {
          trySeed(x, 0);
          trySeed(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          trySeed(0, y);
          trySeed(w - 1, y);
        }

        // BFS flood fill connected background only
        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;
          if (x + 1 < w) {
            const ni = idx + 1;
            if (!visited[ni]) {
              visited[ni] = 1;
              if (dist(ni) <= thr) {
                bgMask[ni] = 1;
                queue[tail++] = ni;
              }
            }
          }
          if (x - 1 >= 0) {
            const ni = idx - 1;
            if (!visited[ni]) {
              visited[ni] = 1;
              if (dist(ni) <= thr) {
                bgMask[ni] = 1;
                queue[tail++] = ni;
              }
            }
          }
          if (y + 1 < h) {
            const ni = idx + w;
            if (!visited[ni]) {
              visited[ni] = 1;
              if (dist(ni) <= thr) {
                bgMask[ni] = 1;
                queue[tail++] = ni;
              }
            }
          }
          if (y - 1 >= 0) {
            const ni = idx - w;
            if (!visited[ni]) {
              visited[ni] = 1;
              if (dist(ni) <= thr) {
                bgMask[ni] = 1;
                queue[tail++] = ni;
              }
            }
          }
        }

        // Soft 2-px fringe de-halo + alpha feathering
        const softBand = thr * 2.2;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = y * w + x;
            const o = idx * 4;
            if (bgMask[idx]) {
              d[o + 3] = 0;
            } else {
              let nearBg = 0;
              for (let dy = -2; dy <= 2; dy++) {
                const ny = y + dy;
                if (ny < 0 || ny >= h) continue;
                for (let dx = -2; dx <= 2; dx++) {
                  const nx = x + dx;
                  if (nx < 0 || nx >= w) continue;
                  if (bgMask[ny * w + nx]) nearBg++;
                }
              }
              if (nearBg > 0) {
                const cd = dist(idx);
                if (cd < softBand) {
                  const ratio = Math.max(0, Math.min(1, (cd - thr * 0.65) / (softBand - thr * 0.65)));
                  d[o + 3] = Math.round(255 * ratio);
                }
              }
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);

        // Find tight visible bounding box
        let minX = w, minY = h, maxX = 0, maxY = 0;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (d[(y * w + x) * 4 + 3] > 20) {
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX <= minX || maxY <= minY) {
          minX = 0; minY = 0; maxX = w - 1; maxY = h - 1;
        }
        const pad = 16;
        const cx0 = Math.max(0, minX - pad);
        const cy0 = Math.max(0, minY - pad);
        const cw = Math.min(w - cx0, maxX - minX + 1 + pad * 2);
        const ch = Math.min(h - cy0, maxY - minY + 1 + pad * 2);

        const outCanvas = document.createElement('canvas');
        outCanvas.width = cw;
        outCanvas.height = ch;
        const outCtx = outCanvas.getContext('2d');
        outCtx.drawImage(canvas, cx0, cy0, cw, ch, 0, 0, cw, ch);

        return {
          width: cw,
          height: ch,
          base64: outCanvas.toDataURL('image/png').replace(/^data:image\/png;base64,/, ''),
        };
      },
      { src: dataUri, thr: threshold }
    );

    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    fs.writeFileSync(absOut, Buffer.from(result.base64, 'base64'));
    console.log(`[CUTOUT OK] ${absOut} (${result.width}x${result.height})`);
  }

  await browser.close();
}

const args = process.argv.slice(2);
const thrIdx = args.indexOf('--threshold');
const threshold = thrIdx >= 0 ? Number(args[thrIdx + 1]) : 42;
const positional = args.filter((a, i) => !a.startsWith('--') && (thrIdx < 0 || i !== thrIdx + 1));

if (positional.length < 2 || positional.length % 2 !== 0) {
  console.error('Usage: node tools/cutout-sticker.mjs <in1> <out1> [<in2> <out2> ...] [--threshold 42]');
  process.exit(1);
}

const pairs = [];
for (let i = 0; i < positional.length; i += 2) {
  pairs.push({ input: positional[i], output: positional[i + 1] });
}

cutoutBatch(pairs, threshold).catch((err) => {
  console.error(err);
  process.exit(1);
});
