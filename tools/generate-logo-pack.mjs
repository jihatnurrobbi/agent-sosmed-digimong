import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { findBrowserExecutable } from './browser.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT_DIR = path.join(ROOT, 'brand', 'logo-pack');

// Clean old d. icon files so folder only holds clean pure typographic wordmarks
fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const FONT_LINK =
  '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet"/>';

async function renderPng(page, width, height, html, filename, omitBackground = false) {
  await page.setViewportSize({ width, height });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const outPath = path.join(OUT_DIR, filename);
  await page.screenshot({ path: outPath, type: 'png', omitBackground });
  console.log(`[LOGO OK] ${filename} (${width}x${height}${omitBackground ? ', transparent' : ''})`);
  return outPath;
}

function avatarHtml({ bg, textColor, dotColor }) {
  return `<!doctype html><html><head>${FONT_LINK}</head>
  <body style="margin:0;width:1080px;height:1080px;background:${bg};display:flex;align-items:center;justify-content:center;-webkit-font-smoothing:antialiased;">
    <div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:152px;letter-spacing:-0.055em;line-height:1;color:${textColor};transform:translateY(-4px);">digimong<span style="color:${dotColor};">.</span>id</div>
  </body></html>`;
}

function wordmarkHtml({ textColor, dotColor }) {
  return `<!doctype html><html><head>${FONT_LINK}</head>
  <body style="margin:0;width:2400px;height:640px;background:transparent;display:flex;align-items:center;justify-content:center;-webkit-font-smoothing:antialiased;">
    <div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:340px;letter-spacing:-0.055em;line-height:1;color:${textColor};">digimong<span style="color:${dotColor};">.</span>id</div>
  </body></html>`;
}

