import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { findBrowserExecutable } from './browser.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const TOKENS = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand', 'visual-tokens.json'), 'utf8'));
const LOGO = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(ROOT, 'brand', 'logo-icon.svg')).toString('base64');
const { name: BRAND, domain: DOMAIN } = TOKENS.brand;

export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function format(text = '') {
  return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, '<span class="hl">$1</span>');
}

function image(source, baseDir, className, alt = '') {
  if (!source) return '';
  let src = source;
  if (!/^(https?:\/\/|data:image\/)/i.test(source)) {
    const file = path.resolve(baseDir, source);
    const ext = path.extname(file).slice(1).toLowerCase();
    const mime = { jpg: 'jpeg', svg: 'svg+xml' }[ext] || ext || 'png';
    src = 'data:image/' + mime + ';base64,' + fs.readFileSync(file).toString('base64');
  }
  return `<img class="${className}" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">`;
}

const number = (value) => String(value).padStart(2, '0');

export function buildMasthead() {
  const [word, tld] = BRAND.split('.');
  return `
    <header class="masthead">
      <div class="brand-mark">
        <img class="brand-icon" src="${LOGO}" alt="">
        <span class="wordmark">${word}<span>.</span>${tld}</span>
      </div>
      <span class="brand-domain">${DOMAIN}</span>
    </header>`;
}

function heading(slide, size, tag = 'h2') {
  return `<div class="heading">
    ${slide.eyebrow ? `<p class="eyebrow">${escapeHtml(slide.eyebrow)}</p>` : ''}
    <${tag} class="display ${size}">${format(slide.headline)}</${tag}>
    ${slide.subheadline ? `<p class="lead">${format(slide.subheadline)}</p>` : ''}
  </div>`;
}

function poster(slide, hero) {
  const isCover = slide.type === 'cover';
  const sticker = isCover && slide.stickerLabel
    ? `<span class="sticker">${escapeHtml(slide.stickerLabel)}</span>` : '';
  return `<div class="poster${hero ? ' has-hero' : ''}">
    ${heading(slide, 'xl', isCover ? 'h1' : 'h2')}
    ${hero || sticker ? `<div class="poster-art">${hero}${sticker}</div>` : ''}
  </div>`;
}

function list(items, mark, className = '') {
  if (!items?.length) return '';
  return `<ul class="copy-list ${className}">${items.map((item) =>
    `<li><span class="list-mark" aria-hidden="true">${mark}</span><span>${format(item)}</span></li>`).join('')}</ul>`;
}

function numberedItems(items = [], offset = 0) {
  return items.map((item, index) => {
    const { badge, title, desc } = typeof item === 'string' ? { title: item } : item;
    return `<li class="numbered-item">
      <span class="item-number">${escapeHtml(badge || number(offset + index + 1))}</span>
      <div><h3>${format(title)}</h3>${desc ? `<p>${format(desc)}</p>` : ''}</div>
    </li>`;
  }).join('');
}

function comparePanel(side = {}, direction) {
  const before = direction === 'before';
  return `<section class="compare-panel ${direction}">
    <p class="compare-label">${escapeHtml(side.tag || (before ? 'Website pajangan' : 'Website yang kerja'))}</p>
    ${side.title ? `<h3>${format(side.title)}</h3>` : ''}
    ${list(side.points, before ? '−' : '✓')}
  </section>`;
}

