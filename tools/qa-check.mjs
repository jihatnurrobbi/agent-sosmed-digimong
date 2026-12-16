import fs from 'node:fs';
import path from 'node:path';

const FORBIDDEN_GLOBAL = [
  { pattern: /\bakun premium\b/i, reason: 'Produk lama (akun premium) sudah dihapus total.' },
  { pattern: /\bsmm\b/i, reason: 'Produk lama (SMM) sudah dihapus total.' },
  { pattern: /\bipaymu\b/i, reason: 'Gateway lama (iPaymu) tidak dipakai; gunakan DOKU.' },
  { pattern: /\bsaldo akun digimong\b/i, reason: 'Istilah lama sudah dihapus.' },
  { pattern: /\b(50|100)\+\s*(project|proyek|klien|perusahaan)\b/i, reason: 'Klaim angka kosong dilarang (DEC-015).' },
  { pattern: /\bpopuler\b/i, reason: 'Label "Populer" pada paket sudah dihapus.' },
  { pattern: /\b(dijamin laris|auto closing|omzet meledak|banjir orderan|cuan melimpah|auto cuan)\b/i, reason: 'Bahasa lebay / overclaim dilarang keras (DEC-015).' },
  { pattern: /\b(jihat|nur robbi|batam|kepulauan riau)\b/i, reason: 'Privasi founder (DEC-019): dilarang mencantumkan nama pribadi atau nama kota di konten/bio sosmed.' },
];

const AI_CLICHES = [
  /di era digital/i,
  /dalam dunia (yang serba cepat|bisnis modern)/i,
  /yuk simak/i,
  /mari kita kupas/i,
  /tahukah anda/i,
  /pernahkah anda merasa/i,
  /bayangkan jika/i,
  /tidak dapat dipungkiri/i,
  /transformasi digital/i,
  /solusi komprehensif/i,
  /ekosistem bisnis/i,
  /langkah krusial/i,
  /sebuah keharusan/i,
  /di ujung jari anda/i,
  /tunggu apa lagi/i,
  /segera hubungi kami/i,
  /bukan sekadar .{2,40} melainkan/i,
  /tanpa [^,.]{2,25},\s*tanpa [^,.]{2,25},\s*tanpa/i,
  /game[\s-]?changer/i,
  /revolusioner/i,
  /next level/i,
  /unlock potensi/i,
  /ratusan juta/i,
];

const JASA_WEB_FORBIDDEN_JARGON = [
  /\bnext\.?js\b/i,
  /\breact\b/i,
  /\btailwind\b/i,
  /\bpakai ai\b/i,
  /\bberbasis ai\b/i,
  /\bdibantu ai\b/i,
  /\bteknologi ai\b/i,
];

function collectStrings(obj, acc = []) {
  if (typeof obj === 'string') {
    acc.push(obj);
  } else if (Array.isArray(obj)) {
    obj.forEach((v) => collectStrings(v, acc));
  } else if (obj && typeof obj === 'object') {
    Object.values(obj).forEach((v) => collectStrings(v, acc));
  }
  return acc;
}

