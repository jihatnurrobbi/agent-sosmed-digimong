# Feed Design Bible v4 — `digimong.id` (Editorial Minimalist, Pinterest Visual Metaphor & Dual CTA System)

> **Status:** **APPROVED & LOCKED** Permanent Feed Visual Direction (`DEC-017`, `DEC-018`, `DEC-023`, `DEC-024`, `DEC-028`–`DEC-032`).
> **Skill Terkait:** `.agents/skills/digimong-visual-direction/SKILL.md` (wajib dibaca sebelum desain/review).
> **PRIMARY Approved Gold-Standard Set (v4 — WAJIB Jadikan Acuan Utama):** **`brand/feed-v4-references/`** — 5 slide final yang disetujui founder (`slide-01-hook-scale-dark.png`, `slide-02-agitate-stamp-light.png`, `slide-03-solution-strainer-dark.png`, `slide-04-payoff-tea-coin-light.png`, `slide-05-cta-A1-dark.png`), ditambah `brand/logo-pack/` & `brand/templates/cta-A1-dark-reference.png` / `cta-A2-light-reference.png` *(arsip gaya awal v3 tetap tersimpan di `brand/feed-v3-references/`)*.
> **2 Mode Produksi Resmi (Pilih di Tahap Brief — `DEC-032`):**
> - **Mode 1 · `Full AI ImageGen` (100% Codex Native `image_gen.imagegen`):** Seluruh slide (Visual Metaphor, Headline, Logo resmi `L1`, hingga Slide CTA `A1`/`A2` atau `B`) dirender utuh oleh Codex `image_gen` untuk menyatukan tekstur, pencahayaan, & komposisi secara artistik maksimal. **WAJIB** melampirkan acuan gambar resmi (`brand/logo-pack/logo-brand-on-dark.png` / `logo-brand-on-light.png` & `brand/templates/cta-A1-dark-reference.png` / `cta-A2-light-reference.png`) agar font, logo, & layout 100% selaras.
> - **Mode 2 · `Adaptive Hybrid` (`image_gen` + `tools/brand-frame.mjs`):** Codex `image_gen` membuat foto metafora + headline bersih tanpa logo/WA kecil; `tools/brand-frame.mjs` memasang Logo resmi `L1`, nomor slide, serta merender CTA `A1`/`A2`/`B` setajam vektor.
> - **ATURAN ANTI-KAKU (WAJIB):** Template HTML adalah alat bantu presisi, **bukan penjara kaku** — adaptasikan layout secara kreatif bila komposisi foto menuntutnya!
> - **SISTEM TIPOGRAFI RESMI `T2 · HYBRID COVER+CALM` (`DEC-032` — WAJIB):**
>   - **Slide 01 / Cover Hook Pendek (≤4 kata):** **`Barlow Condensed ExtraBold (800)` ALL-CAPS** dengan **tracking lega (`+0.015em` s.d. `+0.02em`)** — *thumb-stop* maksimal dan tetap lega terbaca untuk Bahasa Indonesia (**DILARANG** pakai *Anton* ultra-sempit dempet!). *(Bila hook ≥5 kata, pakai `Bricolage Grotesque` Sentence Case).*
>   - **Slide Isi (`02`..`N-1`) & Slide CTA (`A1`/`A2`):** **Headline = `Bricolage Grotesque ExtraBold (800)` Sentence Case** (nyaman & 10–15% lebih cepat dibaca) + **Subline & URL = `Plus Jakarta Sans` Sentence Case rata kiri**.
>   - **Logo `digimong.id` (`L1`):** Selalu **`Bricolage Grotesque ExtraBold (800)`** huruf kecil rapat + titik `.` Kunyit `#f4b400`.

---

## 0. Mandatory Pre-Production Gate (`DEC-028`)

