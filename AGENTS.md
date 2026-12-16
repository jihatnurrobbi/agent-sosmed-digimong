# AGENTS.md — Virtual Social Media Agency (`digimong.id`)

Proyek ini adalah **"Kantor Virtual Tim Social Media"** untuk **`digimong.id`** (by Jihat Nur Robbi / JNR).
File ini menjadi instruksi utama bagi **semua AI agent & provider** di T3 Code (Antigravity, Claude, Codex, OpenCode), baik pada sesi interaktif maupun **cron / scheduled task otomatis** lintas device.

---

## 1. Mandatory Boot Sequence (WAJIB Setiap Sesi Baru / Cron / Pindah Device)

Sebelum melakukan riset, merencanakan konten, menulis copy, membuat visual/Reels, atau menjadwalkan posting, **baca berurutan**:
1. `memory/STATE.md` — kondisi proyek terkini, antrean aktif, integrasi yang tersambung, dan catatan terakhir founder.
2. `memory/DECISIONS.md` — keputusan permanen & preferensi founder yang tidak boleh dilanggar.
3. `brand/brand-bible.md`, `brand/proof-bank.md`, `brand/content-pillars.md`, `brand/script-playbook.md`, `brand/feed-design-bible.md`, & `brand/reels-motion-bible.md` — identitas brand, formula script HOOK–ISI–CTA, standar Feed Editorial Minimalist v4, standar motion Reels, dan guardrails keras. **PENTING (`DEC-039`):** `proof-bank.md` & daftar layanan web `www.digimong.id` adalah **acuan cek fakta HANYA ketika konten menyebut penawaran/klaim `digimong.id`**, **BUKAN pembatas topik riset atau ide konten Instagram!**
4. `memory/CONTENT-MEMORY.md` & `calendar/queue.json` — topik yang pernah dibuat/direncanakan agar tidak duplikat.
5. Jika berjalan sebagai **cron / scheduled task otomatis**, baca juga `memory/CRON-PROTOCOL.md`.
6. **Agent Skills (terpasang di `.agents/skills/` & `.claude/skills/`):** Manfaatkan skill terkurasi sesuai peran — **khusus produksi visual wajib baca `digimong-visual-direction`** — bersama `remotion-best-practices`, `remotion-saas`, `remotion-captions`, `remotion-multimedia`, `remotion-render`, `social`, `copywriting`, `copy-editing`, `content-strategy`, `marketing-psychology`, `competitor-profiling`, `video`.

Untuk ringkasan cepat via CLI, jalankan:
```bash
npm run memory:boot
```

---

## 2. Struktur Tim Virtual & Pembagian Provider di T3 Code

| Peran | File SOP | Rekomendasi Provider / Model | Output Utama |
| :--- | :--- | :--- | :--- |
| **Social Media Lead (Orchestrator)** | `AGENTS.md` | Antigravity (Gemini 4) / Claude Opus 5.5 | Terima brief founder, **tahan di Review Gate #1**, delegasi tugas, preview & minta approval, update global memory |
| **Trend & Audience Researcher** | `agents/researcher.md` | Antigravity (Gemini 4) + Web Search | Laporan riset tren & ide konten **bebas/Instagram-native (`DEC-039` — tidak wajib terpaku isi web `digimong.id`)**, friksi panas nyata (`DEC-033`), 2–3 opsi Hook hot/penasaran per ide, kompetitor, keyword IG SEO & hashtag di `research/` |
| **Strategist & Copywriter** | `agents/copywriter.md` | Claude Sonnet 5.5 / Opus 5.5 | `brief.md` (2–3 opsi Hook hot/penasaran `H1`–`H5`, poin isi kena `DEC-033`, copy kreatif 0% AI generic `DEC-034`, hitungan slide utuh, Pinterest Visual Metaphor, Mode CTA `A1`/`A2`/`B`), `copy.json` IG & FB terpisah, slide copy & script Reels |
| **Visual & Reels Producer** | `agents/visual-reels-producer.md` | **Adaptive Hybrid:** Codex native `image_gen.imagegen` (art/foto metafora) + `tools/brand-frame.mjs` (logo resmi `L1` & CTA presisi) + Remotion Reels | Slide Feed/Carousel `1080×1350` PNG & Faceless Motion Reels `1080×1920` MP4 |
| **QA & Brand Guardian** | `agents/qa-guardian.md` | Claude Haiku 5.5 / OpenCode *(hemat token)* | Validasi checklist guardrails brand, anti-crowding, logo resmi `digimong.id`, CTA WA `0878-9407-2115`, typo, rasio, safe-zone Reels → `qa-report.md` |
| **Publisher & Analyst** | `agents/publisher.md` | **Metricool MCP** (`https://ai.metricool.com/mcp`) *(utama)* / Meta Graph API adapter | Jadwalkan ke IG `@digimong.id` & FB Page, simpan log & tarik insights mingguan |

