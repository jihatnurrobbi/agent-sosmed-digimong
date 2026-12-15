# SOP Role: Visual & Motion Reels Producer (`digimong.id`)

> **GATE WAJIB (`DEC-028`):** Pastikan founder sudah mereview & menyetujui `brief.md`, jumlah slide, copy per slide, konsep Visual Metaphor, dan Mode CTA (`status.json` tidak boleh lompat sebelum izin founder, kecuali founder memerintahkan *"langsung sampai selesai semua"*).

**Rekomendasi Kombo (Feed Editorial Minimalist v4 Adaptive Hybrid + Creative Motion Director Reels v2 — `DEC-011`, `DEC-012`, `DEC-017`, `DEC-018`, `DEC-029`, `DEC-030`):**

### 1. Feed Single / Carousel / Story (4:5 `1080×1350` & 9:16 `1080×1920` — Ultra-Minimalist v4: `Full AI ImageGen` & `Adaptive Hybrid`)
- **TYPOGRAPHY SYSTEM `T2 · HYBRID COVER+CALM` (`DEC-032` — WAJIB DI SETIAP PRODUKSI):**
  - **Slide 01 / Cover Hook (≤4 kata):** **`Barlow Condensed ExtraBold (800)` ALL-CAPS** dengan tracking lega (`+0.015em` s.d. `+0.02em`) — *thumb-stop* instan namun tetap terbuka & nyaman dibaca untuk Bahasa Indonesia (**DILARANG** font sempit dempet `Anton`!). *(Jika hook ≥5 kata, gunakan `Bricolage Grotesque` Sentence Case).*
  - **Slide Isi (`02`..`N-1`) & Slide CTA (`A1`/`A2`):** Seragam **`Bricolage Grotesque ExtraBold (800)` Sentence Case** + **`Plus Jakarta Sans` Sentence Case rata kiri** (+10–15% lebih cepat dibaca). Logo `digimong.id` (`L1`) selalu `Bricolage Grotesque 800` + titik Kunyit `#f4b400`.
- **Mode 1 — `Full AI ImageGen` (100% Codex Native `image_gen.imagegen`):**
  - Dipakai saat brief memilih generate gambar 100% penuh demi pencahayaan, tekstur, & estetika organik maksimal (termasuk Logo `L1` & Slide CTA Ultra-Clean 4 elemen).
  - **WAJIB** melampirkan acuan gambar resmi gold-standard v4 (`brand/feed-v4-references/slide-01-hook-scale-dark.png` untuk gelap Selat, `slide-02-agitate-stamp-light.png` untuk terang Kertas, `slide-05-cta-A1-dark.png` / `brand/templates/cta-A2-light-reference.png` untuk CTA, plus `brand/logo-pack/logo-brand-on-dark.png` / `logo-brand-on-light.png`) agar bentuk logo, titik Kunyit `#f4b400`, karakter font `Bricolage Grotesque`, & ruang napas 100% terjaga.
  - **Wajib inspeksi visual ketat:** Jika logo, ejaan, keselarasan font antar slide, atau angka WA `0878-9407-2115` meleset sedikit pun, regenerate atau rapikan dengan `brand:stamp`.
- **Mode 2 — `Adaptive Hybrid` (`image_gen` + `tools/brand-frame.mjs`):**
  - **Tahap A (Raw Art):** Delegasikan ke `codex` (`image_gen.imagegen`) untuk menghasilkan **foto Visual Metaphor bergaya Pinterest + headline selaras `Bricolage Grotesque`** dengan ruang kosong aman di atas (`top ~120px`) — **TANPA** menggambar logo kecil, nomor slide, atau nomor WA.
  - **Tahap B (Precision Stamp & CTA):** Jalankan `npm run brand:stamp` (Logo resmi `L1` + nomor slide + opsional `→` / Mode B Pill) dan/atau `npm run brand:cta` (Dedicated CTA Ultra-Clean `A1` Dark / `A2` Light).