function phoneDemo(slide, baseDir, hero) {
  const phone = slide.phone || {};
  const screenshot = image(phone.screenshot, baseDir, 'screen-img', phone.screenshotAlt);
  const bubble = phone.waBubble || slide.waBubble;
  const chat = bubble ? `<div class="wa-bubble">
    <p class="wa-label">${escapeHtml(phone.waLabel || 'Contoh pesan WhatsApp')}</p>
    <p>${escapeHtml(bubble)}</p>
  </div>` : '';
  return `<div class="phone-layout">
    <div class="phone-copy">
      ${heading(slide, 'md')}
      ${list(slide.bullets, '✓', 'phone-bullets')}
      ${hero}
    </div>
    <div class="device-stage">
      <div class="phone-frame">
        <div class="phone-camera" aria-hidden="true"></div>
        <div class="phone-screen">
          ${screenshot || `<div class="sim-page">
            <div class="sim-top"><span>${escapeHtml(phone.url || 'bisnis-anda.id')}</span>
              ${phone.badge ? `<span>${escapeHtml(phone.badge)}</span>` : ''}
            </div>
            <div class="sim-hero">
              <h3>${format(phone.heroTitle || 'Tawaran yang langsung terbaca')}</h3>
              <p>${escapeHtml(phone.heroSub || 'Pengunjung bisa melihat layanan, harga, dan cara pesan.')}</p>
              <div class="sim-button">${escapeHtml(phone.ctaLabel || 'Konsultasi via WhatsApp')}</div>
            </div>
            ${chat}
          </div>`}
        </div>
      </div>
      ${screenshot && chat ? `<div class="device-chat">${chat}</div>` : ''}
    </div>
  </div>`;
}

function priceList(packages = []) {
  if (!packages.length) return '';
  return `<div class="price-list">
    ${packages.map((entry) => `<section class="price-item">
      <h3>${format(entry.title)}</h3>
      <p class="price">${format(entry.price)}</p>
      ${entry.desc ? `<p>${format(entry.desc)}</p>` : ''}
      ${list(entry.points, '•')}
    </section>`).join('')}
  </div>`;
}

function cta(slide, hero) {
  const title = slide.headline || 'Cek simulasi tampilan HP';
  const note = slide.ctaNote ?? 'Diskusi langsung dengan saya, Jihat.';
  return `<div class="cta-layout${hero ? ' has-hero' : ''}">
    <div class="cta-copy">
      ${heading({ ...slide, headline: title }, 'xl')}
      ${priceList(slide.packages)}
      <div class="cta-action">
        <span class="cta-button">${escapeHtml(slide.ctaButton || DOMAIN)}<span aria-hidden="true">↗</span></span>
        ${note ? `<p>${escapeHtml(note)}</p>` : ''}
      </div>
    </div>
    ${hero}
  </div>`;
}

const layouts = {
  cover: poster,
  statement: poster,
  points: (slide) => `
    ${heading(slide, 'lg')}
    <ol class="numbered-list">${numberedItems(slide.items, slide.itemOffset)}</ol>`,
  checklist: (slide) => layouts.points(slide),
  'before-after': (slide, hero) => `
    <div class="compare-intro${hero ? ' has-hero' : ''}">${heading(slide, 'lg')}${hero}</div>
    <div class="compare-grid">${comparePanel(slide.before, 'before')}${comparePanel(slide.after, 'after')}</div>`,
  'phone-demo': (slide, hero, baseDir) => phoneDemo(slide, baseDir, hero),
  'editorial-photo': (slide, hero, baseDir) => `
    ${heading(slide, 'lg')}
    <figure class="photo-figure">
      ${image(slide.photo, baseDir, 'editorial-photo', slide.photoAlt)}
      ${slide.caption || slide.callout ? `<figcaption>
        ${slide.callout ? `<strong>${format(slide.callout)}</strong>` : ''}
        ${slide.caption ? `<span>${format(slide.caption)}</span>` : ''}
      </figcaption>` : ''}
    </figure>`,
  'process-steps': (slide) => `
    ${heading(slide, 'lg')}
    <ol class="numbered-list steps-grid">${numberedItems(slide.steps || slide.items)}</ol>`,
  'pricing-card': (slide) => `${heading(slide, 'lg')}${priceList(slide.packages || slide.items)}`,
  'image-overlay': (slide) => heading(slide, 'lg'),
  cta,
};

