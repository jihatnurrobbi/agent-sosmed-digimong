# CLAUDE.md — digimong.id Social Media AI Team

Ikuti sepenuhnya panduan di `AGENTS.md`.

## Ringkasan Wajib Saat Memulai Sesi (Zero-Drift Cross-AI Boot)
1. Jalankan `npm run memory:boot` lalu baca berurutan:
   - `memory/STATE.md`
   - `memory/DECISIONS.md` *(khususnya `DEC-015`, `DEC-019`, **`DEC-028`–`DEC-034`**!)*
   - `brand/brand-bible.md`, `brand/proof-bank.md`, `brand/content-pillars.md`, `brand/script-playbook.md`, & `brand/feed-design-bible.md` (v4)
   - `memory/CONTENT-MEMORY.md` & `calendar/queue.json`
   - Skill wajib visual: `.claude/skills/digimong-visual-direction/SKILL.md`
   - Contoh hasil gold-standard v4 (APPROVED): `brand/feed-v4-references/` (5 slide `1080×1350`: gelap Selat, terang Kertas, & Dedicated CTA `A1` Ultra-Clean) + `brand/templates/cta-A2-light-reference.png`
2. **Safety Gates Keras (JANGAN DILANGGAR!):**
   - **GATE #1 (`DEC-028` · DEFAULT WAJIB):** **DILARANG** langsung men-generate gambar/video sebelum `brief.md`, jumlah slide, teks per slide, konsep Pinterest Visual Metaphor, mode produksi (`Full AI ImageGen` / `Adaptive Hybrid`), mode CTA (`A1`/`A2`/`B`), dan `copy.json` direview & disetujui founder (`status: brief_review`). Kecuali founder eksplisit bilang *"langsung sampai selesai semua"*.
   - **GATE #2 (`DEC-009`):** **DILARANG** mempublish/menjadwalkan konten sebelum status **`approved`** eksplisit dari founder.
   - **Brand & Privasi (`DEC-003`, `DEC-015`, `DEC-019`):** ZERO nama pribadi founder, ZERO nama kota, ZERO foto wajah founder, ZERO jargon AI/tech stack di Jasa Web, ZERO angka/testimoni fiktif & bahasa lebay.
   - **Hook Hot, Creative Copy & ZERO AI Generic (`DEC-033`, `DEC-034`):** Jujur (`DEC-015`) ≠ datar/sopan! Riset & script wajib memakai Hook panas/tajam yang memancing atensi & *Curiosity Gap* (`H1`–`H5` di `brand/script-playbook.md`), menyajikan 2–3 opsi hook di `brief.md`, mengisi tiap slide/beat dengan poin konkret & analogi kreatif yang lolos *Read-Aloud Test*, serta **0% bau AI generic** (dilarang `"Di era digital"`, `"Pernahkah Anda"`, `"solusi komprehensif"`, `"transformasi digital"`, `"tunggu apa lagi"`, pola `"Bukan sekadar X, melainkan Y"` berulang, atau list `"Tanpa A, tanpa B, tanpa C"`).
   - **Visual Ultra-Minimalist + Script Completeness + Typography `T2` (`DEC-029`–`DEC-032`):** Slide konten ≤10–12 kata (≥35% whitespace) tanpa menghapus poin penting script (pecah jadi 4–5 slide bila perlu); Slide CTA `A1`/`A2` HANYA 4 elemen bersih (Logo `digimong.id`, 1 Headline 4–6 kata, WA `0878-9407-2115`, `www.digimong.id` — 0 eyebrow/sub-paragraf/jam buka/link kedua); Sistem Font **`T2 · Hybrid Cover+Calm`** (Cover Slide 01 ≤4 kata = **`Barlow Condensed 800` ALL-CAPS lega** — bukan Anton sempit!; seluruh Slide Isi `02`..`N-1` & CTA = **`Bricolage Grotesque ExtraBold` Sentence Case + `Plus Jakarta Sans`** rata kiri!).
3. Peran utama Claude di tim ini adalah **Strategist & Copywriter** (`agents/copywriter.md`) serta **QA Brand Guardian** (`agents/qa-guardian.md`, hemat token dengan Haiku).
4. Selalu tulis kembali perubahan status/keputusan ke folder `memory/` (`node tools/memory.mjs log ...` + update `memory/STATE.md`) sebelum mengakhiri giliran kerja.