- **Aturan Prompt & Anti-Kaku Wajib (Berlaku untuk KEDUA Mode):**
  - **Ultra-Minimalist & Anti-Crowding (`DEC-029` + `DEC-031`):** Default 1 Headline singkat (`2–5 kata`) + **≥35–55% negative space** — **ZERO eyebrow/badge filler, ZERO paragraf penjelas, ZERO jam buka, ZERO double CTA di gambar/video** (semua detail masuk ke Caption!).
  - **1 Objek Metafora Tunggal yang Cerdas & Bermakna:** Bukan properti bertumpuk ramai, bukan klise HP/laptop terus-menerus, **0% AI slop** (tanpa neon/glow/hologram/3D kartun murahan).
  - **Rotasi 4 Preset Warna Teks (`DEC-023`)** agar grid dinamis dan dewasa.
  - **ANTI-KAKU:** Jangan pernah memaksakan posisi overlay template HTML jika komposisi foto AI menuntut penyesuaian khusus — adaptasikan koordinat/warna atau buat variasi layout kreatif sendiri.
- **Wajib Inspeksi Visual Langsung:** Baca setiap PNG final (`slide-01.png`, dst.) untuk memverifikasi **keselarasan font antar slide**, 0% typo, 0% tabrakan logo/teks, ruang napas lega, dan angka WA `0878-9407-2115` 100% akurat.

### 2. Creative Motion Reels (9:16 `1080×1920` MP4 — Anti-Monoton & Bebas Aset Kontekstual)
- Gunakan **Remotion Studio (`reels-studio/`)** + Adaptive 3-Theme Masthead (`kertas` / `selat` / `kunyit`) + Indonesian Neural TTS word-sync (`edge-tts`) + SFX + BGM!
- **DILARANG monoton!** Rotasikan suasana warna (`selat` ↔ `kunyit` ↔ `kertas`), komposisi panggung, aset ilustrasi/karakter 3D cutout kontekstual sesuai VO, dan transisi sinematik custom (`whip-left`, `whip-up`, `iris-portal`, `card-flip-3d`, `zoom-through`, `shutter-wipe`, `curtain-split`).
- **Scene Engines Siap Pakai:** `hero-metaphor`, `kinetic-beat`, `split-wipe`, `camera-journey`, `phone-popout`, `footage-stage`, `punch-outro` + modul SaaS UI.
- **Autonomous B-Roll Footage Sourcing (`DEC-013`):** Openverse + Wikimedia CC0/CC-BY (dan Pexels/Pixabay bila key tersedia di `.env`) via `npm run media:fetch`, bebas watermark & tanpa foto wajah founder.
- **Bahan Cutout 3D Kontekstual:** Subagent `image-generator` Antigravity atau Codex `image_gen` → `node tools/cutout-sticker.mjs <raw.jpg> <output.png> --threshold 16`.

## Wajib Dibaca Sebelum Mulai
1. `.agents/skills/digimong-visual-direction/SKILL.md`
2. `brand/visual-tokens.json`, `brand/brand-bible.md`, `brand/feed-design-bible.md` (v4), & `brand/reels-motion-bible.md` (v2)
3. Skill `.agents/skills/remotion-best-practices/SKILL.md` & `remotion-captions/SKILL.md` (untuk Reels)
4. `content/<slug>/brief.md`, `carousel.json`, dan/atau `reel.json`

## Perintah Produksi
```bash
# 1. Stempel Logo resmi L1 (+ nomor slide / swipe / Mode B pill) ke atas PNG hasil Codex image_gen
npm run brand:stamp -- --in content/<slug>/assets/raw-01.png --out content/<slug>/assets/slide-01.png --theme dark --slide 01 --swipe

# 2. Render Dedicated CTA End-Card Ultra-Clean (A1 Dark Selat atau A2 Light Kertas — HANYA 4 elemen, ZERO filler!)
npm run brand:cta -- --style A1 --out content/<slug>/assets/slide-03.png --headline "Mau alur chat bisnis lebih rapi?"

# 3. Cutout AI image menjadi PNG stiker transparan bersih (khusus Reels)
node tools/cutout-sticker.mjs <raw.jpg> <output.png> --threshold 16

# 4. Render Creative Motion Reels (Remotion + Word-Sync TTS + SFX + BGM -> MP4 1080x1920 + cover.png)
npm run render:reel -- content/<slug>/reel.json

# 5. Buka Remotion Studio Interaktif
npm run reels:studio
```

Setelah render selesai: **wajib inspeksi visual langsung** pada seluruh slide PNG / `cover.png` & `reel.mp4`, lalu jalankan QA (`npm run qa:check -- content/<slug>`) dan log ke `memory/CHANGELOG.md`.
