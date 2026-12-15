import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { findBrowserExecutable } from './browser.mjs';
import { buildDocument, buildMasthead, buildSlide, loadArtwork, prepareSlides } from './render-carousel.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const SPEC_PATH = path.join(ROOT, 'templates', 'example-carousel-v2.json');
const { slides } = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
const themes = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand', 'visual-tokens.json'), 'utf8')).colors;
const WIDTH = 1920;
const HEIGHT = 1180;
const THUMB_WIDTH = 312;
const scale = THUMB_WIDTH / 1080;
const examples = prepareSlides(slides);
const labels = {
  cover: 'Cover dengan cutout',
  statement: 'Statement',
  'before-after': 'Before / after',
  points: 'Checklist',
  'phone-demo': 'Simulasi HP',
  cta: 'CTA dan harga awal',
};

const body = `<main class="board">
  <div class="board-brand">${buildMasthead()}</div>
  <header class="board-title">
    <h1>Editorial Studio v2</h1>
    <p>Master reference untuk Feed & Carousel<br><strong>4:5 &nbsp;·&nbsp; 1080 × 1350 px</strong></p>
  </header>
  <div class="board-grid">
    <section class="board-panel">
      <h2>Anatomi kanvas</h2>
      <div class="blueprint">
        <div class="guides" aria-hidden="true"></div>
        <div class="measure measure-top">56 px</div>
        <div class="zone zone-mast">Logo + wordmark <span>Domain</span></div>
        <div class="measure measure-side">← 76 px &nbsp; / &nbsp; 76 px →</div>
        <div class="zone zone-content"><b>Area isi</b><span>Headline • bukti • aksi</span></div>
        <div class="zone zone-footer">01 / 06 <span>Geser →</span></div>
        <div class="measure measure-bottom">48 px</div>
      </div>
      <dl class="measurements">
        <div><dt>Masthead</dt><dd>Logo 32 × 32 px. Hairline 1,5 px.</dd></div>
        <div><dt>Isi</dt><dd>Fokus visual tunggal. Sisakan ruang napas minimal 30% pada checklist.</dd></div>
        <div><dt>Footer</dt><dd>Nomor slide. Petunjuk geser muncul selama masih ada slide berikutnya.</dd></div>
      </dl>
    </section>
    <section class="board-panel layout-panel">
      <h2>Komposisi dalam satu carousel</h2>
      <div class="examples">
        ${examples.map((slide, index) => `<figure class="example">
          <div class="thumbnail">${buildSlide(slide, index, examples.length, path.dirname(SPEC_PATH))}</div>
          <figcaption><strong>${labels[slide.type]}</strong><span>${slide.theme}</span></figcaption>
        </figure>`).join('')}
      </div>
    </section>
    <aside class="board-panel board-rules">
      <section>
        <h2>Tiga tema kanvas</h2>
        <div class="swatches">
          ${['selat', 'kunyit', 'kertas'].map((theme) => `<div class="swatch swatch-${theme}">
            <span>${theme}</span><code>${themes[theme]}</code>
          </div>`).join('')}
        </div>
      </section>
      <section>
        <h2>Hierarki baca</h2>
        <div class="type-sample"><b>1</b><div><strong>Headline</strong><p>Bricolage Grotesque 800</p></div></div>
        <div class="type-sample"><b>2</b><div><strong>Bukti dan penjelasan</strong><p>Plus Jakarta Sans</p></div></div>
        <div class="type-sample"><b>3</b><div><strong>Aksi dan navigasi</strong><p>CTA, nomor slide, petunjuk geser</p></div></div>
      </section>
      <section>
        <h2>Guardrails</h2>
        <ul>
          <li>Satu gagasan dan satu fokus visual per slide.</li>
          <li>Gunakan aset yang terkait dengan isi. Hindari foto founder.</li>
          <li>Pakai garis tipis dan aksen teks. Hilangkan badge, glow, partikel, dan blok stabilo.</li>
          <li>Tandai simulasi. Pakai harga dan bukti yang bisa diverifikasi.</li>
        </ul>
      </section>
    </aside>
  </div>
  <footer class="board-footer"><span>digimong.id &nbsp;·&nbsp; Panduan desain Feed</span><span>brand/feed-design-bible.md</span></footer>
</main>`;

