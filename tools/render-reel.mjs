import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';
import ffmpegPath from 'ffmpeg-static';
import { findBrowserExecutable } from './browser.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const TOKENS = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand', 'visual-tokens.json'), 'utf8'));

function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function resolveLocalImageDataUri(imgPath, baseDir) {
  if (!imgPath) return null;
  if (imgPath.startsWith('http://') || imgPath.startsWith('https://') || imgPath.startsWith('data:')) {
    return imgPath;
  }
  const abs = path.isAbsolute(imgPath) ? imgPath : path.resolve(baseDir, imgPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Image not found: ${abs}`);
  }
  const ext = path.extname(abs).toLowerCase().replace('.', '') || 'png';
  const mime = ext === 'jpg' ? 'jpeg' : ext;
  return `data:image/${mime};base64,${fs.readFileSync(abs).toString('base64')}`;
}

function hydrateSpecImages(spec, baseDir) {
  const cloned = JSON.parse(JSON.stringify(spec));
  for (const scene of cloned.scenes || []) {
    if (scene.image) {
      scene.image = resolveLocalImageDataUri(scene.image, baseDir);
    }
    if (scene.phone?.screenshot) {
      scene.phone.screenshot = resolveLocalImageDataUri(scene.phone.screenshot, baseDir);
    }
  }
  return cloned;
}

function buildReelHtml(spec, showSafeZone = false, interactivePreview = false) {
  const c = TOKENS.colors;
  const { width, height, safeZonePx } = TOKENS.formats.reels;
  const totalMs = (spec.scenes || []).reduce((sum, s) => sum + Math.round((s.durationSec || 3.5) * 1000), 0);

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Reel Preview — ${escapeHtml(spec.title || 'digimong.id')}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="${TOKENS.typography.display.googleFontsImport}" rel="stylesheet" />
  <style>
    :root {
      --selat: ${c.selat};
      --selat-2: ${c.selat2};
      --selat-3: ${c.selat3};
      --foam: ${c.foam};
      --foam-2: ${c.foam2};
      --kertas: ${c.kertas};
      --surface: ${c.surface};
      --ink: ${c.ink};
      --ink-2: ${c.ink2};
      --muted: ${c.muted};
      --kunyit: ${c.kunyit};
      --kunyit-2: ${c.kunyit2};
      --kunyit-ink: ${c.kunyitInk};
      --kunyit-deep: ${c.kunyitDeep};
      --kunyit-soft: ${c.kunyitSoft};
      --ok: ${c.ok};
      --ok-soft: ${c.okSoft};
      --bad: ${c.bad};
      --bad-soft: ${c.badSoft};
      --wa: ${c.whatsapp};
      --font-display: '${TOKENS.typography.display.family}', ${TOKENS.typography.display.fallback};
      --font-body: '${TOKENS.typography.body.family}', ${TOKENS.typography.body.fallback};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: ${interactivePreview ? '100vw' : `${width}px`};
      height: ${interactivePreview ? '100vh' : `${height}px`};
      overflow: hidden;
      background: #071012;
      font-family: var(--font-body);
      -webkit-font-smoothing: antialiased;
      ${interactivePreview ? 'display:flex; align-items:center; justify-content:center; flex-direction:column; gap:14px;' : ''}
    }
    .viewport-shell {
      position: relative;
      width: ${width}px;
      height: ${height}px;
      overflow: hidden;
      ${interactivePreview ? 'transform: scale(0.42); transform-origin: center center; border-radius: 36px; box-shadow: 0 30px 90px rgba(0,0,0,0.6);' : ''}
    }
    #stage {
      position: relative;
      width: ${width}px;
      height: ${height}px;
      overflow: hidden;
      background: var(--selat);
      color: var(--foam);
    }
    .bg-glow {
      position: absolute;
      width: 900px; height: 900px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(244,180,0,0.16) 0%, rgba(20,58,64,0.04) 55%, transparent 72%);
      top: -220px; right: -220px;
      pointer-events: none;
    }
    .progress-track {
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 12px;
      background: rgba(255,255,255,0.12);
      z-index: 30;
    }
    .progress-fill {
      height: 100%;
      width: 0%;
      background: var(--kunyit);
    }
    .brand-bar {
      position: absolute;
      top: ${safeZonePx.top - 56}px;
      left: ${safeZonePx.left}px;
      right: ${safeZonePx.right}px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      z-index: 20;
    }
    .brand-word {
      font-family: var(--font-display);
      font-weight: 800;
      font-size: 32px;
      letter-spacing: -0.03em;
    }
    .brand-word span { color: var(--kunyit); font-size: 21px; margin-left: 8px; }
    .scene-pill {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 8px 18px;
      border-radius: 999px;
      background: rgba(255,255,255,0.1);
      color: var(--foam);
    }
    .theme-light .brand-word { color: var(--ink); }
    .theme-light .brand-word span { color: var(--kunyit-deep); }
    .theme-light .scene-pill { background: var(--surface); color: var(--ink-2); border: 1px solid #dfe2dd; }

    #scene-content {
      position: absolute;
      top: ${safeZonePx.top + 30}px;
      bottom: ${safeZonePx.bottom + 140}px;
      left: ${safeZonePx.left}px;
      right: ${safeZonePx.right}px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      z-index: 15;
    }
    #caption-bar {
      position: absolute;
      bottom: ${safeZonePx.bottom}px;
      left: ${safeZonePx.left}px;
      right: ${safeZonePx.right}px;
      z-index: 25;
      display: flex;
      justify-content: center;
    }
    .caption-pill {
      background: rgba(16,25,27,0.88);
      color: #ffffff;
      border: 2px solid rgba(244,180,0,0.65);
      padding: 20px 28px;
      border-radius: 22px;
      font-size: 31px;
      font-weight: 700;
      line-height: 1.32;
      text-align: center;
      box-shadow: 0 18px 40px rgba(0,0,0,0.35);
      max-width: 100%;
    }
    .hl { color: var(--kunyit); }
    .theme-light .hl {
      color: var(--ink);
      background: linear-gradient(180deg, transparent 58%, var(--kunyit-soft) 58%);
      padding: 0 4px;
    }
    .sim-hero .hl, .caption-pill .hl {
      color: var(--kunyit) !important;
      background: none !important;
      padding: 0 !important;
    }
    .eyebrow {
      display: inline-block;
      align-self: flex-start;
      font-size: 22px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--kunyit);
      margin-bottom: 24px;
    }
    .theme-light .eyebrow {
      color: var(--kunyit-deep);
      background: var(--kunyit-soft);
      padding: 8px 18px;
      border-radius: 999px;
    }
    .h1 {
      font-family: var(--font-display);
      font-size: 82px;
      font-weight: 800;
      line-height: 1.05;
      letter-spacing: -0.03em;
      margin-bottom: 28px;
    }
    .h2 {
      font-family: var(--font-display);
      font-size: 62px;
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: -0.028em;
      margin-bottom: 24px;
    }
    .lead {
      font-size: 34px;
      line-height: 1.44;
      color: var(--foam-2);
    }
    .theme-light .lead { color: var(--ink-2); }
    .accent-line {
      height: 10px;
      border-radius: 99px;
      background: var(--kunyit);
      margin-top: 34px;
    }
    .compare-stack { display: flex; flex-direction: column; gap: 24px; margin-top: 12px; }
    .c-card {
      padding: 30px 32px;
      border-radius: 26px;
      color: var(--ink);
      border: 2px solid transparent;
    }
    .c-card.bad { background: var(--bad-soft); border-color: rgba(179,58,39,0.3); }
    .c-card.ok { background: var(--ok-soft); border-color: rgba(31,122,77,0.35); }
    .c-tag {
      display: inline-block; padding: 7px 16px; border-radius: 999px;
      font-size: 19px; font-weight: 800; letter-spacing: 0.1em; color: #fff; margin-bottom: 14px;
    }
    .c-tag.bad { background: var(--bad); }
    .c-tag.ok { background: var(--ok); }
    .c-title { font-family: var(--font-display); font-size: 36px; font-weight: 800; margin-bottom: 12px; }
    .c-item { font-size: 26px; line-height: 1.42; color: var(--ink-2); margin-top: 8px; }

    .points-stack { display: flex; flex-direction: column; gap: 20px; margin-top: 12px; }
    .p-card {
      display: flex; gap: 20px; align-items: flex-start;
      padding: 26px; border-radius: 24px;
      background: rgba(20,58,64,0.82);
      border: 1.5px solid rgba(234,243,241,0.16);
    }
    .theme-light .p-card { background: var(--surface); border-color: #dfe2dd; }
    .p-num {
      width: 56px; height: 56px; border-radius: 16px; flex-shrink: 0;
      background: var(--kunyit); color: var(--kunyit-ink);
      font-family: var(--font-display); font-weight: 800; font-size: 26px;
      display: flex; align-items: center; justify-content: center;
    }
    .p-title { font-family: var(--font-display); font-size: 31px; font-weight: 700; margin-bottom: 6px; }
    .p-desc { font-size: 24px; line-height: 1.4; color: var(--foam-2); }
    .theme-light .p-desc { color: var(--ink-2); }

    .phone-wrap { display: flex; flex-direction: column; align-items: center; gap: 28px; }
    .phone-frame {
      width: 540px;
      background: #10191b;
      border-radius: 50px;
      padding: 18px;
      border: 5px solid #283436;
      box-shadow: 0 36px 80px rgba(0,0,0,0.45);
    }
    .phone-screen {
      background: var(--kertas);
      color: var(--ink);
      border-radius: 34px;
      padding: 28px 24px;
      min-height: 620px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .sim-top {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 18px; font-weight: 700; color: var(--muted);
      padding-bottom: 14px; border-bottom: 1px solid #dfe2dd;
    }
    .sim-badge { background: var(--ok-soft); color: var(--ok); padding: 5px 12px; border-radius: 999px; font-size: 15px; }
    .sim-hero { background: var(--selat); color: var(--foam); padding: 28px 24px; border-radius: 22px; margin: 18px 0; }
    .sim-title { font-family: var(--font-display); font-size: 32px; font-weight: 800; line-height: 1.16; margin-bottom: 12px; }
    .sim-sub { font-size: 20px; line-height: 1.42; color: var(--foam-2); margin-bottom: 20px; }
    .sim-btn { background: var(--kunyit); color: var(--kunyit-ink); font-weight: 800; font-size: 20px; text-align: center; padding: 16px; border-radius: 14px; }
    .wa-card {
      background: #ffffff; border-left: 6px solid var(--wa); border-radius: 18px;
      padding: 18px 20px; box-shadow: 0 12px 30px rgba(16,25,27,0.12);
    }
    .wa-head { font-size: 16px; font-weight: 800; color: var(--ok); margin-bottom: 6px; }
    .wa-msg { font-size: 20px; line-height: 1.38; color: var(--ink); }

    .kenburns-bg {
      position: absolute; inset: 0; z-index: 1;
      background-size: cover; background-position: center;
    }
    .kenburns-scrim {
      position: absolute; inset: 0; z-index: 2;
      background: linear-gradient(180deg, rgba(13,43,48,0.52) 0%, rgba(13,43,48,0.86) 72%, rgba(13,43,48,0.96) 100%);
    }

    .cta-pill {
      display: inline-block;
      align-self: flex-start;
      margin-top: 24px;
      padding: 26px 38px;
      border-radius: 22px;
      background: var(--kunyit);
      color: var(--kunyit-ink);
      font-family: var(--font-display);
      font-weight: 800;
      font-size: 34px;
      box-shadow: 0 20px 44px rgba(244,180,0,0.28);
    }
    .cta-sub { margin-top: 22px; font-size: 26px; color: var(--foam-2); font-weight: 600; }

    .safe-zone-overlay {
      position: absolute; inset: 0; z-index: 99; pointer-events: none;
      display: ${showSafeZone ? 'block' : 'none'};
    }
    .sz-top { position:absolute; top:0; left:0; right:0; height:${safeZonePx.top}px; background:rgba(255,0,0,0.22); border-bottom:2px dashed #ff5555; }
    .sz-bot { position:absolute; bottom:0; left:0; right:0; height:${safeZonePx.bottom}px; background:rgba(255,0,0,0.22); border-top:2px dashed #ff5555; }
    .sz-right { position:absolute; top:${safeZonePx.top}px; bottom:${safeZonePx.bottom}px; right:0; width:${safeZonePx.right}px; background:rgba(255,0,0,0.18); border-left:2px dashed #ff5555; }

    ${
      interactivePreview
        ? `.preview-controls { position: fixed; bottom: 18px; display: flex; gap: 12px; align-items: center; background: #143a40; padding: 10px 18px; border-radius: 999px; color: #eaf3f1; font-size: 14px; z-index: 200; }
           .preview-controls button { background: #f4b400; color: #1a1300; border: 0; padding: 6px 14px; border-radius: 999px; font-weight: 800; cursor: pointer; }`
        : ''
    }
  </style>
</head>
<body>
  <div class="viewport-shell">
    <div id="stage">
      <div class="bg-glow" id="bg-glow"></div>
      <div id="bg-layer"></div>
      <div class="progress-track"><div class="progress-fill" id="progress-fill"></div></div>
      <div class="brand-bar">
        <div class="brand-word">digimong.id<span>by JNR</span></div>
        <div class="scene-pill" id="scene-pill">01</div>
      </div>
      <div id="scene-content"></div>
      <div id="caption-bar"></div>
      <div class="safe-zone-overlay">
        <div class="sz-top"></div>
        <div class="sz-bot"></div>
        <div class="sz-right"></div>
      </div>
    </div>
  </div>
  ${
    interactivePreview
      ? `<div class="preview-controls">
          <button id="btn-play">Play / Pause</button>
          <input id="scrubber" type="range" min="0" max="${totalMs}" value="0" style="width:260px" />
          <span id="time-label">0.0s / ${(totalMs / 1000).toFixed(1)}s</span>
        </div>`
      : ''
  }

  <script>
    const SPEC = ${JSON.stringify(spec)};
    const SCENES = (SPEC.scenes || []).reduce((acc, s) => {
      const start = acc.length ? acc[acc.length - 1].endMs : 0;
      const dur = Math.round((s.durationSec || 3.5) * 1000);
      acc.push({ ...s, startMs: start, durMs: dur, endMs: start + dur });
      return acc;
    }, []);
    const TOTAL_MS = SCENES.length ? SCENES[SCENES.length - 1].endMs : 1000;

    function esc(str = '') {
      return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }
    function hl(str = '') {
      return esc(str).replace(/\\*\\*(.+?)\\*\\*/g, '<span class="hl">$1</span>');
    }
    function clamp01(v) { return Math.max(0, Math.min(1, v)); }
    function easeOutCubic(t) { return 1 - Math.pow(1 - clamp01(t), 3); }
    function easeOutBack(t) {
      const x = clamp01(t);
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }

    const stageEl = document.getElementById('stage');
    const bgLayerEl = document.getElementById('bg-layer');
    const glowEl = document.getElementById('bg-glow');
    const contentEl = document.getElementById('scene-content');
    const captionEl = document.getElementById('caption-bar');
    const progressEl = document.getElementById('progress-fill');
    const pillEl = document.getElementById('scene-pill');

    window.__TOTAL_MS = TOTAL_MS;
    window.__setTime = function(tMs) {
      const t = Math.max(0, Math.min(TOTAL_MS - 1, tMs));
      const idx = SCENES.findIndex(s => t >= s.startMs && t < s.endMs);
      const scene = SCENES[idx >= 0 ? idx : SCENES.length - 1];
      const localMs = t - scene.startMs;
      const p = clamp01(localMs / scene.durMs);
      const enter = easeOutCubic(localMs / 520);
      const exit = localMs > scene.durMs - 260 ? 1 - clamp01((localMs - (scene.durMs - 260)) / 260) : 1;
      const alpha = Math.min(enter, exit);

      progressEl.style.width = ((t / TOTAL_MS) * 100).toFixed(2) + '%';
      pillEl.textContent = scene.badge || ('0' + (idx + 1) + ' / 0' + SCENES.length);

      const isLight = scene.theme === 'kertas';
      stageEl.className = isLight ? 'theme-light' : 'theme-dark';
      stageEl.style.background = isLight ? 'var(--kertas)' : 'radial-gradient(120% 90% at 88% 12%, var(--selat-2) 0%, var(--selat) 68%)';
      stageEl.style.color = isLight ? 'var(--ink)' : 'var(--foam)';
      glowEl.style.transform = 'translate(' + (Math.sin(t / 1500) * 35).toFixed(1) + 'px,' + (Math.cos(t / 1800) * 28).toFixed(1) + 'px)';

      if (scene.type === 'image-kenburns' && scene.image) {
        const scale = 1.02 + p * 0.12;
        bgLayerEl.innerHTML = '<div class="kenburns-bg" style="background-image:url(\\'' + scene.image + '\\'); transform:scale(' + scale.toFixed(4) + ');"></div><div class="kenburns-scrim"></div>';
      } else {
        bgLayerEl.innerHTML = '';
      }

      const yShift = ((1 - enter) * 44).toFixed(1);
      let html = '';

      if (scene.type === 'hook' || scene.type === 'image-kenburns') {
        const barW = (easeOutCubic((localMs - 220) / 550) * 160).toFixed(1);
        html = '<div style="opacity:' + alpha.toFixed(3) + '; transform:translateY(' + yShift + 'px)">' +
          (scene.eyebrow ? '<div class="eyebrow">' + esc(scene.eyebrow) + '</div>' : '') +
          '<h1 class="h1">' + hl(scene.headline || '') + '</h1>' +
          (scene.subheadline ? '<p class="lead">' + hl(scene.subheadline) + '</p>' : '') +
          '<div class="accent-line" style="width:' + barW + 'px"></div>' +
          '</div>';
      } else if (scene.type === 'before-after') {
        const e1 = easeOutCubic(localMs / 500);
        const e2 = easeOutCubic((localMs - 700) / 550);
        const b = scene.before || {};
        const a = scene.after || {};
        html = '<div style="opacity:' + exit.toFixed(3) + '">' +
          (scene.eyebrow ? '<div class="eyebrow">' + esc(scene.eyebrow) + '</div>' : '') +
          (scene.headline ? '<h2 class="h2">' + hl(scene.headline) + '</h2>' : '') +
          '<div class="compare-stack">' +
            '<div class="c-card bad" style="opacity:' + e1.toFixed(3) + '; transform:translateY(' + ((1 - e1) * 36).toFixed(1) + 'px)">' +
              '<div class="c-tag bad">' + esc(b.tag || 'WEBSITE PAJANGAN') + '</div>' +
              '<div class="c-title">' + hl(b.title || '') + '</div>' +
              (b.points || []).map(pt => '<div class="c-item">× ' + hl(pt) + '</div>').join('') +
            '</div>' +
            '<div class="c-card ok" style="opacity:' + e2.toFixed(3) + '; transform:translateY(' + ((1 - e2) * 36).toFixed(1) + 'px)">' +
              '<div class="c-tag ok">' + esc(a.tag || 'WEBSITE YANG KERJA') + '</div>' +
              '<div class="c-title">' + hl(a.title || '') + '</div>' +
              (a.points || []).map(pt => '<div class="c-item">✓ ' + hl(pt) + '</div>').join('') +
            '</div>' +
          '</div></div>';
      } else if (scene.type === 'points') {
        const items = scene.items || [];
        html = '<div style="opacity:' + exit.toFixed(3) + '">' +
          (scene.eyebrow ? '<div class="eyebrow">' + esc(scene.eyebrow) + '</div>' : '') +
          '<h2 class="h2">' + hl(scene.headline || '') + '</h2>' +
          '<div class="points-stack">' +
          items.map((it, i) => {
            const ep = easeOutCubic((localMs - i * 420) / 480);
            return '<div class="p-card" style="opacity:' + ep.toFixed(3) + '; transform:translateX(' + ((1 - ep) * 48).toFixed(1) + 'px)">' +
              '<div class="p-num">' + esc(it.badge || ('0' + (i + 1))) + '</div>' +
              '<div><div class="p-title">' + hl(it.title || '') + '</div>' +
              (it.desc ? '<div class="p-desc">' + hl(it.desc) + '</div>' : '') +
              '</div></div>';
          }).join('') +
          '</div></div>';
      } else if (scene.type === 'phone-demo') {
        const ph = scene.phone || {};
        const phoneScale = 0.92 + easeOutCubic(localMs / 580) * 0.08;
        const waEnter = easeOutBack((localMs - 1050) / 520);
        html = '<div class="phone-wrap" style="opacity:' + alpha.toFixed(3) + '">' +
          (scene.headline ? '<h2 class="h2" style="text-align:center; margin-bottom:8px;">' + hl(scene.headline) + '</h2>' : '') +
          '<div class="phone-frame" style="transform:scale(' + phoneScale.toFixed(4) + ')">' +
            '<div class="phone-screen">' +
              '<div class="sim-top"><span>' + esc(ph.url || 'www.digimong.id') + '</span><span class="sim-badge">' + esc(ph.badge || 'Cepat di HP') + '</span></div>' +
              '<div class="sim-hero">' +
                '<div class="sim-title">' + hl(ph.heroTitle || 'Website yang Kerja') + '</div>' +
                '<div class="sim-sub">' + esc(ph.heroSub || 'Alur jelas dari buka di HP sampai kirim chat.') + '</div>' +
                '<div class="sim-btn">' + esc(ph.ctaLabel || 'Diskusi via WhatsApp') + '</div>' +
              '</div>' +
              '<div class="wa-card" style="opacity:' + clamp01(waEnter).toFixed(3) + '; transform:scale(' + (0.85 + 0.15 * waEnter).toFixed(4) + ')">' +
                '<div class="wa-head">WhatsApp Masuk · Baru saja</div>' +
                '<div class="wa-msg">' + esc(ph.waBubble || 'Halo, saya sudah lihat paketnya di website dan mau konsultasi.') + '</div>' +
              '</div>' +
            '</div>' +
          '</div></div>';
      } else if (scene.type === 'cta') {
        const pulse = 1 + Math.sin(localMs / 240) * 0.025;
        html = '<div style="opacity:' + alpha.toFixed(3) + '; transform:translateY(' + yShift + 'px)">' +
          (scene.eyebrow ? '<div class="eyebrow">' + esc(scene.eyebrow) + '</div>' : '') +
          '<h2 class="h1">' + hl(scene.headline || 'Website yang **kerja**, bukan cuma pajangan.') + '</h2>' +
          (scene.subheadline ? '<p class="lead">' + hl(scene.subheadline) + '</p>' : '') +
          '<div class="cta-pill" style="transform:scale(' + pulse.toFixed(4) + ')">' + esc(scene.ctaButton || 'Coba Simulasi HP di digimong.id') + '</div>' +
          '<div class="cta-sub">' + esc(scene.ctaNote || '@digimong.id · Langsung bersama saya (Jihat)') + '</div>' +
          '</div>';
      }

      contentEl.innerHTML = html;

      if (scene.caption) {
        const capAlpha = Math.min(easeOutCubic(localMs / 350), exit);
        captionEl.innerHTML = '<div class="caption-pill" style="opacity:' + capAlpha.toFixed(3) + '">' + hl(scene.caption) + '</div>';
      } else {
        captionEl.innerHTML = '';
      }
    };

    window.__setTime(0);

    ${
      interactivePreview
        ? `
    let playing = true;
    let cur = 0;
    let last = performance.now();
    const scrubber = document.getElementById('scrubber');
    const timeLabel = document.getElementById('time-label');
    document.getElementById('btn-play').onclick = () => { playing = !playing; last = performance.now(); };
    scrubber.oninput = (e) => { cur = Number(e.target.value); window.__setTime(cur); timeLabel.textContent = (cur/1000).toFixed(1) + 's / ' + (TOTAL_MS/1000).toFixed(1) + 's'; };
    function loop(now) {
      if (playing) {
        cur = (cur + (now - last)) % TOTAL_MS;
        window.__setTime(cur);
        scrubber.value = Math.round(cur);
        timeLabel.textContent = (cur/1000).toFixed(1) + 's / ' + (TOTAL_MS/1000).toFixed(1) + 's';
      }
      last = now;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    `
        : ''
    }
  </script>
</body>
</html>`;
}

async function main() {
  const args = process.argv.slice(2);
  const inputArg = args.find((a) => !a.startsWith('--'));
  const showSafeZone = args.includes('--safe-zone');
  const audioIdx = args.indexOf('--audio');
  const audioPath = audioIdx >= 0 ? path.resolve(process.cwd(), args[audioIdx + 1]) : null;
  const fpsIdx = args.indexOf('--fps');
  const fps = fpsIdx >= 0 ? Number(args[fpsIdx + 1]) : TOKENS.formats.reels.fps || 30;

  if (!inputArg) {
    console.error('Usage: npm run render:reel -- <path/to/reel.json> [--audio track.mp3] [--safe-zone] [--fps 30]');
    process.exit(1);
  }

  const specPath = path.resolve(process.cwd(), inputArg);
  if (!fs.existsSync(specPath)) {
    console.error(`Reel spec not found: ${specPath}`);
    process.exit(1);
  }
  if (!ffmpegPath || !fs.existsSync(ffmpegPath)) {
    console.error('ffmpeg-static binary belum terpasang. Jalankan: node node_modules/ffmpeg-static/install.js');
    process.exit(1);
  }

  const baseDir = path.dirname(specPath);
  const rawSpec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const spec = hydrateSpecImages(rawSpec, baseDir);
  const outDir = path.resolve(baseDir, spec.outputDir || 'assets');
  fs.mkdirSync(outDir, { recursive: true });

  const { width, height } = TOKENS.formats.reels;

  // Save interactive HTML preview so founder can scrub/preview instantly
  const previewPath = path.join(outDir, 'preview-reel.html');
  fs.writeFileSync(previewPath, buildReelHtml(spec, showSafeZone, true), 'utf8');
  console.log(`[OK] Interactive preview saved: ${previewPath}`);

  const executablePath = findBrowserExecutable();
  const browser = await chromium.launch({ executablePath, headless: true });
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const cdp = await page.context().newCDPSession(page);

  await page.setContent(buildReelHtml(spec, showSafeZone, false), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  const totalMs = await page.evaluate(() => window.__TOTAL_MS);
  const totalFrames = Math.ceil((totalMs / 1000) * fps);

  // Render Cover PNG (at coverTimeMs or 700ms so first hook animation is settled)
  const coverTimeMs = typeof spec.coverTimeMs === 'number' ? spec.coverTimeMs : Math.min(750, totalMs - 100);
  await page.evaluate((t) => window.__setTime(t), coverTimeMs);
  const coverPath = path.join(outDir, 'cover.png');
  await page.screenshot({ path: coverPath, type: 'png' });
  console.log(`[OK] Cover saved: ${coverPath}`);

  // Spawn FFmpeg stdin image2pipe -> MP4 H.264 yuv420p (IG & FB Reels compliant)
  const outMp4 = path.join(outDir, spec.outputFile || 'reel.mp4');
  const ffArgs = [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-r', String(fps),
    '-i', 'pipe:0',
  ];

  if (audioPath && fs.existsSync(audioPath)) {
    ffArgs.push('-i', audioPath, '-shortest');
  } else {
    // Silent compliant AAC track (Meta Reels API & Metricool prefer video with AAC audio stream)
    ffArgs.push('-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100', '-shortest');
  }

  ffArgs.push(
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-preset', 'fast',
    '-crf', '20',
    '-c:a', 'aac',
    '-b:a', '128k',
    '-movflags', '+faststart',
    outMp4
  );

  const ff = spawn(ffmpegPath, ffArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
  let ffErr = '';
  ff.stderr.on('data', (chunk) => {
    ffErr += chunk.toString();
  });

  console.log(`[RENDER] Generating ${totalFrames} frames (${(totalMs / 1000).toFixed(1)}s @ ${fps}fps) -> ${outMp4}`);
  for (let frame = 0; frame < totalFrames; frame++) {
    const tMs = (frame / fps) * 1000;
    await page.evaluate((t) => window.__setTime(t), tMs);
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
    const buf = Buffer.from(data, 'base64');
    if (!ff.stdin.write(buf)) {
      await new Promise((resolve) => ff.stdin.once('drain', resolve));
    }
    if ((frame + 1) % 60 === 0 || frame === totalFrames - 1) {
      console.log(`  Frame ${frame + 1}/${totalFrames}`);
    }
  }

  ff.stdin.end();
  const exitCode = await new Promise((resolve) => ff.on('close', resolve));
  await browser.close();

  if (exitCode !== 0) {
    console.error(`FFmpeg failed (code ${exitCode}):\n${ffErr}`);
    process.exit(1);
  }
  const sizeKb = Math.round(fs.statSync(outMp4).size / 1024);
  console.log(`[OK] Reel MP4 ready: ${outMp4} (${sizeKb} KB, ${width}x${height} H.264 yuv420p)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