// Also export clean SVG wordmarks (requires Bricolage Grotesque or falls back cleanly)
function writeSvg(filename, { textColor, dotColor }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300">
  <text x="600" y="205" text-anchor="middle" font-family="'Bricolage Grotesque', system-ui, -apple-system, sans-serif" font-weight="800" font-size="180" letter-spacing="-9" fill="${textColor}">digimong<tspan fill="${dotColor}">.</tspan>id</text>
</svg>\n`;
  fs.writeFileSync(path.join(OUT_DIR, filename), svg, 'utf8');
}

async function main() {
  writeSvg('logo-brand-on-light.svg', { textColor: '#0D2B30', dotColor: '#F4B400' });
  writeSvg('logo-brand-on-dark.svg', { textColor: '#F5F6F3', dotColor: '#F4B400' });
  writeSvg('logo-white.svg', { textColor: '#FFFFFF', dotColor: '#FFFFFF' });
  writeSvg('logo-black.svg', { textColor: '#000000', dotColor: '#000000' });

  const executablePath = findBrowserExecutable();
  const browser = await chromium.launch({ executablePath, headless: true });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });

  // 1. AVATARS (1080x1080, circle-safe pure typographic wordmark for IG/FB/WA!)
  await renderPng(
    page,
    1080,
    1080,
    avatarHtml({ bg: '#0d2b30', textColor: '#f5f6f3', dotColor: '#f4b400' }),
    'avatar-brand-color.png',
    false
  );
  await renderPng(
    page,
    1080,
    1080,
    avatarHtml({ bg: '#000000', textColor: '#ffffff', dotColor: '#ffffff' }),
    'avatar-white-on-black.png',
    false
  );
  await renderPng(
    page,
    1080,
    1080,
    avatarHtml({ bg: '#ffffff', textColor: '#000000', dotColor: '#000000' }),
    'avatar-black-on-white.png',
    false
  );

  // Also sync brand/profile-assets/avatar-digimong-v3.png to the new typographic avatar!
  fs.copyFileSync(
    path.join(OUT_DIR, 'avatar-brand-color.png'),
    path.join(ROOT, 'brand', 'profile-assets', 'avatar-digimong-v3.png')
  );

  // 2. TRANSPARENT HORIZONTAL WORDMARKS (2400x640, pure typography, zero d. box)
  await renderPng(
    page,
    2400,
    640,
    wordmarkHtml({ textColor: '#0d2b30', dotColor: '#f4b400' }),
    'logo-brand-on-light.png',
    true
  );
  await renderPng(
    page,
    2400,
    640,
    wordmarkHtml({ textColor: '#f5f6f3', dotColor: '#f4b400' }),
    'logo-brand-on-dark.png',
    true
  );
  await renderPng(
    page,
    2400,
    640,
    wordmarkHtml({ textColor: '#ffffff', dotColor: '#ffffff' }),
    'logo-white-transparent.png',
    true
  );
  await renderPng(
    page,
    2400,
    640,
    wordmarkHtml({ textColor: '#000000', dotColor: '#000000' }),
    'logo-black-transparent.png',
    true
  );

  // 3. MASTER PREVIEW SHEET (1920x1160)
  const previewHtml = `<!doctype html><html><head>${FONT_LINK}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { width: 1920px; height: 1160px; background: #eceeea; font-family: 'Plus Jakarta Sans', sans-serif; color: #10191b; padding: 54px 64px; -webkit-font-smoothing: antialiased; }
    .head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #d5d9d2; padding-bottom: 22px; margin-bottom: 34px; }
    .head h1 { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 42px; letter-spacing: -0.04em; }
    .head .sub { font-size: 16px; color: #5b6669; font-weight: 600; text-align: right; line-height: 1.5; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; }
    .col { display: flex; flex-direction: column; gap: 20px; }
    .label { font-size: 14px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #5b6669; display: flex; justify-content: space-between; }
    .swatch { border-radius: 24px; padding: 34px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; border: 1.5px solid rgba(16,25,27,0.08); }
    .avatar-circle { width: 240px; height: 240px; border-radius: 50%; overflow: hidden; display: flex; align-items: center; justify-content: center; box-shadow: 0 20px 42px rgba(0,0,0,0.18); }
    .av-word { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 35px; letter-spacing: -0.055em; line-height: 1; }
    .wm-box { width: 100%; height: 146px; border-radius: 20px; display: flex; align-items: center; justify-content: center; padding: 0 28px; }
    .wm-text { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 68px; letter-spacing: -0.055em; line-height: 1; }
    .caption { font-size: 13px; font-weight: 600; opacity: 0.72; }
  </style></head>
  <body>
    <div class="head">
      <div>
        <h1>digimong<span style="color:#f4b400">.</span>id — Pure Typographic Logo Pack</h1>
      </div>
      <div class="sub">
        Tanpa ikon kotak d. — 100% Pure Wordmark (<b>Brand Color</b> · <b>Putih</b> · <b>Hitam</b>)<br/>
        Tersedia Avatar 1080×1080 + PNG Transparan 2400×640 + SVG di <code>brand/logo-pack/</code>
      </div>
    </div>

    <div class="grid">
      <!-- COL 1: BRAND COLOR -->
      <div class="col">
        <div class="label"><span>01 · VERSI WARNA BRAND</span><span>SELAT + KUNYIT</span></div>
        <div class="swatch" style="background:#f5f6f3; height: 390px;">
          <div class="avatar-circle" style="background:#0d2b30;">
            <div class="av-word" style="color:#f5f6f3;">digimong<span style="color:#f4b400;">.</span>id</div>
          </div>
          <div class="caption">Avatar IG / FB / WA · avatar-brand-color.png</div>
        </div>
        <div class="wm-box" style="background:#ffffff; border:1.5px solid #dfe2dd;">
          <div class="wm-text" style="color:#0d2b30;">digimong<span style="color:#f4b400;">.</span>id</div>
        </div>
        <div class="wm-box" style="background:#0d2b30;">
          <div class="wm-text" style="color:#f5f6f3;">digimong<span style="color:#f4b400;">.</span>id</div>
        </div>
        <div class="wm-box" style="background:#f4b400;">
          <div class="wm-text" style="color:#0d2b30;">digimong.id</div>
        </div>
      </div>

      <!-- COL 2: WHITE -->
      <div class="col">
        <div class="label"><span>02 · VERSI PUTIH (WHITE)</span><span>#FFFFFF</span></div>
        <div class="swatch" style="background:#111618; color:#ffffff; height: 390px;">
          <div class="avatar-circle" style="background:#000000; border: 1.5px solid rgba(255,255,255,0.18);">
            <div class="av-word" style="color:#ffffff;">digimong.id</div>
          </div>
          <div class="caption">Avatar Monokrom Gelap · avatar-white-on-black.png</div>
        </div>
        <div class="wm-box" style="background:#000000;">
          <div class="wm-text" style="color:#ffffff;">digimong.id</div>
        </div>
        <div class="wm-box" style="background:#0d2b30;">
          <div class="wm-text" style="color:#ffffff;">digimong.id</div>
        </div>
        <div class="wm-box" style="background:#262f31;">
          <span style="color:rgba(255,255,255,0.78);font-size:15px;font-weight:700;">PNG Transparan + SVG · siap watermark foto/Reels gelap</span>
        </div>
      </div>

      <!-- COL 3: BLACK -->
      <div class="col">
        <div class="label"><span>03 · VERSI HITAM (BLACK)</span><span>#000000</span></div>
        <div class="swatch" style="background:#ffffff; color:#000000; height: 390px;">
          <div class="avatar-circle" style="background:#ffffff; border: 2px solid #dfe2dd;">
            <div class="av-word" style="color:#000000;">digimong.id</div>
          </div>
          <div class="caption">Avatar Monokrom Terang · avatar-black-on-white.png</div>
        </div>
        <div class="wm-box" style="background:#ffffff; border:1.5px solid #dfe2dd;">
          <div class="wm-text" style="color:#000000;">digimong.id</div>
        </div>
        <div class="wm-box" style="background:#f5f6f3; border:1.5px solid #dfe2dd;">
          <div class="wm-text" style="color:#000000;">digimong.id</div>
        </div>
        <div class="wm-box" style="background:#e6e8e3;">
          <span style="color:#2b3436;font-size:15px;font-weight:700;">PNG Transparan + SVG · siap dokumen/foto terang</span>
        </div>
      </div>
    </div>
  </body></html>`;

  await renderPng(page, 1920, 1160, previewHtml, 'logo-pack-preview.png', false);

  await browser.close();
  console.log('[DONE] Pure typographic digimong.id logo pack exported!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