Sebelum satu pun slide di-generate:
1. Susun `brief.md`, rincian jumlah slide ideal, copy per slide (sudah lolos Anti-Crowding Budget), konsep **Visual Metaphor**, preset warna, pilihan **Mode CTA (`A1` / `A2` / `B`)**, dan `copy.json`.
2. **BERHENTI & MINTA REVIEW FOUNDER TERLEBIH DAHULU.**
3. Baru jalankan `image_gen` + `brand-frame.mjs` setelah founder memberi persetujuan (kecuali founder sejak awal memerintahkan eksplisit *"langsung sampai selesai semua"*).

---

## 1. Aturan Anti-Crowding, Whitespace & Dynamic Slide Sizing (`DEC-029`)

Masalah terbesar desain sosmed yang terasa "ramai/penuh" adalah menumpuk terlalu banyak blok teks di atas foto. Aturan keras berikut berlaku untuk **setiap slide 4:5 (`1080×1350 px`)**:

### A. Budget Elemen & Teks — **ULTRA-MINIMALIST RULE (`DEC-031`)**
> **Hukum Emas:** Jika sebuah teks/info masih bisa dipindah ke **Caption**, **HAPUS dari visual!** Visual harus selega, setenang, dan sesimpel poster studio papan atas — **ZERO filler, ZERO over-explaining**.

| Jenis Slide | Elemen Teks yang Diizinkan | Batas Kata | DILARANG KERAS |
| :--- | :--- | :--- | :--- |
| **Slide 01 (Cover / Hook)** | **Default terbaik:** **1 Headline raksasa (`2–5 kata`) SAJA** + 1 Visual Metaphor.<br>*(Opsional: Kicker super singkat `2 kata` di atas Headline, TANPA subline — ATAU 1 micro-line `≤6 kata` di bawah Headline, TANPA kicker).* | Total **≤8 kata** di visual | Menumpuk Kicker + Headline + Subline; kalimat penjelas panjang; badge/label filler! |
| **Slide Isi (`02`..`N-1`)** *(Updated `DEC-036`)* | **1 Headline tajam (`3–5 kata`)** + **body mengalir `10–16 kata` (maks. 2 baris `Plus Jakarta Sans`)** dengan bahasa Indonesia natural tidak kaku & poin non-basic (*insider insight*, bukan nasihat permukaan). | Total **14–22 kata** di visual (tetap ≥35% whitespace) | Kicker/eyebrow di atas headline, teks >2 baris panjang, bahasa telegram kaku, poin klise/terlalu basic, badge/disclaimer! |
| **Slide CTA Khusus (`A1`/`A2`)** | **HANYA 4 elemen bersih total (≥55% negative space):**<br>1. Logo `digimong.id` (kiri atas)<br>2. **1 Headline ajakan singkat (`4–6 kata`)**<br>3. **1 Kontak WhatsApp `0878-9407-2115`**<br>4. **`www.digimong.id`** (kaki bawah) | Headline **≤7 kata** saja | **ZERO** eyebrow/kicker (*"DISKUSI AWAL GRATIS"*), **ZERO** paragraf sub-teks (*"tanpa kewajiban..."*), **ZERO** jam operasional (*"08.00–22.00 WIB"*), **ZERO** link kedua (*"Simulasi HP →"*)! |

### B. Negative Space (Whitespace) & Pacing Dinamis
- **Minimal 30–35% kanvas harus bernapas (ruang kosong tenang)** — baik berupa dinding studio gelap Selat `#0d2b30`, studio terang Kertas `#f5f6f3`, atau area latar lembut yang tidak diganggu teks/properti.
- **Content-First Slide Sizing:** Jangan pernah memaksakan materi 3–4 poin masuk ke 2 slide hanya karena kebiasaan. Hitung jumlah slide jujur (**1 ide utama = 1 slide**):
  - **Single Post + CTA:** **2 slide** (`01` Hook/Insight murni → `02` Dedicated CTA `A1`/`A2`).
  - **Problem → Solution + CTA:** **3–4 slide** (`01` Hook Masalah → `02` Akar Masalah/Kontras *(opsional)* → `03` Solusi Metafora → `04` Dedicated CTA).
  - **Edukasi / Bedah Website / Checklist:** **5–8 slide** (termasuk 1 Slide CTA di akhir).
  - Jika user meminta jumlah slide terlalu sedikit untuk materi yang panjang, **usulkan penambahan slide atau pemangkasan copy** saat tahap Pre-Production Review!

