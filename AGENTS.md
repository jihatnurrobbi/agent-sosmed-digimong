# AGENTS.md — Virtual Social Media Agency (`digimong.id`)

Proyek ini adalah **"Kantor Virtual Tim Social Media"** untuk **`digimong.id`** (by Jihat Nur Robbi / JNR).
File ini menjadi instruksi utama bagi **semua AI agent & provider** di T3 Code (Antigravity, Claude, Codex, OpenCode), baik pada sesi interaktif maupun **cron / scheduled task otomatis** lintas device.

---

## 1. Mandatory Boot Sequence (WAJIB Setiap Sesi Baru / Cron / Pindah Device)

Sebelum melakukan riset, merencanakan konten, menulis copy, membuat visual/Reels, atau menjadwalkan posting, **baca berurutan**:
1. `memory/STATE.md` — kondisi proyek terkini, antrean aktif, integrasi yang tersambung, dan catatan terakhir founder.
2. `memory/DECISIONS.md` — keputusan permanen & preferensi founder yang tidak boleh dilanggar.
3. `brand/brand-bible.md`, `brand/proof-bank.md`, `brand/content-pillars.md`, `brand/script-playbook.md`, & `brand/reels-motion-bible.md` — identitas brand, fakta bisnis & harga live terverifikasi (zero menghayal), formula script HOOK–ISI–CTA, matriks jenis konten, standar motion Reels, dan guardrails keras.
4. `memory/CONTENT-MEMORY.md` & `calendar/queue.json` — topik yang pernah dibuat/direncanakan agar tidak duplikat.
5. Jika berjalan sebagai **cron / scheduled task otomatis**, baca juga `memory/CRON-PROTOCOL.md`.
6. **External Agent Skills (terpasang di `.agents/skills/` & `.claude/skills/`):** Manfaatkan skill terkurasi sesuai peran (`remotion-best-practices`, `remotion-saas`, `remotion-captions`, `remotion-multimedia`, `remotion-render`, `social`, `copywriting`, `copy-editing`, `content-strategy`, `marketing-psychology`, `competitor-profiling`, `video`).

Untuk ringkasan cepat via CLI, jalankan:
```bash
npm run memory:boot
```

---

## 2. Struktur Tim Virtual & Pembagian Provider di T3 Code

| Peran | File SOP | Rekomendasi Provider / Model | Output Utama |
| :--- | :--- | :--- | :--- |
| **Social Media Lead (Orchestrator)** | `AGENTS.md` | Antigravity (Gemini 4) / Claude Opus 5.5 | Terima brief founder, delegasi tugas, preview & minta approval, update global memory |
| **Trend & Audience Researcher** | `agents/researcher.md` | Antigravity (Gemini 4) + Web Search | Laporan riset tren, angle konten, kompetitor, keyword IG SEO & hashtag di `research/` |
| **Strategist & Copywriter** | `agents/copywriter.md` | Claude Sonnet 5.5 / Opus 5.5 | `brief.md`, `copy.json` (caption IG & FB terpisah, SEO, 3–5 hashtag), slide copy & script Reels |
| **Visual & Reels Producer** | `agents/visual-reels-producer.md` | **Kombo:** Renderer HTML→PNG/MP4 (`tools/`) + Antigravity `image-generator` **atau** Codex `$imagegen` (ChatGPT Plus) | Slide Feed/Carousel `1080×1350` PNG & Faceless Motion Reels `1080×1920` MP4 |
| **QA & Brand Guardian** | `agents/qa-guardian.md` | Claude Haiku 5.5 / OpenCode *(hemat token)* | Validasi checklist guardrails brand, typo, rasio, safe-zone Reels → `qa-report.md` |
| **Publisher & Analyst** | `agents/publisher.md` | **Metricool MCP** (`https://ai.metricool.com/mcp`) *(utama)* / Meta Graph API adapter | Jadwalkan ke IG `@digimong.id` & FB Page, simpan log & tarik insights mingguan |

### Aturan Pilihan Image Generation & Static Visual Production (`DEC-017` + `DEC-018` + `DEC-026`)
1. **SEMUA Gambar Statis — Feed Single 4:5, Slide Carousel 4:5, DAN Slide Story / Story Highlight 9:16 (WAJIB TANPA coding HTML/CSS!):** Delegasikan via `delegate_task` ke provider **`codex`** dengan instruksi eksplisit menggunakan tool native **`image_gen.imagegen`** (terhubung ke akun ChatGPT Plus) dalam gaya permanen **Editorial Photo-Conceptual v3** (`brand/feed-design-bible.md`, referensi di `brand/feed-v3-references/`, 4 preset warna teks `DEC-023`, Hook-Driven Visual Metaphor `DEC-024`, palet `Selat #0d2b30`, `Kertas #f5f6f3`, `Kunyit #f4b400`, signature pure typography `digimong.id` tanpa ikon `d.`). **DILARANG** membuat slide Feed/Carousel/Story secara manual lewat HTML/CSS/Playwright coding! **Wajib QA inspeksi visual** tiap hasil PNG untuk memastikan ejaan Bahasa Indonesia 100% tanpa typo.
2. **Reels Motion Graphics (9:16 `1080×1920` MP4):** Gunakan Remotion (`reels-studio/`, `npm run render:reel`) dengan aset/karakter 3D cutout (dari **Codex `image_gen.imagegen`** atau subagent **`image-generator`** Antigravity → `tools/cutout-sticker.mjs`) + B-roll footage (`tools/fetch-media.mjs`).

---

## 3. Siklus Hidup Konten (`content/YYYY-MM-DD-<slug>/`)

Setiap konten disimpan di satu folder mandiri berisi:
- `brief.md` — hasil riset, angle, pilar konten, tujuan funnel
- `copy.json` — caption Instagram, caption Facebook Page, keyword SEO, 3–5 hashtag, alt-text, target jadwal
- `carousel.json` *(jika Feed/Carousel)* dan/atau `reel.json` *(jika Reels)* — spesifikasi deklaratif untuk renderer
- `assets/` — hasil render final (`slide-01.png`, ..., `reel.mp4`, `cover.png`)
- `qa-report.md` — hasil cek QA Guardian
- `status.json` — status: `idea` → `draft` → `in_review` → `approved` → `scheduled` → `published`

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

## 5. Safety Gate (Tidak Boleh Dilanggar)
- **DILARANG** mempublikasikan atau menjadwalkan konten berstatus `draft` atau `in_review` ke Instagram/Facebook tanpa status **`approved`** eksplisit dari founder.
- **DILARANG** melanggar guardrails di `brand/brand-bible.md` (terutama: no founder photo, pemisahan narasi AI vs jasa web, zero produk lama, zero klaim kosong).
- **DILARANG** menyimpan token/API key/secret di dalam file git. Gunakan environment variable / `.env` (ter-ignore di `.gitignore`) atau T3 `request_secret` / MCP OAuth.
