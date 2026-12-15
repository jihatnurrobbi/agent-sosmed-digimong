import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { findBrowserExecutable } from './browser.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const LOGO_SVG = fs.readFileSync(path.join(ROOT, 'brand', 'logo-icon.svg'), 'utf8');
const LOGO_URI = `data:image/svg+xml;base64,${Buffer.from(LOGO_SVG).toString('base64')}`;

function imgUri(relPath) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) return '';
  return `data:image/png;base64,${fs.readFileSync(abs).toString('base64')}`;
}

const ASSET_SLEEP = imgUri('reels-studio/public/assets/demo-v2/sleeping-brochure.png');
const ASSET_PHONE_CHAR = imgUri('reels-studio/public/assets/demo-v2/character-phone.png');
const ASSET_FUNNEL = imgUri('reels-studio/public/assets/demo-v2/leaking-funnel.png');
const ASSET_HAPPY_CHAR = imgUri('reels-studio/public/assets/demo-v2/character-happy.png');

const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1920px;
    height: 1180px;
    background: #ebede9;
    font-family: 'Plus Jakarta Sans', sans-serif;
    color: #10191b;
    padding: 46px 56px;
    -webkit-font-smoothing: antialiased;
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    padding-bottom: 22px;
    border-bottom: 2px solid #d5d9d2;
    margin-bottom: 30px;
  }
  .brand-row { display: flex; align-items: center; gap: 14px; margin-bottom: 6px; }
  .brand-row img { width: 34px; height: 34px; border-radius: 7px; }
  .brand-word { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 28px; letter-spacing: -0.05em; }
  .brand-word span { color: #f4b400; }
  h1 { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 38px; letter-spacing: -0.03em; line-height: 1.06; }
  .meta { text-align: right; color: #5b6669; font-size: 15px; font-weight: 600; line-height: 1.5; }
  .meta b { color: #0d2b30; }

  .grid {
    display: grid;
    grid-template-columns: 390px 1fr;
    gap: 36px;
    height: 940px;
  }

  /* LEFT: ANATOMY BLUEPRINT */
  .card {
    background: #ffffff;
    border: 1.5px solid #dfe2dd;
    border-radius: 22px;
    padding: 24px 26px;
  }
  .card-title {
    font-family: 'Bricolage Grotesque', sans-serif;
    font-weight: 800;
    font-size: 20px;
    margin-bottom: 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .pill {
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 4px 10px;
    border-radius: 999px;
    background: #0d2b30;
    color: #f4b400;
  }

  .frame-demo {
    width: 336px;
    height: 598px;
    background: #f5f6f3;
    border: 2px solid #0d2b30;
    border-radius: 26px;
    position: relative;
    overflow: hidden;
    margin: 0 auto 18px auto;
  }
  .z-top { height: 56px; background: repeating-linear-gradient(-45deg, rgba(179,58,39,0.08), rgba(179,58,39,0.08) 6px, transparent 6px, transparent 12px); border-bottom: 1px dashed #b33a27; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 800; color: #b33a27; }
  .z-mast {
    margin: 6px 24px 0 24px;
    padding-bottom: 7px;
    border-bottom: 1px solid rgba(16,25,27,0.14);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .z-mast-l { display: flex; align-items: center; gap: 6px; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 12px; }
  .z-mast-l img { width: 14px; height: 14px; border-radius: 3px; }
  .z-mast-r { font-size: 9px; font-weight: 600; color: #5b6669; }
  .z-head { margin: 14px 24px 10px 24px; padding: 10px 12px; border: 1.5px dashed #8a6100; border-radius: 10px; background: rgba(244,180,0,0.08); }
  .z-head .t { font-size: 9px; font-weight: 800; color: #8a6100; letter-spacing: 0.08em; }
  .z-head .h { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 16px; line-height: 1.15; margin-top: 3px; }
  .z-stage {
    margin: 10px 24px;
    height: 256px;
    border: 1.5px solid #0d2b30;
    border-radius: 14px;
    background: #0d2b30;
    color: #eaf3f1;
    padding: 14px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 8px;
  }
  .z-stage img { width: 120px; height: 120px; object-fit: contain; }
  .z-stage .st { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 14px; color: #f4b400; }
  .z-stage .sd { font-size: 10px; color: #a9c2c2; line-height: 1.35; }
  .z-bot {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 168px;
    background: repeating-linear-gradient(-45deg, rgba(179,58,39,0.08), rgba(179,58,39,0.08) 6px, transparent 6px, transparent 12px);
    border-top: 1px dashed #b33a27;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 16px;
    font-size: 10px;
    font-weight: 800;
    color: #b33a27;
    line-height: 1.45;
  }

  .lock-list { list-style: none; display: flex; flex-direction: column; gap: 7px; font-size: 13px; color: #3e4a4d; line-height: 1.4; }
  .lock-list b { color: #10191b; }

  /* RIGHT: CREATIVE STORYTELLING PALETTE */
  .right-col { display: flex; flex-direction: column; gap: 22px; }

  .scenes-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }
  .mini-reel {
    border-radius: 18px;
    overflow: hidden;
    border: 1.5px solid #d5d9d2;
    height: 495px;
    display: flex;
    flex-direction: column;
    position: relative;
  }
  .mr-top {
    padding: 14px 16px 8px 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 10px;
    font-weight: 800;
    border-bottom: 1px solid rgba(255,255,255,0.14);
  }
  .mr-light .mr-top { border-color: rgba(16,25,27,0.1); }
  .mr-kunyit .mr-top { border-color: rgba(13,43,48,0.16); }
  .mr-body { flex: 1; padding: 14px 16px; display: flex; flex-direction: column; justify-content: space-between; }
  .mr-tag { font-size: 10px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; opacity: 0.85; }
  .mr-h { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 20px; line-height: 1.12; margin-top: 4px; }
  .mr-art { flex: 1; display: flex; align-items: center; justify-content: center; padding: 8px 0; }
  .mr-art img { max-width: 185px; max-height: 195px; object-fit: contain; filter: drop-shadow(0 12px 16px rgba(0,0,0,0.22)); }
  .mr-foot {
    padding: 10px 14px;
    background: rgba(0,0,0,0.16);
    font-size: 11px;
    font-weight: 700;
    display: flex;
    justify-content: space-between;
  }
  .mr-light .mr-foot { background: #eceeea; color: #10191b; }
  .mr-kunyit .mr-foot { background: rgba(13,43,48,0.14); color: #0d2b30; }

  .bottom-grid {
    display: grid;
    grid-template-columns: 1.25fr 1fr;
    gap: 22px;
    flex: 1;
  }
  .trans-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 8px; }
  .trans-chip {
    background: #f5f6f3;
    border: 1.5px solid #dfe2dd;
    border-radius: 12px;
    padding: 12px 13px;
  }
  .trans-chip .n { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 14px; color: #0d2b30; margin-bottom: 3px; }
  .trans-chip .d { font-size: 12px; color: #5b6669; line-height: 1.35; }

  .rules-box { display: flex; flex-direction: column; gap: 10px; margin-top: 6px; }
  .rule-item {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    font-size: 13px;
    line-height: 1.4;
    color: #3e4a4d;
  }
  .dot-ok { width: 20px; height: 20px; border-radius: 6px; background: #ddf1e5; color: #1f7a4d; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 12px; }
  .dot-no { width: 20px; height: 20px; border-radius: 6px; background: #f9e1dc; color: #b33a27; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 12px; }
</style>
</head>
<body>
  <div class="top">
    <div>
      <div class="brand-row">
        <img src="${LOGO_URI}" />
        <div class="brand-word">digimong<span>.</span>id</div>
      </div>
      <h1>Master Video Design Reference v2 — Creative Motion Director System</h1>
    </div>
    <div class="meta">
      <b>Format:</b> 1080 × 1920 (9:16 · 30fps · Remotion + Cutout 3D Assets)<br />
      <b>Prinsip:</b> Identitas &amp; hierarki terkunci · Visual &amp; transisi bebas kreatif sesuai VO (Anti-Monoton &amp; 0% AI Slop)
    </div>
  </div>

  <div class="grid">
    <!-- LEFT: LOCKED BRAND ANCHOR -->
    <div class="card">
      <div class="card-title">
        <span>1. Kerangka Terkunci</span>
        <span class="pill">LOCKED DNA</span>
      </div>
      <div class="frame-demo">
        <div class="z-top">TOP DEAD ZONE (y: 0–180)</div>
        <div class="z-mast">
          <div class="z-mast-l"><img src="${LOGO_URI}" /><span>digimong<b style="color:#f4b400">.</b>id</span></div>
          <div class="z-mast-r">www.digimong.id</div>
        </div>
        <div class="z-head">
          <div class="t">LEVEL 1 · EYE ANCHOR (y: 300–520)</div>
          <div class="h">Headline 6–10 kata yang langsung nempel ke VO</div>
        </div>
        <div class="z-stage">
          <img src="${ASSET_SLEEP}" />
          <div class="st">LEVEL 2 · CREATIVE STAGE (y: 550–1360)</div>
          <div class="sd">100% BEBAS KREATIF PER TOPIK:<br/>Karakter 3D cutout, split-wipe, camera ride, 3D phone pop-out, poster full-bleed!</div>
        </div>
        <div class="z-bot">BOTTOM SAFE BUFFER (y: 1380–1920)<br/>Bebas tabrakan caption &amp; tombol IG/FB</div>
      </div>
      <ul class="lock-list">
        <li><b>Masthead Adaptif:</b> HANYA logo <b>digimong.id</b> + <b>www.digimong.id</b>, otomatis kontras di 3 kanvas (Kertas / Selat / Kunyit).</li>
        <li><b>Hierarki 1-2-3:</b> Maksimal 1 ide visual utama per beat agar mata nyaman membaca.</li>
        <li><b>Tanpa Noise AI:</b> Nol counter 01/06, nol partikel neon, nol stabilo kotor.</li>
      </ul>
    </div>

    <!-- RIGHT: CREATIVE FREEDOM & ANTI-MONOTONY -->
    <div class="right-col">
      <div class="card" style="padding:20px 24px;">
        <div class="card-title">
          <span>2. Variasi Mood, Karakter &amp; Aset Kontekstual (Rotasi Tiap Beat VO)</span>
          <span class="pill" style="background:#f4b400;color:#1a1300;">ANTI-MONOTON</span>
        </div>
        <div class="scenes-row">
          <!-- Scene A: Selat Hero Metaphor -->
          <div class="mini-reel" style="background:#0d2b30;color:#eaf3f1;">
            <div class="mr-top"><span>digimong.id</span><span style="opacity:.65">www.digimong.id</span></div>
            <div class="mr-body">
              <div>
                <div class="mr-tag" style="color:#f4b400">HERO METAPHOR · SELAT</div>
                <div class="mr-h">Objek 3D cutout melayang + stiker taktil</div>
              </div>
              <div class="mr-art"><img src="${ASSET_SLEEP}" /></div>
            </div>
            <div class="mr-foot"><span>Beat: Hook Masalah</span><span>→ Whip Pan</span></div>
          </div>

          <!-- Scene B: Kunyit Kinetic Slam -->
          <div class="mini-reel mr-kunyit" style="background:#f4b400;color:#0d2b30;">
            <div class="mr-top"><span>digimong.id</span><span style="opacity:.75">www.digimong.id</span></div>
            <div class="mr-body">
              <div>
                <div class="mr-tag" style="color:#0d2b30">KINETIC SLAM · KUNYIT</div>
                <div class="mr-h">Angka raksasa 3 DETIK + karakter melongok</div>
              </div>
              <div class="mr-art"><img src="${ASSET_PHONE_CHAR}" /></div>
            </div>
            <div class="mr-foot"><span>Beat: Kejutan / Fakta</span><span>→ Iris Portal</span></div>
          </div>

          <!-- Scene C: Split Wipe Contrast -->
          <div class="mini-reel mr-light" style="background:#f5f6f3;color:#10191b;">
            <div class="mr-top"><span>digimong.id</span><span style="color:#5b6669">www.digimong.id</span></div>
            <div class="mr-body">
              <div>
                <div class="mr-tag" style="color:#b33a27">SPLIT WIPE · KERTAS</div>
                <div class="mr-h">Tirai Kunyit menyapu masalah jadi solusi</div>
              </div>
              <div class="mr-art"><img src="${ASSET_FUNNEL}" /></div>
            </div>
            <div class="mr-foot"><span>Beat: Kontras Alur</span><span>→ 3D Flip</span></div>
          </div>

          <!-- Scene D: Phone Pop-Out + Character -->
          <div class="mini-reel" style="background:#0d2b30;color:#eaf3f1;">
            <div class="mr-top"><span>digimong.id</span><span style="opacity:.65">www.digimong.id</span></div>
            <div class="mr-body">
              <div>
                <div class="mr-tag" style="color:#f4b400">3D POP-OUT · SELAT</div>
                <div class="mr-h">Bubble WA keluar bezel + karakter reaksi</div>
              </div>
              <div class="mr-art"><img src="${ASSET_HAPPY_CHAR}" /></div>
            </div>
            <div class="mr-foot"><span>Beat: Bukti &amp; CTA</span><span>→ Shutter Wipe</span></div>
          </div>
        </div>
      </div>

      <div class="bottom-grid">
        <div class="card" style="padding:20px 24px;">
          <div class="card-title" style="margin-bottom:8px;">
            <span>3. Library Transisi Sinematik Custom</span>
            <span class="pill">6 TRANSISI</span>
          </div>
          <div class="trans-grid">
            <div class="trans-chip"><div class="n">Whip-Pan</div><div class="d">Banting cepat + skew &amp; motion blur</div></div>
            <div class="trans-chip"><div class="n">Iris Portal</div><div class="d">Lingkaran portal membuka dunia baru</div></div>
            <div class="trans-chip"><div class="n">3D Card Flip</div><div class="d">Panggung membalik sisi Before → After</div></div>
            <div class="trans-chip"><div class="n">Zoom-Through</div><div class="d">Kamera dolly menembus ke scene berikut</div></div>
            <div class="trans-chip"><div class="n">Shutter Wipe</div><div class="d">Sapuan tirai diagonal editorial tajam</div></div>
            <div class="trans-chip"><div class="n">Curtain Split</div><div class="d">Layar terbelah membuka dari tengah</div></div>
          </div>
        </div>

        <div class="card" style="padding:20px 24px;">
          <div class="card-title" style="margin-bottom:8px;">
            <span>4. Guardrails Kreatif</span>
            <span class="pill" style="background:#1f7a4d;color:#fff;">QUALITY GATE</span>
          </div>
          <div class="rules-box">
            <div class="rule-item"><div class="dot-ok">✓</div><span><b>Aset 100% Sesuai VO:</b> Generate ilustrasi/karakter 3D clay per script lalu cutout otomatis (<code>cutout-sticker.mjs</code>).</span></div>
            <div class="rule-item"><div class="dot-ok">✓</div><span><b>Ganti Ritme Tiap 4 Detik:</b> Rotasi kanvas Selat ↔ Kunyit ↔ Kertas + variasi layout kamera.</span></div>
            <div class="rule-item"><div class="dot-no">×</div><span><b>Anti-Monoton &amp; Anti-Slop:</b> Tidak boleh kartu putih sama terus, tidak ada foto founder, tidak ada glow/partikel norak.</span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

async function main() {
  const executablePath = findBrowserExecutable();
  const browser = await chromium.launch({ executablePath, headless: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1180 }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const outPath = path.join(ROOT, 'brand', 'video-design-reference.png');
  await page.screenshot({ path: outPath, type: 'png' });
  await browser.close();
  console.log(`[OK] Creative Design Reference v2 rendered: ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
