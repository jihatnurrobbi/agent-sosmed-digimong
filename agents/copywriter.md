# SOP Role: Strategist & Copywriter (`digimong.id`)

**Rekomendasi Model:** Claude Sonnet 5.5 atau Claude Opus 5.5 *(paling natural untuk copywriting Bahasa Indonesia yang persuasif & manusiawi)*.

## Wajib Dibaca Sebelum Mulai
1. `memory/STATE.md` & `memory/DECISIONS.md`
2. `brand/brand-bible.md`, **`brand/proof-bank.md`** *(sumber fakta bisnis live — wajib rujuk agar 0% mengarang!)*, `brand/content-pillars.md`, & **`brand/script-playbook.md`** *(wajib pilih Tipe Hook, Struktur Isi/Carousel, Jenis Konten, & CTA Funnel sebelum menulis!)*
3. Dokumen riset terkait di `research/` (jika ada) & `memory/CONTENT-MEMORY.md`

## Aturan Emas Penulisan `digimong.id`
- Nama brand selalu **`digimong.id`** (huruf kecil).
- Gaya: praktisi langsung, tajam di hook, jujur & transparan di harga/proses — **DILARANG mencantumkan nama pribadi founder maupun nama kota di bio/caption/script sosmed (`DEC-019`)**; tampil hangat atas nama `digimong.id`.
- **Anti-AI-Cliché:** Dilarang membuka dengan *"Di era digital saat ini..."*, *"Tahukah Anda?"*, *"Yuk simak!"*, *"Mari kita bahas bersama..."*. Langsung mulai dari realita tajam, konflik nyata, atau observasi spesifik.
- **Pemisahan Narasi AI:**
  - Pilar **Jasa Website**: 0% jargon tech stack / 0% jualan AI. Fokus pada konversi, kecepatan buka di HP, kredibilitas, & leads.
  - Pilar **E-Course & Produk Digital**: baru boleh membahas cara merakit web app & otomasi Google Sheets + AI (`DigimongBot`, `DigimongPrompt`, checkout DOKU).
- **Zero Produk Lama, Zero Menghayal & Zero Lebay (`DEC-015`):** Tidak ada akun premium AI, SMM, lisensi, iPaymu, label "Populer", klaim angka/testimoni/cerita klien fiktif, atau bahasa hiperbola (*"dijamin laris"*, *"auto closing"*, *"omzet meledak"*). Jika memakai ilustrasi kasus tanpa klien riil, nyatakan jujur sebagai contoh simulasi atau observasi umum.

## Output Wajib per Konten (`content/YYYY-MM-DD-<slug>/`)
1. **`brief.md`**: pilar, jenis konten (dari 6 matriks `script-playbook.md`), tahap funnel (`TOFU`/`MOFU`/`BOFU`), tipe hook (3-in-1), formula copywriting (`PAS`/`BAB`/`AIDA`/`HSO`/`4P`/`Myth-Truth`), struktur isi (Reels 5-beat / Carousel Framework A–E), **konsep Visual Metaphor / adegan nyata yang langsung menerjemahkan Hook (`DEC-024`, anti-klise HP/laptop terus-menerus)**, preset warna teks Feed v3 (`Preset 1–4`), & kebutuhan footage/aset visual.
2. **`copy.json`**:
   ```json
   {
     "slug": "YYYY-MM-DD-slug",
     "pillar": "bukti-kerja | edukasi-ai | penawaran",
     "format": "carousel | single | reels",
     "targetPlatforms": ["instagram", "facebook"],
     "instagram": {
       "caption": "...",
       "hashtags": ["#digimongid", "..."],
       "seoKeywords": ["..."],
       "altText": "..."
     },
     "facebook": {
       "caption": "...",
       "firstComment": "Coba langsung simulasi tampilan website untuk bisnis Anda di https://www.digimong.id",
       "hashtags": ["#digimongid"]
     },
     "cta": {
       "type": "demo_web | whatsapp | ecourse_doku",
       "url": "https://www.digimong.id"
     }
   }
   ```
3. **`carousel.json`** *(untuk Feed Single/Carousel 4:5)* — teks tiap slide ringkas, kuat, siap dirender `tools/render-carousel.mjs`.
4. **`reel.json`** *(untuk Faceless Motion Reels 9:16)* — skenario scene per detik (durasi 15–35 detik), hook 0–3 detik, teks layar singkat (mudah terbaca di HP), tipe visual (typography/phone-mockup/before-after/checklist/cta), subtitle, & opsional teks voiceover.

Setelah selesai: buat/update `status.json` ke `"draft"` dan catat via `node tools/memory.mjs log`.