const css = `
  .board {
    --top: 0px; --edge: 0px; --line: #a9b6b2; --fg: var(--ink); --secondary: var(--ink2);
    width: ${WIDTH}px; height: ${HEIGHT}px; padding: 44px 64px 32px;
    color: var(--ink); background: #e9ece7;
    display: flex; flex-direction: column;
  }
  .board-brand { position: relative; height: 55px; }
  .board-title {
    display: flex; justify-content: space-between; align-items: end;
    padding: 26px 0 29px;
  }
  .board-title h1 { font: 800 73px/.95 var(--display); letter-spacing: -.055em; }
  .board-title p { color: var(--ink2); text-align: right; font-size: 18px; line-height: 1.45; }
  .board-title strong { color: var(--selat); }
  .board-grid {
    display: grid; grid-template-columns: 368px 982px minmax(0, 1fr);
    gap: 26px; flex: 1;
  }
  .board-panel > h2, .board-rules h2 {
    font: 800 30px/1.1 var(--display); letter-spacing: -.035em; margin-bottom: 17px;
  }
  .board-panel { min-width: 0; }
  .blueprint {
    position: relative; width: 100%; aspect-ratio: 4 / 5;
    background: var(--kertas); border: 1.5px solid #a9b6b2; border-radius: 4px;
  }
  .guides {
    position: absolute; inset: 0 7.04%;
    border-inline: 1px dashed #80938d;
  }
  .measure, .zone { position: absolute; left: 7.04%; right: 7.04%; }
  .measure { color: var(--ink2); text-align: center; font-size: 13px; line-height: 1.15; font-weight: 700; }
  .measure-top { top: 7px; }
  .measure-side { top: 11.5%; }
  .measure-bottom { bottom: 4px; }
  .zone { font-size: 14px; font-weight: 800; }
  .zone-mast, .zone-footer { display: flex; align-items: center; justify-content: space-between; }
  .zone-mast { top: 4.15%; height: 28px; border-bottom: 1.5px solid #82958f; }
  .zone-content {
    top: 18%; bottom: 12%; display: grid; gap: 8px; place-content: center; text-align: center;
    color: var(--selat); background: #e4eee7; border: 1px dashed #82958f;
  }
  .zone-content b { font: 800 33px/1 var(--display); }
  .zone-content span { font-size: 16px; font-weight: 600; }
  .zone-footer { bottom: 3.55%; height: 24px; border-top: 1px solid #82958f; }
  .measurements { margin: 22px 0 0; display: grid; gap: 14px; }
  .measurements div { border-top: 1px solid #a9b6b2; padding-top: 12px; }
  .measurements dt { font: 800 22px/1 var(--display); margin-bottom: 4px; }
  .measurements dd { margin: 0; color: var(--ink2); font-size: 16px; line-height: 1.45; max-width: 320px; }
  .examples { display: grid; grid-template-columns: repeat(3, ${THUMB_WIDTH}px); gap: 17px 23px; }
  .thumbnail { width: ${THUMB_WIDTH}px; height: ${scale * 1350}px; overflow: hidden; outline: 1px solid #bcc8c1; }
  .thumbnail .slide { transform: scale(${scale}); transform-origin: top left; }
  .example figcaption {
    color: var(--ink2); display: flex; align-items: baseline; justify-content: space-between;
    gap: 8px; padding-top: 7px; font-size: 15px; line-height: 1.25;
  }
  .example figcaption strong { color: var(--ink); font-weight: 800; }
  .example figcaption span, .swatch span { text-transform: capitalize; }
  .board-rules { display: flex; flex-direction: column; gap: 23px; }
  .board-rules section + section { border-top: 1px solid #a9b6b2; padding-top: 19px; }
  .swatches { display: grid; gap: 8px; }
  .swatch {
    display: flex; justify-content: space-between; align-items: baseline;
    border: 1px solid #a9b6b2; border-radius: 6px; padding: 13px 15px; font-size: 17px; font-weight: 800;
  }
  .swatch code { font-size: 14px; font-weight: 500; }
  .swatch-selat { background: var(--selat); color: var(--foam); }
  .swatch-kunyit { background: var(--kunyit); }
  .swatch-kertas { background: var(--kertas); }
  .type-sample { display: grid; grid-template-columns: 26px 1fr; gap: 10px; margin-top: 13px; }
  .type-sample b { font: 800 22px/1 var(--display); color: var(--kunyitDeep); }
  .type-sample strong { font: 800 22px/1 var(--display); }
  .type-sample p { color: var(--ink2); font-size: 15px; margin-top: 4px; }
  .board-rules ul { display: grid; gap: 10px; padding-left: 18px; font-size: 16px; line-height: 1.42; }
  .board-rules li::marker { color: var(--kunyitDeep); }
  .board-footer {
    display: flex; justify-content: space-between; align-items: center; margin-top: 15px;
    padding-top: 12px; border-top: 1px solid #a9b6b2; color: var(--ink2);
    font-size: 15px; font-weight: 700;
  }
`;

async function main() {
  const browser = await chromium.launch({ executablePath: findBrowserExecutable(), headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
    await loadArtwork(page, buildDocument(body, { title: 'Editorial Studio v2 · digimong.id', extraCss: css }));
    const outPath = path.join(ROOT, 'brand', 'feed-design-reference.png');
    await page.screenshot({ path: outPath });
    console.log(`[OK] Rendered ${outPath} (${WIDTH}x${HEIGHT})`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