export function prepareSlides(slides) {
  return slides.flatMap((slide) => {
    const type = slide.type || 'points';
    const items = slide.items || [];
    if ((type !== 'points' && type !== 'checklist') || items.length <= 3) return [slide];
    return Array.from({ length: Math.ceil(items.length / 3) }, (_, page) => {
      const itemOffset = page * 3;
      return { ...slide, items: items.slice(itemOffset, itemOffset + 3), itemOffset };
    });
  });
}

export function buildSlide(slide, index, total, baseDir, formatKey = 'feedPortrait') {
  const type = slide.type || 'points';
  const darkDefault = ['cover', 'statement', 'cta', 'image-overlay'].includes(type);
  const theme = slide.theme || (darkDefault ? 'selat' : 'kertas');
  if (!Object.hasOwn(layouts, type)) throw new Error(`Tipe slide tidak dikenal: ${type}`);
  if (!['kertas', 'selat', 'kunyit'].includes(theme)) throw new Error(`Tema slide tidak dikenal: ${theme}`);
  const bg = image(slide.backgroundImage, baseDir, 'bg-photo');
  const hero = image(slide.heroImage, baseDir, 'hero-image', slide.heroAlt);
  const wantsHint = slide.swipeHint !== false && index + 1 < total;
  const hint = typeof slide.swipeHint === 'string' ? slide.swipeHint : 'Geser →';
  const footer = total > 1 || slide.footerLeft || slide.footerRight
    ? `<footer class="slide-footer">
        <span>${total > 1 ? `${number(index + 1)} / ${number(total)}` : ''}</span>
        ${slide.footerLeft ? `<span class="footer-note">${escapeHtml(slide.footerLeft)}</span>` : ''}
        <span>${escapeHtml(slide.footerRight || (wantsHint ? hint : ''))}</span>
      </footer>` : '';
  return `<article class="slide theme-${theme} type-${type} ${formatKey === 'feedSquare' ? 'square' : 'portrait'}${bg ? ' has-background' : ''}">
    ${bg}
    ${buildMasthead()}
    <div class="slide-body"><div class="composition">${layouts[type](slide, hero, baseDir)}</div></div>
    ${footer}
  </article>`;
}

