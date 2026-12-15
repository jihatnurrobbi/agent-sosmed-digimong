import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { findBrowserExecutable } from './browser.mjs';

const FONT_LINK =
  '<link rel="preconnect" href="https://fonts.googleapis.com"/>' +
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>' +
  '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>';

const WA_ICON_SVG = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.02c-.24.69-1.42 1.31-1.97 1.39-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.14 1.01 2.09 1.33 2.39 1.48.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.07.12.07.72-.17 1.41z"/></svg>`;

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseArgs(argv) {
  const mode = argv[0];
  const opts = {};
  for (let i = 1; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        opts[key] = true;
      } else {
        opts[key] = next;
        i++;
      }
    }
  }
  if (opts.config) {
    const cfgPath = path.resolve(process.cwd(), opts.config);
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    return { mode: mode || cfg.mode, opts: { ...cfg, ...opts } };
  }
  return { mode, opts };
}

function fileToDataUri(filePath) {
  const abs = path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(abs)) {
    throw new Error(`File tidak ditemukan: ${abs}`);
  }
  const ext = path.extname(abs).toLowerCase();
  const mime =
    ext === '.jpg' || ext === '.jpeg'
      ? 'image/jpeg'
      : ext === '.webp'
        ? 'image/webp'
        : ext === '.svg'
          ? 'image/svg+xml'
          : 'image/png';
  const b64 = fs.readFileSync(abs).toString('base64');
  return `data:${mime};base64,${b64}`;
}

function getDimensions(format = 'feed') {
  if (format === 'story') return { width: 1080, height: 1920 };
  if (format === 'square') return { width: 1080, height: 1080 };
  return { width: 1080, height: 1350 };
}