function main() {
  const targetArg = process.argv[2];
  if (!targetArg) {
    console.error('Usage: npm run qa:check -- content/<slug>');
    process.exit(1);
  }
  const contentDir = path.resolve(process.cwd(), targetArg);
  if (!fs.existsSync(contentDir)) {
    console.error(`Folder konten tidak ditemukan: ${contentDir}`);
    process.exit(1);
  }

  const errors = [];
  const warnings = [];

  const copyPath = path.join(contentDir, 'copy.json');
  const carouselPath = path.join(contentDir, 'carousel.json');
  const reelPath = path.join(contentDir, 'reel.json');
  const assetsDir = path.join(contentDir, 'assets');

  let copy = null;
  let allText = '';

  if (fs.existsSync(copyPath)) {
    copy = JSON.parse(fs.readFileSync(copyPath, 'utf8'));
    allText += '\n' + collectStrings(copy).join('\n');
  } else {
    warnings.push('copy.json belum ada.');
  }

  if (fs.existsSync(carouselPath)) {
    const car = JSON.parse(fs.readFileSync(carouselPath, 'utf8'));
    allText += '\n' + collectStrings(car).join('\n');
    const slides = car.slides || [];
    const slideCount = slides.length;
    for (let i = 1; i <= slideCount; i++) {
      const f = path.join(assetsDir, `slide-${String(i).padStart(2, '0')}.png`);
      if (!fs.existsSync(f)) errors.push(`Aset carousel belum dirender: ${path.basename(f)}`);
    }
    // Ultra-Minimalist & Anti-Crowding checks (DEC-029 + DEC-031)
    slides.forEach((s, idx) => {
      const num = s.slide || idx + 1;
      const isCta = s.role === 'cta' || s.type === 'cta';
      if (isCta) {
        if (s.eyebrow || s.kicker || s.lead || s.subline || s.hours || s.secondaryCta) {
          warnings.push(`Slide CTA ${String(num).padStart(2, '0')} memuat info berlebihan (eyebrow/lead/hours/secondaryCta) — melanggar DEC-031 (hanya Logo, Headline singkat, WA 0878-9407-2115, www.digimong.id).`);
        }
        return;
      }
      if (num === 1 && s.kicker && s.subline) {
        warnings.push('Slide 01 menumpuk Kicker + Headline + Subline (3 blok teks) — melanggar DEC-029/031.');
      }
      if (num > 1 && s.kicker) {
        warnings.push(`Slide ${String(num).padStart(2, '0')} memakai kicker atas — hapus kicker agar visual ultra-lega (DEC-031).`);
      }
      const words = `${s.kicker || ''} ${s.headline || ''} ${s.subline || ''} ${s.body || ''}`.trim().split(/\s+/).filter(Boolean).length;
      if (num === 1 && words > 10) {
        warnings.push(`Slide 01 (Cover) terlalu ramai (${words} kata) — standar Cover DEC-031/032 ideal ≤4 kata (maks. 8–10 kata).`);
      } else if (num > 1 && words > 24) {
        warnings.push(`Slide ${String(num).padStart(2, '0')} terlalu panjang (${words} kata) — standar Slide Isi DEC-036 ideal 14–22 kata (maks. 2 baris mengalir, tetap ≥35% whitespace).`);
      }
    });
  }

  if (fs.existsSync(reelPath)) {
    const reel = JSON.parse(fs.readFileSync(reelPath, 'utf8'));
    allText += '\n' + collectStrings(reel).join('\n');
    if (!fs.existsSync(path.join(assetsDir, 'reel.mp4'))) {
      errors.push('Aset Reels belum dirender: assets/reel.mp4');
    }
    if (!fs.existsSync(path.join(assetsDir, 'cover.png'))) {
      warnings.push('Cover Reels belum ada: assets/cover.png');
    }
  }

  // 1. Brand casing check
  const wrongCase = allText.match(/\b(Digimong\.id|DIGIMONG\.ID|DIGIMONG|Digimong\.Id)\b/g);
  if (wrongCase) {
    errors.push(`Penulisan nama brand harus huruf kecil "digimong.id". Ditemukan: ${[...new Set(wrongCase)].join(', ')}`);
  }

  // 2. Global forbidden terms
  for (const rule of FORBIDDEN_GLOBAL) {
    if (rule.pattern.test(allText)) {
      errors.push(`Guardrail dilanggar (${rule.pattern}): ${rule.reason}`);
    }
  }

  // 3. AI narrative separation check ONLY for Jasa Website pillars (DEC-003 + DEC-039)
  const pillar = copy?.pillar || '';
  const isJasaWebPillar = pillar === 'bukti-kerja' || pillar === 'penawaran';
  if (isJasaWebPillar) {
    for (const pattern of JASA_WEB_FORBIDDEN_JARGON) {
      if (pattern.test(allText)) {
        errors.push(`Pemisahan narasi dilanggar (pilar "${pillar}"): ditemukan jargon teknis/AI (${pattern}).`);
      }
    }
  }

  // 4. AI cliché warnings
  for (const pattern of AI_CLICHES) {
    if (pattern.test(allText)) {
      warnings.push(`Terdeteksi frasa klise AI (${pattern}) — pertimbangkan tulis ulang lebih tajam.`);
    }
  }

  // 5. IG vs FB & Hashtag checks
  if (copy) {
    const igTags = copy.instagram?.hashtags || [];
    if (igTags.length < 3 || igTags.length > 5) {
      warnings.push(`Hashtag IG idealnya 3–5 tag relevan (saat ini: ${igTags.length}).`);
    }
    if (
      copy.instagram?.caption &&
      copy.facebook?.caption &&
      copy.instagram.caption.trim() === copy.facebook.caption.trim()
    ) {
      warnings.push('Caption Facebook identik dengan Instagram — bedakan agar lebih conversational di FB.');
    }
    if (!copy.instagram?.altText) {
      warnings.push('Alt-text Instagram kosong (penting untuk IG SEO).');
    }
    // 6. DEC-038 Clean Caption & Zero Em-Dash checks
    const captionFields = [
      ['instagram.caption', copy.instagram?.caption || ''],
      ['facebook.caption', copy.facebook?.caption || ''],
      ['facebook.firstComment', copy.facebook?.firstComment || ''],
    ];
    for (const [label, text] of captionFields) {
      if (text.includes('—')) {
        errors.push(`Simbol em-dash (—) dilarang di ${label} (DEC-038). Ganti dengan titik atau koma.`);
      }
      if (/08[.:]00\s*[–-]\s*22[.:]00|jam\s*(buka|operasional|respons)/i.test(text)) {
        errors.push(`Jam buka/operasional dilarang dicantumkan di ${label} (DEC-038).`);
      }
      if (/simulasi(\s+tampilan)?\s+hp|coba\s+simulasi/i.test(text)) {
        errors.push(`Penyebutan simulasi HP tidak perlu dicantumkan di ${label} (DEC-038).`);
      }
      if (/\bRp\s?\d/i.test(text)) {
        errors.push(`Harga (Rp...) dilarang dicantumkan di ${label} (DEC-038).`);
      }
    }
  }
  if (fs.existsSync(carouselPath)) {
    const carRaw = fs.readFileSync(carouselPath, 'utf8');
    if (carRaw.includes('—')) {
      warnings.push('Ditemukan simbol em-dash (—) di carousel.json — hindari untuk konten baru (DEC-038).');
    }
  }
  if (fs.existsSync(reelPath)) {
    const reelRaw = fs.readFileSync(reelPath, 'utf8');
    if (reelRaw.includes('—')) {
      errors.push('Simbol em-dash (—) dilarang di reel.json (DEC-038).');
    }
  }

  console.log(`=== QA Guardrail Check: ${path.basename(contentDir)} ===`);
  if (errors.length) {
    console.log('\n[FAIL — WAJIB DIPERBAIKI]');
    errors.forEach((e) => console.log(`  ✗ ${e}`));
  }
  if (warnings.length) {
    console.log('\n[WARNINGS]');
    warnings.forEach((w) => console.log(`  ! ${w}`));
  }
  if (!errors.length) {
    console.log('\n[PASS] Semua guardrail keras digimong.id lolos.');
  }
  process.exit(errors.length ? 1 : 0);
}

main();