const fontCss = TOKENS.typography.display.googleFontsImport;
export function buildDocument(body, { title = BRAND, extraCss = '' } = {}) {
  const palette = Object.entries(TOKENS.colors).map(([key, value]) => `--${key}: ${value};`).join('\n');
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="${fontCss}" rel="stylesheet">
  <style>
    :root {
      ${palette}
      --display: '${TOKENS.typography.display.family}', ${TOKENS.typography.display.fallback};
      --body: '${TOKENS.typography.body.family}', ${TOKENS.typography.body.fallback};
    }
    ${SLIDE_CSS}
    ${extraCss}
  </style>
</head>
<body>${body}</body>
</html>`;
}

const SLIDE_CSS = `
  * { box-sizing: border-box; }
  body, h1, h2, h3, p, figure, ol, ul { margin: 0; }
  body { font-family: var(--body); -webkit-font-smoothing: antialiased; }
  .slide {
    --bg: var(--kertas);
    --fg: var(--ink);
    --secondary: var(--ink2);
    --accent: var(--kunyitDeep);
    --line: #a9b6b2;
    --edge: 76px;
    --top: 56px;
    --bottom: 48px;
    --body-top: 162px;
    --body-bottom: 108px;
    --display-xl: 104px;
    --display-lg: 76px;
    --display-md: 66px;
    --lead-size: 36px;
    position: relative;
    isolation: isolate;
    width: 1080px;
    height: 1350px;
    overflow: hidden;
    background: var(--bg);
    color: var(--fg);
    overflow-wrap: anywhere;
  }
  .theme-selat {
    --bg: var(--selat);
    --fg: var(--foam);
    --secondary: var(--foam2);
    --accent: var(--kunyit);
    --line: #517074;
  }
  .theme-kunyit {
    --bg: var(--kunyit);
    --fg: var(--ink);
    --secondary: #3a2f15;
    --accent: var(--selat);
    --line: #856615;
  }
  .square {
    --body-top: 146px;
    --body-bottom: 94px;
    --display-xl: 81px;
    --display-lg: 63px;
    --display-md: 56px;
    --lead-size: 30px;
    height: 1080px;
  }
  .bg-photo, .has-background::after { position: absolute; inset: 0; z-index: -1; }
  .bg-photo { width: 100%; height: 100%; object-fit: cover; }
  .has-background::after {
    content: '';
    background: linear-gradient(color-mix(in srgb, var(--bg) 96%, transparent), color-mix(in srgb, var(--bg) 87%, transparent) 65%, var(--bg));
  }
  .type-image-overlay::after {
    background: linear-gradient(var(--bg), transparent 38%, color-mix(in srgb, var(--bg) 94%, transparent) 79%, var(--bg));
  }
  .masthead {
    position: absolute; top: var(--top); left: var(--edge); right: var(--edge);
    display: flex; align-items: center; justify-content: space-between; gap: 24px;
    padding-bottom: 22px;
  }
  .masthead::after {
    content: ''; position: absolute; inset: auto 0 0;
    height: 1.5px; background: var(--line);
  }
  .brand-mark { display: flex; align-items: center; gap: 13px; }
  .brand-icon { display: block; width: 32px; height: 32px; }
  .theme-selat .brand-icon { outline: 1px solid var(--line); border-radius: 7px; }
  .wordmark {
    font: 800 32px/1 var(--display);
    letter-spacing: -.045em;
    color: var(--fg);
  }
  .wordmark span { color: var(--kunyit); }
  .theme-kunyit .wordmark span, .theme-kertas .wordmark span {
    -webkit-text-stroke: 2.5px var(--selat);
    paint-order: stroke fill;
  }
  .brand-domain { font-size: 22px; font-weight: 700; color: var(--fg); }
  .slide-body {
    position: absolute; inset: var(--body-top) var(--edge) var(--body-bottom);
    display: grid; align-items: center;
  }
  .composition { min-width: 0; display: grid; gap: 48px; }
  .square .composition { gap: 30px; }
  .type-image-overlay .slide-body { align-items: end; }
  .slide-footer {
    position: absolute; left: var(--edge); right: var(--edge); bottom: var(--bottom);
    color: var(--secondary); border-top: 1px solid var(--line);
    display: flex; justify-content: space-between; align-items: baseline; gap: 20px;
    padding-top: 15px; font-size: 20px; font-weight: 600; letter-spacing: .025em;
    font-variant-numeric: tabular-nums;
  }
  .footer-note { text-align: center; }
  .display {
    font-family: var(--display); font-weight: 800; letter-spacing: -.052em; line-height: .99;
    white-space: pre-line;
  }
  .display.xl { font-size: var(--display-xl); }
  .display.lg { font-size: var(--display-lg); }
  .display.md { font-size: var(--display-md); }
  .eyebrow {
    font-size: 22px; line-height: 1.25; font-weight: 800; letter-spacing: .085em;
    text-transform: uppercase; color: var(--accent); margin-bottom: 24px;
  }
  .lead { max-width: 770px; margin-top: 28px; font-size: var(--lead-size); line-height: 1.36; color: var(--secondary); }
  .hl { color: var(--accent); }
  .theme-kunyit .hl { text-decoration: underline; text-underline-offset: .14em; text-decoration-thickness: .045em; }
  .hero-image {
    display: block; width: 100%; min-width: 0; min-height: 0; object-fit: contain;
    filter: drop-shadow(3px 18px 17px #06191b38);
  }
  .poster { display: grid; align-items: center; gap: 28px; }
  .type-cover .poster.has-hero .display { max-width: 905px; }
  .type-cover .poster-art {
    position: relative; display: flex; align-items: center; justify-content: flex-end; min-height: 65px;
  }
  .type-cover .poster-art .hero-image { width: 68%; height: 470px; object-position: right center; }
  .type-cover .has-hero .sticker { position: absolute; left: 0; top: 46%; max-width: 34%; }
  .sticker {
    margin-right: auto; padding: 16px 20px; border: 1.5px solid var(--line); border-radius: 5px;
    color: var(--fg); font-size: 25px; font-weight: 800; line-height: 1.15;
    transform: rotate(-4deg); background: var(--bg);
  }
  .type-statement .poster.has-hero { grid-template-columns: 1.12fr .88fr; gap: 16px; }
  .type-statement .poster.has-hero .display { font-size: min(var(--display-xl), 92px); }
  .type-statement .hero-image { height: 680px; object-position: center; }
  .square.type-statement .hero-image { height: 490px; }
  .square.type-cover .poster-art .hero-image { height: 335px; }

  .numbered-list { display: grid; gap: 14px; list-style: none; padding: 0; }
  .numbered-item {
    display: grid; grid-template-columns: 60px minmax(0, 1fr); gap: 24px;
    align-items: baseline; padding: 22px 26px; border: 1.5px solid var(--line); border-radius: 13px;
  }
  .item-number { font: 800 28px/1 var(--display); color: var(--accent); }
  .numbered-item h3, .price-item h3 { font: 800 37px/1.08 var(--display); letter-spacing: -.025em; }
  .numbered-item p, .price-item > p:not(.price) { margin-top: 7px; color: var(--secondary); font-size: 27px; line-height: 1.34; }
  .steps-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
  .steps-grid .numbered-item { grid-template-columns: 1fr; gap: 16px; min-height: 160px; align-content: start; }

  .compare-intro.has-hero { display: grid; grid-template-columns: 1fr 235px; gap: 34px; align-items: center; }
  .compare-intro .hero-image { height: 240px; }
  .square .compare-intro .hero-image { height: 166px; }
  .compare-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
  .compare-panel {
    --fg: var(--ink); --accent: #85321f; --secondary: var(--ink2);
    min-width: 0; color: var(--fg); background: var(--sunk);
    border: 1.5px solid #acb7b3; border-radius: 14px; padding: 30px;
  }
  .compare-panel.after { --fg: var(--foam); --accent: var(--kunyit); --secondary: var(--foam); background: var(--selat); border-color: #517074; }
  .compare-label { color: var(--accent); font-weight: 800; font-size: 21px; line-height: 1.23; letter-spacing: .06em; text-transform: uppercase; }
  .compare-panel h3 { margin-top: 16px; font: 800 44px/1.04 var(--display); letter-spacing: -.033em; }
  .copy-list { list-style: none; padding: 0; display: grid; gap: 14px; font-size: 28px; line-height: 1.25; }
  .compare-panel .copy-list { margin-top: 24px; padding-top: 22px; border-top: 1px solid color-mix(in srgb, var(--fg) 28%, transparent); }
  .copy-list li { display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 12px; }
  .list-mark { color: var(--accent); font-weight: 800; }

  .phone-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, .96fr); gap: 36px; align-items: center; }
  .phone-bullets { margin-top: 32px; font-size: 27px; }
  .phone-copy .hero-image { width: 78%; height: 390px; margin-top: 22px; object-position: left center; }
  .device-stage { position: relative; min-width: 0; justify-self: end; width: 100%; max-width: 416px; }
  .phone-frame {
    width: 100%; height: 830px; position: relative; overflow: hidden;
    padding: 10px; border: 2px solid #77888a; border-radius: 60px; background: #111819;
    box-shadow: 0 24px 40px #06141652;
  }
  .phone-camera {
    position: absolute; z-index: 1; top: 24px; left: 50%; transform: translateX(-50%);
    width: 88px; height: 22px; border-radius: 999px; background: #10191b;
  }
  .phone-screen {
    width: 100%; height: 100%; overflow: hidden; border-radius: 48px;
    color: var(--ink); background: var(--kertas);
  }
  .screen-img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; }
  .sim-page { padding: 54px 22px 26px; }
  .sim-top {
    display: flex; align-items: baseline; justify-content: space-between; gap: 12px;
    color: var(--ink2); font-size: 18px; font-weight: 700; padding: 0 0 15px; border-bottom: 1px solid #a9b6b2;
  }
  .sim-hero { --accent: var(--kunyit); margin-top: 20px; padding: 24px; border-radius: 14px; background: var(--selat); color: var(--foam); }
  .sim-hero h3 { font: 800 38px/1.03 var(--display); letter-spacing: -.03em; }
  .sim-hero p { margin-top: 14px; font-size: 24px; line-height: 1.29; color: var(--foam); }
  .sim-button { margin-top: 22px; padding: 13px 10px; border-radius: 7px; text-align: center; background: var(--kunyit); color: var(--ink); font-size: 20px; font-weight: 800; }
  .wa-bubble {
    margin-top: 22px; padding: 17px 19px; border: 1px solid #a6c8b5;
    border-radius: 13px 13px 13px 3px; background: var(--okSoft); color: var(--ink);
    font-size: 23px; line-height: 1.32;
  }
  .wa-label { color: #1c653f; margin-bottom: 5px; font-weight: 800; font-size: 18px; }
  .device-chat { position: absolute; left: 18px; right: 18px; bottom: 36px; }
  .square .phone-frame { height: 710px; }
  .square .phone-copy .hero-image { height: 260px; }
  .square .sim-hero h3 { font-size: 32px; }
  .square .sim-hero p, .square .wa-bubble { font-size: 20px; }

  .editorial-photo { display: block; width: 100%; object-fit: cover; height: 555px; border-radius: 18px; }
  .square .editorial-photo { height: 380px; }
  .photo-figure figcaption {
    margin-top: 20px; padding-top: 18px; border-top: 1px solid var(--line);
    color: var(--secondary); display: grid; gap: 8px; font-size: 27px; line-height: 1.35;
  }
  .photo-figure strong { color: var(--fg); font: 800 35px/1.15 var(--display); }

  .price-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px; }
  .price-item { border-block-start: 1.5px solid var(--line); padding: 22px 0 4px; min-width: 0; }
  .price-item .price { margin-top: 8px; font: 800 40px/1.1 var(--display); color: var(--accent); }
  .price-item .copy-list { margin-top: 16px; }
  .cta-layout.has-hero { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, .66fr); gap: 32px; align-items: center; }
  .cta-layout .hero-image { height: 540px; }
  .cta-layout.has-hero .display { font-size: var(--display-lg); }
  .cta-layout .price-list { margin-top: 50px; }
  .cta-layout.has-hero .price-list { grid-template-columns: 1fr; }
  .cta-action { display: grid; justify-items: start; gap: 17px; margin-top: 46px; }
  .cta-button {
    display: inline-flex; gap: 30px; align-items: center; border-radius: 9px;
    background: var(--selat); color: var(--foam); padding: 19px 24px;
    font: 800 33px/1.1 var(--display); letter-spacing: -.02em;
  }
  .theme-selat .cta-button { background: var(--kunyit); color: var(--ink); }
  .cta-action p { color: var(--secondary); font-size: 25px; line-height: 1.3; }