function buildStampHtml(opts) {
  const { width, height } = getDimensions(opts.format);
  const bgUri = fileToDataUri(opts.in);
  const theme = opts.theme === 'light' ? 'light' : 'dark';
  const logoPos = opts['logo-pos'] || 'top-left';
  const logoSize = Number(opts['logo-size'] || 42);
  const padX = Number(opts['pad-x'] || 68);
  const padTop = Number(opts['pad-top'] || (opts.format === 'story' ? 140 : 56));
  const padBottom = Number(opts['pad-bottom'] || (opts.format === 'story' ? 180 : 52));
  const scrim = opts.scrim || 'none';
  const slideLabel = opts.slide ? String(opts.slide) : '';
  const showSwipe = Boolean(opts.swipe) && !opts['cta-bar'];
  const swipeText = opts['swipe-text'] || '→';
  const showCtaBar = Boolean(opts['cta-bar']);
  const ctaBarTheme = opts['cta-bar-theme'] || 'dark';
  const ctaY = Number(opts['cta-y'] || padBottom);
  const wa = opts.wa || '0878-9407-2115';
  const web = opts.web || 'www.digimong.id';

  const logoTextColor = theme === 'light' ? '#0d2b30' : '#f5f6f3';
  const slideNumColor = theme === 'light' ? 'rgba(13,43,48,0.55)' : 'rgba(245,246,243,0.6)';
  const swipeColor = theme === 'light' ? '#0d2b30' : '#f4b400';

  const logoShadow =
    theme === 'dark' ? 'text-shadow: 0 2px 14px rgba(0,0,0,0.38);' : 'text-shadow: 0 1px 10px rgba(245,246,243,0.5);';

  let logoStyle = '';
  if (opts['logo-x'] || opts['logo-y']) {
    const lx = Number(opts['logo-x'] ?? padX);
    const ly = Number(opts['logo-y'] ?? padTop);
    logoStyle = `left:${lx}px; top:${ly}px;`;
  } else if (logoPos === 'top-right') {
    logoStyle = `right:${padX}px; top:${padTop}px;`;
  } else if (logoPos === 'bottom-left') {
    logoStyle = `left:${padX}px; bottom:${padBottom}px;`;
  } else if (logoPos === 'bottom-right') {
    logoStyle = `right:${padX}px; bottom:${padBottom}px;`;
  } else {
    logoStyle = `left:${padX}px; top:${padTop}px;`;
  }

  const slidePosStyle =
    logoPos === 'top-right' ? `left:${padX}px; top:${padTop + 6}px;` : `right:${padX}px; top:${padTop + 6}px;`;

  const topScrimBg =
    theme === 'light'
      ? 'linear-gradient(180deg, rgba(245,246,243,0.78) 0%, rgba(245,246,243,0) 100%)'
      : 'linear-gradient(180deg, rgba(8,28,32,0.72) 0%, rgba(8,28,32,0) 100%)';
  const bottomScrimBg =
    theme === 'light'
      ? 'linear-gradient(0deg, rgba(245,246,243,0.82) 0%, rgba(245,246,243,0) 100%)'
      : 'linear-gradient(0deg, rgba(8,28,32,0.78) 0%, rgba(8,28,32,0) 100%)';

  const barBg = ctaBarTheme === 'light' ? '#f5f6f3' : '#0d2b30';
  const barText = ctaBarTheme === 'light' ? '#0d2b30' : '#eaf3f1';
  const barBorder = ctaBarTheme === 'light' ? 'rgba(13,43,48,0.14)' : 'rgba(245,246,243,0.14)';

  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8"/>
${FONT_LINK}
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    position: relative;
    background: #0d2b30;
    -webkit-font-smoothing: antialiased;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
  }
  .artwork {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .scrim-top {
    position: absolute;
    left: 0; right: 0; top: 0;
    height: 180px;
    background: ${topScrimBg};
    pointer-events: none;
  }
  .scrim-bottom {
    position: absolute;
    left: 0; right: 0; bottom: 0;
    height: 210px;
    background: ${bottomScrimBg};
    pointer-events: none;
  }
  .brand-logo {
    position: absolute;
    ${logoStyle}
    font-family: 'Bricolage Grotesque', system-ui, sans-serif;
    font-weight: 800;
    font-size: ${logoSize}px;
    letter-spacing: -0.055em;
    line-height: 1;
    color: ${logoTextColor};
    ${logoShadow}
    z-index: 10;
  }
  .brand-logo .dot { color: #f4b400; }

  .slide-num {
    position: absolute;
    ${slidePosStyle}
    font-size: 24px;
    font-weight: 700;
    letter-spacing: 0.1em;
    color: ${slideNumColor};
    z-index: 10;
  }

  .swipe-cue {
    position: absolute;
    right: ${padX}px;
    bottom: ${padBottom}px;
    font-size: 26px;
    font-weight: 700;
    color: ${swipeColor};
    opacity: 0.85;
    z-index: 10;
  }

  .cta-bar-wrap {
    position: absolute;
    left: ${padX}px;
    right: ${padX}px;
    bottom: ${ctaY}px;
    z-index: 12;
  }
  .cta-bar {
    width: 100%;
    background: ${barBg};
    color: ${barText};
    border: 1px solid ${barBorder};
    border-radius: 999px;
    padding: 12px 32px 12px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    box-shadow: 0 18px 42px rgba(8, 28, 32, 0.32);
  }
  .wa-chip {
    background: #f4b400;
    color: #10191b;
    border-radius: 999px;
    padding: 14px 28px;
    font-family: 'Bricolage Grotesque', system-ui, sans-serif;
    font-weight: 800;
    font-size: 27px;
    letter-spacing: -0.015em;
    display: inline-flex;
    align-items: center;
    gap: 12px;
    white-space: nowrap;
  }
  .wa-chip svg {
    width: 28px;
    height: 28px;
    flex-shrink: 0;
  }
  .bar-web {
    font-size: 24px;
    font-weight: 700;
    letter-spacing: 0.01em;
    color: ${barText};
    white-space: nowrap;
  }
</style>
</head>
<body>
  <img class="artwork" src="${bgUri}" alt="artwork"/>
  ${scrim === 'top' || scrim === 'both' ? '<div class="scrim-top"></div>' : ''}
  ${scrim === 'bottom' || scrim === 'both' ? '<div class="scrim-bottom"></div>' : ''}
  ${logoPos !== 'none' ? '<div class="brand-logo">digimong<span class="dot">.</span>id</div>' : ''}
  ${slideLabel ? `<div class="slide-num">${escapeHtml(slideLabel)}</div>` : ''}
  ${showSwipe ? `<div class="swipe-cue">${escapeHtml(swipeText)}</div>` : ''}
  ${
    showCtaBar
      ? `<div class="cta-bar-wrap">
          <div class="cta-bar">
            <div class="wa-chip">${WA_ICON_SVG}<span>${escapeHtml(wa)}</span></div>
            <div class="bar-web">${escapeHtml(web)}</div>
          </div>
        </div>`
      : ''
  }
</body>
</html>`;
}

// ULTRA-MINIMALIST CTA CARDS (DEC-031):
// Zero eyebrow filler, zero sub-paragraph, zero operating hours, zero competing links!
// Only 4 clean elements: Logo + Short Headline + 1 WA Block + Quiet Web Domain.
function buildCtaHtml(opts) {
  const { width, height } = getDimensions(opts.format);
  const style = (opts.style || 'A1').toUpperCase();
  const slideLabel = opts.slide ? String(opts.slide) : '';
  const headline = opts.headline || 'Mau alur chat bisnis lebih rapi?';
  const wa = opts.wa || '0878-9407-2115';
  const web = opts.web || 'www.digimong.id';
  const qrDataUri = opts['qr-src'] ? fileToDataUri(opts['qr-src']) : null;
  const padX = 88;
  const padTop = opts.format === 'story' ? 160 : 76;
  const padBottom = opts.format === 'story' ? 180 : 76;

  if (style === 'A2') {
    // A2 · Ultra-Clean Light Kertas Split Card
    return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8"/>
${FONT_LINK}
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    background: linear-gradient(155deg, #f8f9f6 0%, #eff1ec 100%);
    color: #0d2b30;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .shell {
    width: 100%;
    height: 100%;
    padding: ${padTop}px ${padX}px ${padBottom}px;
    display: flex;
    flex-direction: column;
  }
  .top-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand-logo {
    font-family: 'Bricolage Grotesque', system-ui, sans-serif;
    font-weight: 800;
    font-size: 48px;
    letter-spacing: -0.055em;
    line-height: 1;
    color: #0d2b30;
  }
  .brand-logo .dot { color: #f4b400; }
  .slide-tag {
    font-size: 24px;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: rgba(13, 43, 48, 0.45);
  }
  .copy-zone {
    margin-top: auto;
    margin-bottom: auto;
    padding: 0 0 28px;
  }
  .headline {
    font-family: 'Bricolage Grotesque', system-ui, sans-serif;
    font-weight: 800;
    font-size: 86px;
    line-height: 1.05;
    letter-spacing: -0.038em;
    color: #0d2b30;
    max-width: 860px;
  }
  .contact-card {
    background: radial-gradient(circle at 90% 10%, #174148 0%, #0d2b30 68%);
    color: #f5f6f3;
    border-radius: 32px;
    padding: 46px 50px;
    display: flex;
    flex-direction: column;
    gap: 32px;
    box-shadow: 0 28px 64px rgba(13, 43, 48, 0.14);
  }
  .card-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 28px;
  }
  .wa-number {
    font-family: 'Bricolage Grotesque', system-ui, sans-serif;
    font-weight: 800;
    font-size: 62px;
    letter-spacing: -0.025em;
    color: #f4b400;
    display: inline-flex;
    align-items: center;
    gap: 20px;
    line-height: 1;
  }
  .wa-number svg {
    width: 52px;
    height: 52px;
    flex-shrink: 0;
  }
  .qr-box {
    width: 124px;
    height: 124px;
    border-radius: 16px;
    background: #ffffff;
    padding: 10px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .qr-box img { width: 100%; height: 100%; object-fit: contain; }
  .arrow-badge {
    width: 72px;
    height: 72px;
    border-radius: 999px;
    background: rgba(244, 180, 0, 0.12);
    border: 1.5px solid rgba(244, 180, 0, 0.42);
    color: #f4b400;
    font-size: 34px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .divider {
    height: 1px;
    background: rgba(234, 243, 241, 0.16);
  }
  .web-url {
    font-size: 28px;
    font-weight: 600;
    color: rgba(245, 246, 243, 0.88);
    letter-spacing: 0.01em;
  }
</style>
</head>
<body>
  <div class="shell">
    <div class="top-row">
      <div class="brand-logo">digimong<span class="dot">.</span>id</div>
      ${slideLabel ? `<div class="slide-tag">${escapeHtml(slideLabel)}</div>` : ''}
    </div>

    <div class="copy-zone">
      <div class="headline">${escapeHtml(headline)}</div>
    </div>

    <div class="contact-card">
      <div class="card-main">
        <div class="wa-number">${WA_ICON_SVG}<span>${escapeHtml(wa)}</span></div>
        ${
          qrDataUri
            ? `<div class="qr-box"><img src="${qrDataUri}" alt="QR WhatsApp"/></div>`
            : `<div class="arrow-badge">&rarr;</div>`
        }
      </div>
      <div class="divider"></div>
      <div class="web-url">${escapeHtml(web)}</div>
    </div>
  </div>
</body>
</html>`;
  }

  // Default: A1 · Ultra-Clean Dark Selat Studio Card
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8"/>
${FONT_LINK}
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    background: radial-gradient(circle at 84% 12%, #1a474f 0%, #0d2b30 52%, #07191d 100%);
    color: #f5f6f3;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .shell {
    width: 100%;
    height: 100%;
    padding: ${padTop}px ${padX}px ${padBottom}px;
    display: flex;
    flex-direction: column;
  }
  .top-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand-logo {
    font-family: 'Bricolage Grotesque', system-ui, sans-serif;
    font-weight: 800;
    font-size: 48px;
    letter-spacing: -0.055em;
    line-height: 1;
    color: #f5f6f3;
  }
  .brand-logo .dot { color: #f4b400; }
  .slide-tag {
    font-size: 24px;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: rgba(245, 246, 243, 0.48);
  }
  .center-zone {
    margin-top: auto;
    margin-bottom: auto;
    padding: 0 0 12px;
  }
  .headline {
    font-family: 'Bricolage Grotesque', system-ui, sans-serif;
    font-weight: 800;
    font-size: 86px;
    line-height: 1.05;
    letter-spacing: -0.038em;
    color: #f5f6f3;
    max-width: 880px;
  }
  .cta-block {
    margin-top: 68px;
  }
  .wa-pill {
    width: 100%;
    background: #f4b400;
    color: #10191b;
    border-radius: 999px;
    padding: 34px 48px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    box-shadow: 0 24px 56px rgba(0, 0, 0, 0.3);
  }
  .wa-left {
    display: inline-flex;
    align-items: center;
    gap: 22px;
    font-family: 'Bricolage Grotesque', system-ui, sans-serif;
    font-weight: 800;
    font-size: 48px;
    letter-spacing: -0.02em;
    line-height: 1;
  }
  .wa-left svg {
    width: 48px;
    height: 48px;
    flex-shrink: 0;
  }
  .wa-arrow {
    font-size: 42px;
    font-weight: 700;
    line-height: 1;
  }
  .bottom-row {
    padding-top: 28px;
    border-top: 1px solid rgba(245, 246, 243, 0.14);
    display: flex;
    align-items: center;
  }
  .web-url {
    font-size: 26px;
    font-weight: 600;
    color: rgba(245, 246, 243, 0.78);
    letter-spacing: 0.01em;
  }
</style>
</head>
<body>
  <div class="shell">
    <div class="top-row">
      <div class="brand-logo">digimong<span class="dot">.</span>id</div>
      ${slideLabel ? `<div class="slide-tag">${escapeHtml(slideLabel)}</div>` : ''}
    </div>

    <div class="center-zone">
      <div class="headline">${escapeHtml(headline)}</div>

      <div class="cta-block">
        <div class="wa-pill">
          <div class="wa-left">${WA_ICON_SVG}<span>${escapeHtml(wa)}</span></div>
          <div class="wa-arrow">&rarr;</div>
        </div>
      </div>
    </div>

    <div class="bottom-row">
      <div class="web-url">${escapeHtml(web)}</div>
    </div>
  </div>
</body>
</html>`;
}

async function renderHtmlToPng(html, outPath, width, height) {
  const absOut = path.resolve(process.cwd(), outPath);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  const executablePath = findBrowserExecutable();
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: absOut, type: 'png' });
    console.log(`[BRAND-FRAME OK] ${absOut} (${width}x${height})`);
  } finally {
    await browser.close();
  }
}

async function main() {
  const { mode, opts } = parseArgs(process.argv.slice(2));
  if (!mode || (mode !== 'stamp' && mode !== 'cta')) {
    console.log(`Usage:
  npm run brand:stamp -- --in <raw.png> --out <slide.png> [--theme dark|light] [--slide 01] [--swipe] [--cta-bar] [--logo-pos top-left|top-right|bottom-left|bottom-right|none] [--scrim top|bottom|both|none]
  npm run brand:cta   -- --style A1|A2 --out <cta.png> [--headline "Mau alur chat bisnis lebih rapi?"] [--slide 03] [--wa "0878-9407-2115"] [--web "www.digimong.id"] [--qr-src <real-qr.png>]
  (Ultra-Minimalist DEC-031: tanpa eyebrow, tanpa paragraf sub-teks, tanpa jam buka, tanpa link kedua.)`);
    process.exit(1);
  }

  if (!opts.out) {
    throw new Error('Parameter --out <path.png> wajib diisi.');
  }

  const { width, height } = getDimensions(opts.format);
  if (mode === 'stamp') {
    if (!opts.in) throw new Error('Parameter --in <raw.png> wajib diisi untuk mode stamp.');
    const html = buildStampHtml(opts);
    await renderHtmlToPng(html, opts.out, width, height);
  } else {
    const html = buildCtaHtml(opts);
    await renderHtmlToPng(html, opts.out, width, height);
  }
}

main().catch((err) => {
  console.error('[BRAND-FRAME ERROR]', err.message);
  process.exit(1);
});