---

## 2. Dual Visual Styles (`M1` vs `M2`), Pinterest Metaphor & Anti-AI-Slop (`DEC-024`, `DEC-029`, `DEC-037`)

Setiap Carousel Feed wajib memilih salah satu dari **2 Style Visual Resmi** (ditanyakan bersama format di Gate #0):
- **`Style M1 · Full Metaphor`:** Slide 01 (Cover) DAN seluruh Slide Isi (`02`..`N-1`) memakai **Single-Object Pinterest Conceptual Metaphor** (benda fisik bermakna). Ideal untuk TOFU emosional, opini tajam, & *myth-busting*.
- **`Style M2 · Metaphor Cover + Topical Inner`:** **Hanya Slide 01 (Cover)** yang memakai **Pinterest Conceptual Metaphor** (agar grid IG tetap seragam & *stop-scroll* tinggi), sedangkan **Slide Isi (`02`..`N-1`)** memakai **aset visual yang langsung sesuai topik** — seperti mockup layar HP *zoom-in* bersih (1 fokus saja, bukan screenshot desktop kecil/semut), perbandingan *Before–After*, diagram alur/checklist minimalis, kartu metrik/notifikasi, atau foto editorial situasi nyata. Ideal untuk MOFU/BOFU, bedah website, iklan, transparansi paket, & demo.
- **Pagar Konsistensi Wajib (`M1` & `M2`):** DNA warna (`Selat`/`Kertas`/`Kunyit`), Tipografi `T2` (`Bricolage Grotesque` + `Plus Jakarta Sans`), Logo `L1`, ritme gelap–terang selang-seling, takaran `DEC-036` (`14–22 kata`), ruang napas `≥35%`, 0% AI slop, dan 100% faktual (`DEC-015`, mockup tanpa klien riil wajib jujur sebagai ilustrasi/simulasi) **berlaku ketat di kedua style**.
- **ATURAN ANTI-TEMPLATE & KEBEBASAN KREATIF (`DEC-040` — WAJIB!):** **DILARANG** menyamakan cetakan layout antar postingan (mis. selalu HP di tengah bawah + kartu 2 baris horizontal `×/✓`). Jangan kirim slide isi postingan lama ke `image_gen` sebagai cetakan layout! Cukup kunci 4 DNA brand (warna, font `T2`, logo `L1`, kebersihan editorial), lalu **eksplorasi & improve komposisi visual baru yang bespoke sesuai cerita topik** (*overhead flat-lay* properti nyata, split-screen/asimetris, halaman perspektif 3D minimalis, kartu pesan melayang dengan adegan meja kerja tenang, angka/tipografi editorial, atau diagram spasial unik) agar feed selalu segar, naik kelas, dan tidak monoton!

Setiap slide konten harus terasa seperti **poster editorial majalah / kurasi desain Pinterest kelas atas**, bukan poster promosi UMKM biasa dan **0% AI slop**:

1. **Single-Object Conceptual Metaphor (1 Objek = 1 Gagasan Kuat):**
   - Tampilkan **1 objek/adegan fisik utama** yang langsung menerjemahkan Hook dalam **<2 detik** (*Aha! moment*).
   - **Hindari properti bertumpuk ramai** (mis. baki penuh kertas berantakan + sticky note terbang + lampu besar + banyak benda kecil sekaligus). Lebih kuat **1 benda bermakna dengan pencahayaan dramatis**!
   - **Contoh Metafora Pinterest-Grade untuk `digimong.id`:**
     - *Chat ramai, closing tipis:* 1 baki tipis / 1 lonceng meja berdebu vs 1 saringan teh logam presisi mengalirkan tetesan emas jernih ke gelas kaca tunggal di latar bersih.
     - *Iklan bocor sebelum chat:* 1 gelas/corong kaca retak meneteskan koin atau cahaya kuning di atas batu gelap.
     - *Website cuma pajangan:* 1 pintu kaca toko modern yang lampunya padam di sebelah celah cahaya kuning hangat.
     - *Klien B2B cek bisnis di Google:* 1 kaca pembesar logam di atas 1 kartu nama putih kosong di meja batu gelap.
     - *Link bio 7 tombol bikin bingung:* 1 tiang penunjuk arah dengan banyak panah saling silang vs 1 garis kuning lurus bersih.
     - *Katalog PDF 15 MB ribet:* 1 bundel map tebal terikat tali berat di timbangan logam melawan 1 kartu akses tipis bersih.
     - *Otomasi manual jadi otomatis (khusus E-Course AI):* 1 saklar kuningan minimalis menyala tenang di dinding batu gelap.
2. **Anti-Klise HP/Laptop:** Jangan berulang-ulang memakai foto HP/laptop di meja kecuali memang sedang memperlihatkan simulasi layar nyata.
3. **ZERO AI Slop:** Dilarang keras memakai efek neon/cyan-magenta glow, partikel melayang, hologram futuristik, robot/otak bercahaya, 3D kartun plastik generik, atau efek gradasi norak. Gunakan fotografi natural/editorial, cahaya jendela diagonal, tekstur kertas/batu/kayu nyata, dan subtle film grain.
4. **Tetap Patuh `DEC-002` & `DEC-019`:** 0% foto wajah founder, 0% nama pribadi founder, 0% nama kota.

---

## 3. Posisi Resmi Logo (`digimong.id`) & Domain — Layout `L1` (`DEC-029`)

Logo resmi adalah **Pure Typographic Wordmark `digimong.id`** (`Bricolage Grotesque 800`, tracking `-0.055em`, huruf kecil semua, titik `.` warna Kunyit `#f4b400`, tanpa ikon kotak `d.` — referensi [logo-brand-on-dark.svg](file:///C:/Sosmed%20Digimong/brand/logo-pack/logo-brand-on-dark.svg) & [logo-brand-on-light.svg](file:///C:/Sosmed%20Digimong/brand/logo-pack/logo-brand-on-light.svg)).

- **Standar Resmi Slide Konten (`L1 · Top-Left Anchor`):**
  - **Pojok Kiri Atas (`x: 68px, y: 56px` pada kanvas `1080×1350`):** Logo resmi `digimong.id` ukuran tenang & berwibawa (~`38–42px`, lebar ~16–20% kanvas — kontras putih+titik Kunyit di latar gelap, atau Selat+titik Kunyit di latar terang).
  - **Pojok Kanan Atas (`x: right 68px, y: 60px`):** Nomor slide mungil `01`, `02`, `03` (khusus carousel, `Plus Jakarta Sans 700`, `22px`, opacity `0.65`).
  - **Pojok Bawah:** **Dibiarkan bersih & lapang** untuk foto metafora! Untuk slide carousel (selain slide terakhir), boleh beri petunjuk geser ultra-halus `GESER →` di kanan bawah (`20px`, Kunyit atau Selat).
  - **Zero Redundansi Domain:** Karena logo `digimong.id` **sudah sekaligus alamat web**, **JANGAN** menaruh teks `www.digimong.id` kedua kalinya di slide isi. Alamat lengkap `www.digimong.id` tampil kuat & elegan di **Slide CTA** (atau di Integrated CTA Pill saat Mode B dipakai).
- **Adaptasi Bebas Jika Diperlukan:** Jika area kiri atas terisi objek penting (misal lampu gantung atau detail foto tinggi), geser logo secara sadar ke pojok kanan atas atau kiri bawah dengan kontras yang bersih — jangan pernah menabrak objek utama!

---

## 4. Dual CTA System — Semua Gaya Tersimpan (`DEC-030`)

Setiap brief konten wajib memilih **Mode CTA** sesuai kebutuhan posting (bisa berubah-ubah sesuai arahan founder):

### Mode A — Dedicated CTA Slide (Terpisah · Default Utama · Ultra-Minimalist `DEC-031`)
Dipakai untuk **Single Post + CTA** (otomatis menjadi 2 slide: Slide 01 murni Hook/Visual tanpa nomor HP → Slide 02 CTA Khusus) maupun **Multi-Slide Carousel** (Slide terakhir khusus CTA). **HANYA 4 elemen bersih** (≥55% negative space — **0 eyebrow, 0 sub-paragraf, 0 jam buka, 0 link kedua**), dengan **2 varian warna** yang dirotasi otomatis agar kontras dengan slide sebelumnya:

1. **`A1 · Dedicated Dark Selat Studio Card`** (`brand/templates/cta-A1-dark-reference.png` — *cocok setelah slide terang Kertas*)
   - Kanvas gelap **Selat (`#0d2b30`)** lega dengan Logo `digimong.id` kiri atas, **1 Headline ajakan singkat** (4–6 kata, mis. *"Mau alur chat bisnis lebih rapi?"*), **1 Tombol Pill Kunyit (`#f4b400`)** berisi ikon WA + **`0878-9407-2115` →**, dan **`www.digimong.id`** tenang di bawah.

2. **`A2 · Dedicated Light Kertas Split Card`** (`brand/templates/cta-A2-light-reference.png` — *cocok setelah slide gelap Selat*)
   - Kanvas terang **Kertas (`#f5f6f3`)** bersih dengan Logo `digimong.id` kiri atas, **1 Headline ajakan singkat** (4–6 kata), dan **1 Kartu Blok Selat (`#0d2b30`)** di bawah berisi **`0878-9407-2115`** + garis tipis + **`www.digimong.id`** *(opsional QR nyata via `--qr-src`; dilarang QR palsu!)*.

### Mode B — Integrated CTA on Image (`B · Floating Pill Bar`)
Dipakai **hanya jika founder menginginkan CTA langsung di slide gambar** (tanpa slide CTA terpisah):
- Di kaki bawah gambar (`bottom: 52px`, `left/right: 68px`), pasang **1 kapsul ramping Selat (`#0d2b30`)** berisi **chip Kunyit (`#f4b400`)** dengan ikon WA + **`0878-9407-2115`** di kiri dan **`www.digimong.id`** rapi di kanan.
- **Syarat Mutlak Mode B:** Area teks atas WAJIB ultra-singkat (Headline saja atau maks. ≤8 kata) dan area bawah foto bersih agar tidak penuh!

> **Catatan Kontak & Caption (`DEC-031` + `DEC-038`):** Di visual HANYA tampilkan nomor **`0878-9407-2115`** dan **`www.digimong.id`**. Di **Caption** pun tetap bersih: **jangan taruh harga**, **jangan taruh jam buka (`08.00–22.00 WIB`)**, **tidak perlu sebut simulasi HP**, dan **zero simbol em-dash (`—`)**!

---

## 5. 4 Preset Komposisi Warna Teks (`DEC-023` — Tetap Aktif)

| Preset | Warna Teks Headline | Peran Warna Brand (`Kunyit #f4b400` & `Selat #0d2b30`) | Kapan Paling Pas Dipakai |
| :--- | :--- | :--- | :--- |
| **Preset 1 · Two-Tone Editorial** | Kombinasi 2 warna (`Kunyit` + `Selat`, atau `Putih` + `Kunyit`) | Menyorot 1–2 kata kunci langsung di headline | Cover utama, slide solusi/klimaks |
| **Preset 2 · Pure Monochrome Text** | **100% Putih (`#f5f6f3`)** *(di foto gelap)* **ATAU 100% Hitam (`#10191b`)** *(di latar terang)* | Warna Kunyit & Selat hadir di **objek/properti foto** atau strip aksen tipis | Foto editorial dramatis agar teks tidak berebut perhatian |
| **Preset 3 · All-Kunyit Text** | **100% Kunyit (`#f4b400`)** | Latar foto gelap moody Selat/charcoal berkontras tinggi | Hook singkat 2–4 kata, statement tegas |
| **Preset 4 · All-Selat Text** | **100% Hijau Petrol / Selat (`#0d2b30`)** | Latar terang Kertas `#f5f6f3` + aksen Kunyit di objek foto | Slide isi edukasi B2B yang tenang & berwibawa |

---

## 6. Standar Tipografi `T2 · Hybrid Cover+Calm` & Panduan 2 Mode Produksi (`DEC-032`)

### A. Sistem Tipografi Resmi **`T2 · Hybrid Cover+Calm`** (Berbasis Riset Keterbacaan Mobile)
- **Cover Hook Pendek (Slide 01, ≤4 kata):** **`Barlow Condensed ExtraBold (800)` ALL-CAPS**, `letter-spacing: +0.015em` s.d. `+0.02em`, `line-height: 0.96` — tegas menghentikan scroll tapi tetap terbuka & langsung kebaca dalam <1 detik! **DILARANG** memakai font ultra-sempit rapat (`Anton`) yang bikin huruf dempet. *(Jika Cover ≥5 kata, otomatis beralih ke `Bricolage Grotesque` Sentence Case).*
- **Slide Isi (`02`..`N-1`) & Dedicated CTA (`A1`/`A2`):** **Headline = `Bricolage Grotesque ExtraBold (800)` Sentence Case** (tracking `-0.035em`, paling enak & +10–15% lebih cepat dibaca) + **Subline & URL = `Plus Jakarta Sans` Sentence Case rata kiri**.
- **Logo Wordmark `digimong.id` (`L1` di setiap slide):** Selalu **`Bricolage Grotesque ExtraBold (800)`** huruf kecil rapat (`-0.055em`) + titik `.` Kunyit `#f4b400`.
- **Aturan Prompt Codex `image_gen.imagegen`:**
  - **Untuk Slide 01 (Cover ≤4 kata):** Deskripsikan *"clean bold semi-condensed uppercase display sans-serif matching Barlow Condensed ExtraBold (800) with comfortable open letter-spacing (NOT ultra-narrow cramped Anton!), tall high-impact poster legibility"*.
  - **Untuk Slide `02`..`N-1` & CTA (`A1`/`A2`):** Deskripsikan *"bold warm geometric display sans-serif matching Bricolage Grotesque ExtraBold (800) in sentence case (clean rounded-grotesque proportions, tight tracking, matching slide-02 and slide-05 references) paired with clean Plus Jakarta Sans subline"*.
  - **Kunci Anti-Belang:** HANYA Slide 01 (≤4 kata) yang ALL-CAPS semi-condensed; seluruh Slide Isi `02`..`N-1` hingga Slide CTA **WAJIB 100% seragam `Bricolage Grotesque` Sentence Case + `Plus Jakarta Sans`**!

### B. Mode 1 — `Full AI ImageGen` (100% Codex `image_gen.imagegen`)
- Gunakan saat menginginkan hasil visual paling artistik, menyatu penuh dengan pencahayaan/tekstur foto, termasuk saat Slide CTA juga ingin terasa organis (tetap Ultra-Minimalist `DEC-031`, hanya 4 elemen bersih!).
- **Wajib sertakan referensi visual ke Codex:**
  - `brand/logo-pack/logo-brand-on-dark.png` (latar gelap) atau `brand/logo-pack/logo-brand-on-light.png` (latar terang) sebagai acuan bentuk persis logo `digimong.id` + titik Kunyit `#f4b400`.
  - `brand/templates/cta-A1-dark-reference.png` atau `brand/templates/cta-A2-light-reference.png` sebagai acuan gaya huruf `Bricolage Grotesque` & proporsi ruang kosong.
- Setelah generate, **wajib QA inspeksi visual super ketat** pada: keselarasan font antar slide, bentuk logo & titik Kunyit, ejaan Bahasa Indonesia, dan ketepatan angka `0878-9407-2115` serta `www.digimong.id`. Jika logo/angka sedikit meleset, regenerate atau koreksi presisi via `brand:stamp`.

### C. Mode 2 — `Adaptive Hybrid` (`image_gen` + `tools/brand-frame.mjs`)
1. **Prompt Codex `image_gen.imagegen` (Raw Editorial Artwork):**
   - Minta **rasio 4:5 (`1080×1350`)**, font headline selaras **`Bricolage Grotesque ExtraBold`**, **ruang kosong aman di atas (`top ~120px`)** untuk Logo `L1`, dan **JANGAN** menyuruh AI menggambar logo `digimong.id`, nomor slide, atau nomor WA kecil.
2. **Stempel Presisi & Render CTA (`tools/brand-frame.mjs`):**
   ```bash
   # Pasang Logo L1 + nomor slide + opsional swipe cue / Mode B pill di atas hasil AI PNG
   npm run brand:stamp -- --in content/<slug>/assets/raw-01.png --out content/<slug>/assets/slide-01.png --theme dark --slide 01 --swipe

   # Render Dedicated CTA End-Card Ultra-Minimalist (A1 Dark atau A2 Light — ZERO eyebrow/lead/jam buka!)
   npm run brand:cta -- --style A1 --out content/<slug>/assets/slide-03.png --headline "Mau alur chat bisnis lebih rapi?"
   ```
3. **Aturan Anti-Kaku:** Jika komposisi foto AI menuntut posisi logo/CTA berbeda, gunakan parameter fleksibel (`--logo-pos`, `--logo-x`, `--logo-y`, `--scrim`) atau buat layout adaptif khusus.

---

## 7. Checklist QA Visual Wajib Sebelum Diserahkan ke Founder
1. **Ultra-Minimalist & Anti-Crowding (`DEC-031`):** Slide konten ≤12 kata (≥35% whitespace); Slide CTA hanya 4 elemen bersih (≥55% whitespace; zero eyebrow/sub-paragraf/jam buka/link kedua).
2. **Typography System `T2` (`DEC-032`):** Slide 01 (≤4 kata) memakai `Barlow Condensed 800` ALL-CAPS lega (BUKAN *Anton* sempit); seluruh Slide Isi (`02`..`N-1`) & Slide CTA seragam **`Bricolage Grotesque ExtraBold` Sentence Case + `Plus Jakarta Sans`** rata kiri.
3. **Logo & Branding:** Wordmark resmi `digimong.id` (`Bricolage Grotesque 800` + titik Kunyit `#f4b400`) tajam, kontras terbaca, dan tidak dobel dengan `www.digimong.id` di slide isi.
4. **Ejaan & Angka 100% Akurat:** Tidak ada typo Bahasa Indonesia, nomor WA tepat **`0878-9407-2115`**, domain tepat **`www.digimong.id`**.
5. **Pinterest Metaphor & Zero AI Slop:** 1 objek metafora bermakna, natural, zero neon/glow/kartun murahan, zero foto wajah founder.
6. **Guardrail Bisnis (`DEC-003`, `DEC-015`, `DEC-019`):** Zero AI/tech stack di Jasa Web, zero klaim palsu/lebay, zero nama pribadi founder & zero nama kota.