`;

export async function loadArtwork(page, html) {
  await page.setContent(html, { waitUntil: 'load' });
  const families = [TOKENS.typography.display.family, TOKENS.typography.body.family];
  await page.evaluate(async (requiredFonts) => {
    await document.fonts.ready;
    const loadedFonts = new Set([...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family));
    const missingFonts = requiredFonts.filter((family) => !loadedFonts.has(family));
    if (missingFonts.length) throw new Error(`Font brand gagal dimuat: ${missingFonts.join(', ')}`);
    await Promise.all(Array.from(document.images, async (img) => {
      try {
        await img.decode();
      } catch {
        const src = img.getAttribute('src') || '';
        throw new Error(`Gambar gagal dimuat: ${img.className} ${src.startsWith('data:') ? '(data URI)' : src}`);
      }
    }));
  }, families);
}

function writePreview(outDir, spec, slides, width, height) {
  const title = escapeHtml(spec.title || BRAND);
  const cards = slides.map((slide, index) => {
    const numberLabel = number(index + 1);
    const fileName = `slide-${numberLabel}.png`;
    const alt = escapeHtml((slide.headline || `Slide ${numberLabel}`).replaceAll('**', '').replace(/\s+/g, ' '));
    return `<figure><a href="./${fileName}"><img src="./${fileName}" alt="${alt}" width="${width}" height="${height}"></a><figcaption>${numberLabel} / ${number(slides.length)}</figcaption></figure>`;
  }).join('\n');
  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title>
  <style>
    body { margin: 0 auto; max-width: 1550px; padding: 32px; background: #f5f6f3; color: #10191b; font: 16px system-ui, sans-serif; }
    h1 { margin: 0 0 24px; font-size: clamp(22px, 3vw, 34px); }
    main { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 270px), 1fr)); gap: 28px; }
    figure { margin: 0; } img { display: block; width: 100%; height: auto; }
    figcaption { margin-top: 8px; font-variant-numeric: tabular-nums; }
  </style>
</head>
<body><h1>${title}</h1><main>${cards}</main></body>
</html>`;
  for (const fileName of ['preview-grid.html', 'preview-carousel.html']) {
    const output = path.join(outDir, fileName);
    fs.writeFileSync(output, html, 'utf8');
    console.log(`[OK] Preview: ${output}`);
  }
}

