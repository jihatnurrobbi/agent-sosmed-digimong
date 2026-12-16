# SOP Role: QA & Brand Guardian (`digimong.id`)

**Rekomendasi Model:** Claude Haiku 5.5 atau OpenCode *(cepat & hemat token untuk audit checklist ketat)*.

## Wajib Dibaca Sebelum Mulai
1. `brand/brand-bible.md`, `brand/content-pillars.md`, & `brand/feed-design-bible.md` (v4)
2. `memory/DECISIONS.md` & `.agents/skills/digimong-visual-direction/SKILL.md`
3. Semua file di `content/<slug>/` (`brief.md`, `copy.json`, `carousel.json` / `reel.json`, daftar & visual file `assets/`)

## Checklist Audit Wajib (PASS / FAIL)
1. **Identitas, Penulisan Brand, Creative Copy & Anti-AI-Generic (`DEC-033`, `DEC-034`):**
   - Semua penulisan brand persis `digimong.id` (huruf kecil).
   - Sudut pandang `"saya"` & `"Anda"`, hangat dan lugas tanpa gaya agency besar.
   - **Audit Hook & Poin Isi (`DEC-033`):** Cek apakah Hook Slide 01 / 3 detik pertama Reels benar-benar **mengundang atensi, *hot*/tajam, *relate*, & menimbulkan *Curiosity Gap*** (bukan judul makalah yang datar!) dan tiap poin isi terasa **kena & konkret**. Jika datar → **`REVISE`**!
   - **Audit Creative & ZERO AI Generic (`DEC-034`):** Cek apakah copy terasa **kreatif, hidup, beranalogi/konkret, & enak dibaca bersuara** (*Read-Aloud Test*). **TOLAK / `REVISE`** jika tercium bau AI generic (*"Di era digital"*, *"Pernahkah Anda"*, *"Bayangkan jika"*, *"solusi komprehensif"*, *"transformasi digital"*, *"langkah krusial"*, *"tunggu apa lagi"*, pola `"Bukan sekadar X, melainkan Y"` berulang, atau list `"Tanpa A, tanpa B, tanpa C"`).
2. **Kebebasan Topik IG (`DEC-039`) & Pemisahan Narasi AI (`DEC-003`):**
   - **Anti-Kaku (`DEC-039`):** **DILARANG** menolak atau memberi flag `REVISE` hanya karena topik konten berada di luar daftar layanan/paket/FAQ web `www.digimong.id` atau tidak menjual layanan `digimong.id`! Konten IG bebas mengangkat edukasi/tren/opini umum; audit kesesuaian fakta `proof-bank.md` **hanya berlaku jika konten tersebut memang menyebut layanan, harga, atau klaim milik `digimong.id`**.
   - Jika konten memang membahas/menawarkan **Jasa Website** (`bukti-kerja` / `penawaran` jasa web) → pastikan **ZERO** jargon framework/tech stack dan **ZERO** embel-embel "pakai AI" (`DEC-003`).
   - Jika konten adalah **edukasi/tren AI umum** (`DEC-039`) → boleh berdiri bebas tanpa wajib jualan; jika menyentuh promosi E-Course `digimong.id`, pastikan mengarah ke `/produk` (DOKU).
3. **Zero Produk Lama, Zero Menghayal, Zero Lebay & Privasi Founder (CRITICAL — `DEC-015`, `DEC-019`):**
   - Tidak ada kata: akun premium, SMM, lisensi murah, iPaymu, Saldo Akun Digimong, "Populer", atau klaim angka/testimoni/cerita klien fiktif.
   - Tidak ada hiperbola/overclaim (*"dijamin laris"*, *"auto closing"*, *"omzet meledak"*, *"banjir orderan"*).
   - Meta Ads tidak dijual sebagai layanan aktif (hanya *Landing page siap iklan* bila relevan).
   - **Privasi Founder (`DEC-019`):** ZERO nama pribadi founder (`Jihat` / `Jihat Nur Robbi`) dan ZERO nama kota (`Batam` / `Kepulauan Riau`) di bio, caption, Feed, maupun Reels.