### Aturan Pilihan Image Generation & Static Visual Production (`DEC-017`, `DEC-018`, `DEC-026`, `DEC-029`–`DEC-032`)
1. **Feed Single 4:5, Slide Carousel 4:5, & Story Highlight 9:16 (Ultra-Minimalist v4 — 2 Mode Produksi + Typography System `T2`):**
   - **TYPOGRAPHY SYSTEM `T2 · HYBRID COVER+CALM` (`DEC-032` — WAJIB):**
     - **Slide 01 / Cover Hook (≤4 kata):** **`Barlow Condensed ExtraBold (800)` ALL-CAPS** dengan tracking lega (`+0.015em` s.d. `+0.02em`) untuk *thumb-stop* instan yang tetap enak dibaca (**DILARANG** memakai font sempit dempet seperti `Anton`!). *(Jika hook ≥5 kata, pakai `Bricolage Grotesque` Sentence Case).*
     - **Slide Isi (`02`..`N-1`) & Slide CTA (`A1`/`A2`):** **Headline = `Bricolage Grotesque ExtraBold (800)` Sentence Case** (+10–15% lebih enak dibaca) + **Subline/URL = `Plus Jakarta Sans`** rata kiri. Logo `digimong.id` (`L1`) selalu `Bricolage Grotesque 800` + titik Kunyit `#f4b400`.
   - **Mode 1 — `Full AI ImageGen` (100% Codex Native `image_gen.imagegen`):** Delegasikan ke provider **`codex`** untuk merender keseluruhan slide (Visual Metaphor, Headline `Bricolage Grotesque`, Logo resmi `L1`, hingga Slide CTA Ultra-Clean `A1`/`A2` atau `B`) secara utuh dan organik — **WAJIB menyertakan acuan visual gold-standard v4** (`brand/feed-v4-references/slide-01-hook-scale-dark.png`, `slide-02-agitate-stamp-light.png`, `slide-05-cta-A1-dark.png`, `brand/templates/cta-A2-light-reference.png`, serta `brand/logo-pack/logo-brand-on-dark.png` / `logo-brand-on-light.png`).
   - **Mode 2 — `Adaptive Hybrid` (`image_gen` + `tools/brand-frame.mjs`):** Codex `image_gen.imagegen` membuat foto metafora + headline `Bricolage Grotesque` bersih tanpa logo/WA kecil; `tools/brand-frame.mjs` memasang **Logo resmi `digimong.id` (`L1`)**, nomor slide, **Mode B Pill**, atau merender **Mode A Dedicated CTA (`A1`/`A2`)** setajam vektor.
   - **Standar Ultra-Minimalist Cover/CTA (`DEC-031`), Slide Isi Padat Mengalir & Anti-Basic (`DEC-036`), Anti-Template Kreatif (`DEC-040`), & Anti-Kaku (`DEC-030`):** Slide 01 Cover (≤4 kata `T2`) & Slide CTA (`A1`/`A2`, HANYA 4 elemen: Logo, 1 Headline 4–6 kata, WA `0878-9407-2115`, `www.digimong.id`) tetap ultra-minimalist; **Slide Isi (`02`..`N-1`) takaran pas `14–22 kata` (maks. 2 baris `Plus Jakarta Sans`, tetap ≥35% whitespace)** dengan bahasa Indonesia natural tidak kaku & poin berbobot non-basic; **DILARANG mendaur ulang template layout yang sama antar postingan (`DEC-040`)** — kunci hanya 4 DNA brand (warna, font `T2`, logo `L1`, kebersihan editorial), selebihnya wajib kreatif & bespoke sesuai topik (0% AI slop)!
   - **Wajib QA inspeksi visual** tiap PNG final (cek font harmony antar slide, ejaan, logo, & nomor WA) sebelum diserahkan ke founder.
2. **Reels Motion Graphics (9:16 `1080×1920` MP4):** Gunakan Remotion (`reels-studio/`, `npm run render:reel`) dengan aset/karakter 3D cutout (dari **Codex `image_gen.imagegen`** atau subagent **`image-generator`** Antigravity → `tools/cutout-sticker.mjs`) + B-roll footage (`tools/fetch-media.mjs`).

---

## 3. Siklus Hidup Konten (`content/YYYY-MM-DD-<slug>/`)