async function main() {
  const input = process.argv[2];
  if (!input) throw new Error('Usage: npm run render:carousel -- <path/to/carousel.json>');

  const specPath = path.resolve(input);
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  if (!Array.isArray(spec.slides) || !spec.slides.length) {
    throw new Error('carousel.json must contain a non-empty "slides" array.');
  }
  const baseDir = path.dirname(specPath);
  const outDir = path.resolve(baseDir, spec.outputDir || 'assets');
  const formatKey = spec.format === 'square' ? 'feedSquare' : 'feedPortrait';
  const { width, height } = TOKENS.formats[formatKey];
  const slides = prepareSlides(spec.slides);
  const rendered = [];
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({ executablePath: findBrowserExecutable(), headless: true });
  try {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    for (const [index, slide] of slides.entries()) {
      const n = number(index + 1);
      await loadArtwork(page, buildDocument(buildSlide(slide, index, slides.length, baseDir, formatKey)));
      const overflowing = await page.evaluate(() => {
        const body = document.querySelector('.slide-body').getBoundingClientRect();
        const composition = document.querySelector('.composition').getBoundingClientRect();
        const screen = document.querySelector('.phone-screen');
        return composition.top < body.top - 1 || composition.bottom > body.bottom + 1
          || (screen && screen.scrollHeight > screen.clientHeight + 1);
      });
      if (overflowing) throw new Error(`Slide ${n} melampaui area isi. Persingkat teks atau pecah layout ke slide lain.`);
      const output = path.join(outDir, `slide-${n}.png`);
      rendered.push({ output, png: await page.screenshot({ type: 'png' }) });
    }
  } finally {
    await browser.close();
  }
  for (const { output, png } of rendered) {
    fs.writeFileSync(output, png);
    console.log(`[OK] Rendered ${output} (${width}x${height})`);
  }
  writePreview(outDir, spec, slides, width, height);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
