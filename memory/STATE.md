# Global State — digimong.id Social Media Team

> **Last Updated:** 2026-12-15 10:44 WIB
> **Updated By:** lead-orchestrator
> **Active Phase:** Phase 1 Pre-Production 100% COMPLETE — Ready for Live IG Rebrand & Batch 1 / 3 Pinned Posts Production

## 1. Fokus Saat Ini
- **Persiapan Pra-Produksi 100% SELESAI (`DEC-025`):**
  - **Workspace Tunggal Resmi (`DEC-022`):** Seluruh proyek, aset, engine, & Global Memory terpusat di **`C:\Sosmed Digimong`** (`workspaceRoot` T3 Code sudah diarahkan permanen ke sana; isi folder duplikat lama dibersihkan).
  - **Rebrand Kit Lengkap Siap Upload (`brand/digimong-ig-rebrand-kit-v3.zip`):** Avatar pure typography `digimong.id` + Logo Pack 3 varian (`brand/logo-pack/`), 4 Cover Highlight ikon saja (`Layanan · Projek · Testimoni · FAQ`), **8 Slide Story Highlight 9:16** siap upload (`brand/profile-assets/stories/`), dan panduan bio/link (`brand/profile-rebrand-v3.md`).
  - **Operasional Mingguan & Lead Handling:** Jadwal tayang 4x/minggu WIB terkunci di `calendar/cadence.json`, template balasan DM & komentar siap pakai di `brand/dm-reply-templates.md`, serta folder drop bukti asli di `brand/real-proof/`.
  - **Engine Produksi Terverifikasi:** Feed Editorial Photo-Conceptual v3 via Codex native `image_gen.imagegen` (4 preset warna teks + Hook-Driven Visual Metaphor + 8 referensi permanen di `brand/feed-v3-references/`) & Reels Creative Motion Director v2 via Remotion (`reels-studio/` + `tools/fetch-media.mjs`).
- **Integrasi & Backup Aktif (`DEC-027`):**
  - **Metricool MCP (`https://ai.metricool.com/mcp`):** Sudah terdaftar di T3 Code — tinggal otorisasi login OAuth Metricool 1x di T3 Code agar langsung bisa auto-schedule & tarik Insights (tetap patuh Safety Gate: hanya posting yang berstatus `approved`).
  - **GitHub Private Repo:** Tersambung ke `https://github.com/jihatnurrobbi/agent-sosmed-digimong` (`main`) untuk sinkronisasi Global Memory & aset lintas device.
  - **Pexels / Pixabay B-Roll Reels:** Slot `PEXELS_API_KEY` & `PIXABAY_API_KEY` siap di `.env.example` (menunggu input aman via `request_secret` jika founder ingin menambahkan sekarang).
- **Menunggu dari Founder:** (1) Klik otorisasi OAuth Metricool di T3 Code + (opsional) input API key gratis Pexels/Pixabay untuk Reels, (2) lanjut produksi **3 Pinned Posts perdana** atau **Batch Konten Minggu 1**.

## 2. Status Sistem & Integrasi
| Komponen | Status | Catatan |
| :--- | :--- | :--- |
| Workspace Tunggal & Global Memory | **READY & SYNCED** | `C:\Sosmed Digimong` → GitHub Private `jihatnurrobbi/agent-sosmed-digimong` (`main`) |
| Brand Bible, Proof Bank & Script Playbook | **READY** | `brand/brand-bible.md`, `brand/proof-bank.md` (live `www.digimong.id`), `brand/content-pillars.md`, `brand/script-playbook.md` (`DEC-014`/`DEC-015`/`DEC-019`) |
| Logo Pack, Highlights & Story Slides v3 | **READY** | Pure typographic `digimong.id` 3 varian (`brand/logo-pack/`), 4 Cover Highlight ikon saja, **8 Slide Story Highlight 9:16 via Codex `image_gen.imagegen` gaya Editorial Photo-Conceptual v3** (`brand/profile-assets/stories/`), & ZIP all-in-one `brand/digimong-ig-rebrand-kit-v3.zip` (`DEC-020`/`DEC-021`/`DEC-025`/`DEC-026`) |
| Cadence, DM Playbook & Real-Proof Folder | **READY** | `calendar/cadence.json` (4x/minggu WIB), `brand/dm-reply-templates.md` (7 skenario), `brand/real-proof/` (`DEC-025`) |
| Feed / Carousel Production (4:5 PNG) | **READY (APPROVED · STYLE v3)** | **Utama (`DEC-017`/`DEC-018`/`DEC-023`/`DEC-024`/`DEC-026`):** Codex native `image_gen.imagegen` (ChatGPT Plus, 0% coding) gaya **Editorial Photo-Conceptual v3**, 4 preset warna teks, Hook-Driven Visual Metaphor, 8 referensi permanen di `brand/feed-v3-references/`. |
| Creative Motion Director Reels (Remotion v2) | **READY** | `reels-studio/`: Adaptive 3-theme pure-wordmark Masthead, 6 custom transitions, 7 bespoke storytelling scenes + `tools/cutout-sticker.mjs` + `edge-tts` WordBoundary + SFX/BGM (`npm run render:reel`) |
| Autonomous Footage & Photo Sourcing | **READY** | `tools/fetch-media.mjs` (`npm run media:fetch`): Openverse + Wikimedia CC0/CC-BY + slot opsional `PEXELS_API_KEY`/`PIXABAY_API_KEY` di `.env` (`DEC-013`/`DEC-027`) |
| External Agent Skills (12 Skills) | **READY** | Terpasang di `.agents/skills/` & `.claude/skills/` |
| Metricool MCP Auto-Scheduler & Insights | **REGISTERED (AWAITING OAUTH)** | `https://ai.metricool.com/mcp` terdaftar di T3 Code (`DEC-027`); tinggal klik Authorize OAuth 1x |

## 3. Next Recommended Actions
1. Founder memasang Avatar, Bio v3, 3 Link Bio, 8 Slide Story Highlight + 4 Cover Highlight dari `C:\Sosmed Digimong\brand\digimong-ig-rebrand-kit-v3.zip` ke `@digimong.id`.
2. Setelah profil rapi, mulai produksi **3 Pinned Posts perdana** (fondasi grid atas) atau **Batch Konten Minggu 1** (4 konten sesuai `calendar/cadence.json`).
3. Mulai mengisi `C:\Sosmed Digimong\brand\real-proof\` setiap kali ada screenshot projek atau testimoni asli baru.

- 14 Des 2026 — Dua Story Projek v3 di brand/profile-assets/stories sudah lolos pemeriksaan ejaan. Ukuran asli 948 × 1659 px, perlu penyesuaian ke 9:16 sebelum pengemasan ulang.

- 2026-12-14 · Tiga Story FAQ di brand/profile-assets/stories diperbarui via imagegen dan lolos QA teks. Menunggu review sebelum pengemasan ulang.
- 2026-12-14 · Tiga PNG Layanan di brand/profile-assets/stories diperbarui dan lolos QA teks. Rasio mendekati 9:16 dengan selisih lebar 0,5 piksel. Menunggu review dan pengemasan ulang.
