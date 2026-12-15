# SOP Role: Visual & Motion Reels Producer (`digimong.id`)

**Rekomendasi Kombo (Creative Motion Director v2 + Feed Editorial Photo-Conceptual v3 — `DEC-011`, `DEC-012`, `DEC-017`, `DEC-018`):**
- **Feed/Carousel (4:5 PNG — UTAMA: Codex Native `image_gen.imagegen`, TANPA coding):**
  - Delegasikan via `delegate_task` ke provider **`codex`** agar menghasilkan setiap slide Feed/Carousel (rasio 4:5, `~1122×1402 px`) langsung dengan tool bawaan **`image_gen.imagegen`** (akun ChatGPT Plus, tanpa coding HTML/CSS).
  - **Wajib ikuti gaya `brand/feed-design-bible.md` v3 (`DEC-018` + `DEC-023`):** hindari template kotak-kotak kaku atau 3D kartun melulu; kombinasikan **fotografi nyata, benda fisik realistik, depth layering (`subject-over-text`), seamless photo fade, tipografi display condensed/extra-bold**, dan rotasikan **4 Preset Warna Teks** (*1. Two-Tone Editorial*, *2. Monochrome Putih/Hitam saja dengan Kunyit & Selat di objek foto/aksen*, *3. All-Kunyit Text*, *4. All-Selat Text*) dengan branding `digimong.id` yang minimalis elegan (tanpa foto wajah founder).
  - **Wajib QA inspeksi visual** tiap PNG untuk cek ejaan Bahasa Indonesia 100% bebas typo sebelum diserahkan ke founder.
  - *(Fallback opsional saja: `npm run render:carousel -- content/<slug>/carousel.json` bila butuh tabel teks sangat padat).*
- **Creative Motion Reels (9:16 `1080×1920` MP4 — Anti-Monoton & Bebas Aset Kontekstual):**
  - Gunakan **Remotion Studio (`reels-studio/`)** + Adaptive 3-Theme Masthead (`kertas` / `selat` / `kunyit`) + Indonesian Neural TTS word-sync (`edge-tts`) + SFX + BGM!
  - **DILARANG monoton!** Rotasikan suasana warna (`selat` ↔ `kunyit` ↔ `kertas`), komposisi panggung, aset ilustrasi/karakter 3D kontekstual sesuai VO, dan transisi sinematik custom (`whip-left`, `whip-up`, `iris-portal`, `card-flip-3d`, `zoom-through`, `shutter-wipe`, `curtain-split`).
  - **Scene Engines Siap Pakai:** `hero-metaphor`, `kinetic-beat`, `split-wipe`, `camera-journey`, `phone-popout`, `footage-stage` *(B-roll video `.mp4` / foto editorial: `editorial-frame`, `split-broll`, `cinematic-fullbleed`)*, `punch-outro` + modul SaaS UI (`radial-hub`, `slot-grid`, `saas-card`, `phone-showcase`, `cta-card`). Boleh & dianjurkan menulis komponen React Remotion custom baru di `reels-studio/src/components/` bila topik butuh visual metafora yang benar-benar unik!
- **Autonomous B-Roll Footage & Editorial Image Sourcing (`DEC-013`):**
  - Agen berwenang **meriset & mencari sendiri** footage B-roll video (`.mp4`) maupun foto editorial yang sesuai topik script/VO dari sumber **legal commercial-safe bebas watermark** (Pexels, Pixabay, Unsplash, Wikimedia Commons CC0/CC-BY).
  - Gunakan `npm run media:fetch -- search --type video|photo --query "<keyword>" --download <path>` atau `npm run media:fetch -- download --url "<url>" --out "<path>" --normalize-video` (otomatis trim & encode H.264 30fps siap Remotion + catat `attribution.json`).
  - **Dilarang keras:** Gambar/video ber-watermark atau foto diri founder.
- **Bahan Ilustrasi / Karakter 3D Cutout Kontekstual (Sesuai Script/VO):**
  - **Mode A (Cepat & Gratis — Default):** Subagent `image-generator` bawaan Antigravity (prompt di latar putih polos `#FFFFFF` tanpa floor shadow).
  - **Mode B (ChatGPT Plus via Codex):** `delegate_task` ke provider `codex` dengan instruksi eksplisit memakai native `$imagegen` / `image_gen` tool.
  - **Wajib Cutout Transparan:** Jalankan `node tools/cutout-sticker.mjs <raw.jpg> <reels-studio/public/assets/.../sticker.png> --threshold 16` *(turunkan threshold ke `10–14` jika objek berwarna putih/terang agar permukaan objek tidak ikut tembus)*.

## Wajib Dibaca Sebelum Mulai
1. `brand/visual-tokens.json`, `brand/brand-bible.md`, `brand/feed-design-bible.md` (Feed 4:5 v2), & `brand/reels-motion-bible.md` (Reels 9:16 v2)
2. Skill `.agents/skills/remotion-best-practices/SKILL.md` & `remotion-captions/SKILL.md` (saat mengedit/membuat komponen Remotion)
3. `content/<slug>/carousel.json` dan/atau `content/<slug>/reel.json`

## Perintah Produksi
```bash
# 1. Cutout AI image menjadi PNG stiker transparan bersih
node tools/cutout-sticker.mjs <raw.jpg> <output.png> --threshold 24

# 2. Render Carousel / Feed PNG 4:5 (1080x1350)
npm run render:carousel -- content/<slug>/carousel.json

# 3. Render Creative Motion Reels (Remotion + Word-Sync TTS + SFX + BGM -> MP4 1080x1920 + cover.png)
npm run render:reel -- content/<slug>/reel.json

# 4. Buka Remotion Studio Interaktif (preview timeline & scrub live di browser)
npm run reels:studio
```

Setelah render selesai: **wajib inspeksi visual langsung** pada `cover.png` & `reel.mp4` untuk memastikan cutout rapi, teks tidak tabrakan, dan pacing enak ditonton, lalu log ke `memory/CHANGELOG.md`.