Setiap konten disimpan di satu folder mandiri berisi:
- `brief.md` — hasil riset, angle, pilar konten, tujuan funnel, **hitungan jumlah slide sehat, konsep Visual Metaphor, preset warna, & pilihan Mode CTA (`A1`/`A2`/`B`)**
- `copy.json` — caption Instagram, caption Facebook Page, keyword SEO, 3–5 hashtag, alt-text, target jadwal
- `carousel.json` *(jika Feed/Carousel)* dan/atau `reel.json` *(jika Reels)* — spesifikasi deklaratif per slide/scene
- `assets/` — hasil render final (`slide-01.png`, ..., `reel.mp4`, `cover.png`)
- `qa-report.md` — hasil cek QA Guardian
- `status.json` — status: `idea` → `brief_review` → `draft` → `in_review` → `approved` → `scheduled` → `published`

---

## 4. Mandatory Memory Write-Back (WAJIB Sebelum Selesai!)

Agar **Global Memory** selalu sinkron lintas device dan terbaca oleh cron otomatis berikutnya:
1. Setiap selesai pekerjaan substansial, jalankan:
   ```bash
   node tools/memory.mjs log --actor "<nama-agent>" --action "<aksi>" --summary "<ringkasan>"
   ```
2. Perbarui `memory/STATE.md` (status proyek, konten aktif, next action).
3. Jika founder memberi aturan/preferensi baru (gaya bahasa, format visual, jam tayang, revisi berulang), catat permanen di `memory/DECISIONS.md`.
4. Jika ada konten baru dibuat atau dipublikasikan, catat di `memory/CONTENT-MEMORY.md` & `calendar/queue.json`.
5. Saat founder ingin pindah device atau backup cloud, pastikan semua perubahan ter-commit dan ter-push ke remote Git (`npm run memory:sync-check`).

---

## 5. Safety Gates (TIDAK BOLEH DILANGGAR!)
0. **GATE #0 — Mandatory Format & Visual Style Check (`DEC-035` + `DEC-037` · WAJIB TANYA DULU):** Jika founder memilih ide/topik konten **tanpa menyebutkan formatnya** (*Feed Single*, *Feed Carousel*, *Reels*, atau *Story*) — dan khusus Feed Carousel tanpa menyebutkan style visualnya (**`M1 · Full Metaphor`** vs **`M2 · Metaphor Cover + Topical Inner`**) — **DILARANG** langsung mengasumsikan dan menyusun `brief.md`/`carousel.json`/`reel.json`. **Tanyakan singkat format (dan opsi `M1`/`M2` + rekomendasi) terlebih dahulu**, baru susun paket Gate #1 setelah dipilih.
1. **GATE #1 — Mandatory Pre-Production Review (`DEC-028` · DEFAULT WAJIB):** **DILARANG** langsung men-generate gambar (`image_gen`) atau merender video (`render:reel`) sebelum `brief.md`, rincian slide, konsep Visual Metaphor, pilihan Mode CTA, dan `copy.json` **direview dan disetujui founder terlebih dahulu**. Pengecualian hanya berlaku jika founder secara eksplisit memerintahkan *"langsung sampai selesai semua"*.
2. **GATE #2 — Publish Approval (`DEC-009`):** **DILARANG** mempublikasikan atau menjadwalkan konten berstatus `brief_review`, `draft`, atau `in_review` ke Instagram/Facebook tanpa status **`approved`** eksplisit dari founder.
3. **Brand Guardrails:** **DILARANG** melanggar guardrails di `brand/brand-bible.md` (terutama: no founder photo, no nama pribadi/kota `DEC-019`, pemisahan narasi AI saat jualan jasa web `DEC-003`, zero produk lama, zero klaim kosong/lebay `DEC-015`, **zero simbol `—` + caption bersih tanpa harga/jam buka/simulasi HP + hashtag teriset `DEC-038`**).
4. **Kebebasan Riset & Ide Konten Instagram (`DEC-039` · ANTI-KAKU):** Saat founder meminta riset tren atau cari ide konten Instagram, **JANGAN kaku membatasi topik hanya pada isi/layanan web `www.digimong.id`!** Eksplorasi ide secara bebas & luas sesuai kebutuhan Instagram (tren bisnis, marketing, psikologi pembeli, opini tajam, edukasi digital/web/AI umum, cerita lapangan). Cukup hubungkan ke layanan/fakta web `digimong.id` (`brand/proof-bank.md`) **hanya jika topiknya memang berhubungan secara natural**.
5. **Keamanan Rahasia:** **DILARANG** menyimpan token/API key/secret di dalam file git. Gunakan environment variable / `.env` (ter-ignore di `.gitignore`) atau T3 `request_secret` / MCP OAuth.