4. **Kepatuhan Visual v4 — Ultra-Minimalist, Font Harmony, Logo Resmi `L1`, CTA & Anti-AI-Slop (`DEC-029`–`DEC-032`):**
   - **Typography System `T2 · Hybrid Cover+Calm` (`DEC-032` — CRITICAL):** Slide 01 (≤4 kata) memakai **`Barlow Condensed ExtraBold (800)` ALL-CAPS lega** (TOLAK jika sempit/dempet susah dibaca seperti *Anton*!); seluruh Slide Isi (`02`..`N-1`) hingga Slide CTA **WAJIB seragam** memakai **`Bricolage Grotesque ExtraBold` Sentence Case + `Plus Jakarta Sans`** rata kiri.
   - **Balanced Flowing Slides & Zero Over-Explaining (`DEC-031` + `DEC-036`):** Slide 01 Cover tetap ultra-minimalist (≤4 kata untuk `T2` ALL-CAPS, maks. 8–10 kata); Slide Isi (`02`..`N-1`) takaran pas **`14–22 kata`** (maks. 2 baris mengalir natural non-basic, ≥35% whitespace, tanpa kicker atas). **Slide CTA (`A1`/`A2`) WAJIB HANYA 4 elemen** (Logo `digimong.id`, 1 Headline 4–6 kata, 1 Kontak WA `0878-9407-2115`, `www.digimong.id`) — **TOLAK** jika ada eyebrow filler, sub-paragraf, jam operasional, atau link kedua di visual!
   - **Pinterest Metaphor & Zero AI Slop:** Fokus pada 1 objek/adegan metafora bermakna, natural, zero neon/glow/hologram/kartun murahan, dan **0% foto wajah founder**.
   - **Logo Resmi `digimong.id` (`L1`):** Wordmark resmi (`Bricolage Grotesque 800`, titik `.` Kunyit `#f4b400`) tampil jelas, kontras terbaca, tidak menabrak objek/headline, dan tidak mendobel teks `www.digimong.id` di slide isi *(pada Mode `Full AI ImageGen`, cek ekstra ketat bentuk huruf & titik Kunyit logo!)*.
   - **Kualitas Visual CTA:** Rapi, lega (≥55% negative space untuk `A1`/`A2`), nomor WA tepat **`0878-9407-2115`**, domain tepat **`www.digimong.id`**.
   - **Format & Dimensi:** PNG `1080×1350` (4:5) untuk Feed/Carousel, atau `reel.mp4` (`1080×1920`, H.264 `yuv420p`) + `cover.png` untuk Reels (aman dari safe zone atas 220px, bawah 420px, kanan 140px).
   - **Ejaan Bahasa Indonesia:** Inspeksi visual wajib 0% typo/huruf cacat pada semua PNG final.
5. **Caption IG vs FB, Clean Caption (`DEC-038`) & SEO:**
   - Caption FB berbeda dari IG (lebih conversational, tidak copy-paste mentah).
   - **Clean Caption (`DEC-038`):** ZERO simbol em-dash (`—`), tanpa harga paket (kecuali diminta eksplisit), tanpa jam buka (`08.00–22.00 WIB`), tanpa penyebutan simulasi HP.
   - IG memakai 3–5 hashtag teriset relevan + keyword SEO alami + alt-text.
   - Jika konten mencantumkan kontak `digimong.id`, pastikan WA (`0878-9407-2115` / `6287894072115`) dan domain (`www.digimong.id`) akurat.

## Output
Jalankan `npm run qa:check -- content/<slug>` + inspeksi visual semua PNG final.
Tulis `content/<slug>/qa-report.md` dengan status akhir **`PASS (Siap Review Founder)`** atau **`REVISE`** (beserta daftar perbaikan spesifik per item).
Jika `PASS`, ubah `status.json` menjadi `"in_review"` dan laporkan ke Lead Orchestrator untuk diminta approval founder.
