# Master Video Design Reference v2 — `digimong.id` (Creative Motion Director System)

> **Status:** Permanent Design System (`DEC-011` + `DEC-012`) — dipakai terus untuk seluruh video Reels `digimong.id`.
> **Visual Board:** `brand/video-design-reference.png`
> **Prinsip Inti:** *Kreatif, sinematik, tidak monoton & tidak meniru 100% template kaku — tapi tetap berhierarki jelas, nyaman dibaca, 100% konsisten identitas `digimong.id`, dan 0% AI Slop.*

---

## 1. Apa yang DIKUNCI (DNA Brand — Tidak Pernah Berubah)

Agar setiap video `digimong.id` langsung dikenali dalam 0,5 detik lintas semua topik, hanya **kerangka identitas & zona aman** yang dikunci:

| Elemen Terkunci | Spesifikasi Pasti (`1080 × 1920`, 9:16, 30fps) |
| :--- | :--- |
| **Top Dead Zone (`y: 0 – 180`)** | Kosong untuk status bar & header Reels IG/FB (hanya garis progress `5px` di `y: 0`). |
| **Adaptive Brand Masthead (`y: 192 – 262`, margin `80px`)** | • **Kiri (`x: 80`):** Pure typographic wordmark **`digimong.id`** (`Bricolage Grotesque 800`, `32px`, titik `.` Kunyit — **tanpa ikon kotak `d.`** sesuai `DEC-020`).<br>• **Kanan (`right: 80`):** **`www.digimong.id`** (`Plus Jakarta Sans 600`, `21px`) + garis hairline `1.5px`.<br>• **Adaptif 3 Kanvas Brand:** Otomatis menyesuaikan warna kontras di latar **Kertas (`#f5f6f3`)**, **Selat (`#0d2b30`)**, maupun **Kunyit (`#f4b400`)**!<br>• **DILARANG:** Ikon kotak `d.`, counter `01/06`, badge `BY JNR`, titik hiasan, atau elemen ramai di masthead. |
| **Bottom Safe Buffer (`y: 1380 – 1920`)** | Area bersih agar caption, handle, & tombol Like/Comment/Share IG/FB tidak pernah menabrak pesan utama. |
| **Tipografi & Warna Brand** | Display: `Bricolage Grotesque 800` · Body: `Plus Jakarta Sans`. Warna dominan: Selat `#0d2b30`, Kertas `#f5f6f3`, Kunyit `#f4b400`, Tinta `#10191b`. |
| **Hierarki Baca, Ultra-Minimalist & Anti-AI-Slop (`DEC-031`)** | **1 fokus cerita & 1 kalimat singkat per beat.** **DILARANG** menaruh eyebrow filler, sub-paragraf penjelas, jam operasional, disclaimer, atau 2 tombol/link CTA sekaligus di layar — semua info detail tambahan cukup masuk ke **Caption**! Dilarang partikel neon/bokeh generik, loading spinner palsu, stabilo blok kotor, atau tumpukan kartu padat. |

---

## 2. Apa yang BEBAS & HARUS KREATIF ("Anti-Monoton & Sesuai Script/VO")

**DILARANG membuat video yang kaku/monoton** (semua scene putih datar + headline atas + kotak putih bawah terus-menerus). Setiap script harus disutradarai secara kreatif beat demi beat:

### A. Aset Visual, Karakter, Footage B-Roll & Foto Editorial (Bebas Sesuai VO — Agen Riset & Cari Sendiri!)
- Setiap kalimat VO bisa memiliki **kombinasi aset visual paling relevan dengan topik**:
  1. **Ilustrasi / Karakter 3D Cutout Custom** (non-foto founder — `DEC-002`): Generate di latar putih polos `#FFFFFF` (Antigravity `image-generator` atau Codex `$imagegen` ChatGPT Plus) → `node tools/cutout-sticker.mjs <raw.jpg> <out.png>`.
  2. **Footage B-Roll Video (`.mp4`) & Foto Editorial Asli:** Tim agen berwenang **meriset & mencari sendiri** stock footage B-roll maupun foto kontekstual sesuai script/VO (mis. aktivitas pemilik toko, orang scrolling HP, tim logistik, kafe/kuliner, dashboard kerja) dari sumber **legal bebas royalti & zero watermark** (Pexels, Pixabay, Unsplash, Wikimedia Commons CC0/CC-BY) lewat `node tools/fetch-media.mjs` atau web search lalu unduh & normalkan otomatis (`--normalize-video`) beserta log lisensi di `attribution.json`.
  3. **Live Capture Website / Simulasi Nyata:** Screenshot/rekaman `www.digimong.id` atau contoh studi kasus nyata.
- **Aturan Wajib Footage/Foto:** 0% watermark (dilarang Shutterstock/Getty/iStock preview), 0% wajah/foto founder, dan **harus diintegrasikan ke kanvas `digimong.id`** lewat komponen `footage-stage` (`editorial-frame`, `split-broll`, atau `cinematic-fullbleed` dengan gradient scrim Selat agar Masthead & Headline selalu tajam terbaca!).

### B. Rotasi Ritme & Komposisi Scene (Jangan Pernah 2 Scene Berturut-Turut Sama Polanya!)
Variasikan suasana warna (`Selat` ↔ `Kunyit` ↔ `Kertas`) dan tipe panggung (`reels-studio/src/components/`):
1. **`hero-metaphor`** — Panggung poster editorial dengan objek cutout 3D melayang, bayangan lantai bernapas, & stiker taktil miring yang membanting masuk.
2. **`kinetic-beat`** — *Rhythm breaker*! Layar **Kunyit penuh (`#f4b400`)** dengan angka/kata raksasa, ring stopwatch berputar mundur, & karakter melongok dari pinggir layar.
3. **`split-wipe`** — Dua dunia kontras terbelah horizontal/vertikal yang disapu naik oleh *wiper handle* Kunyit tepat di pertengahan VO.
4. **`camera-journey`** — Jalur kurva SVG yang menggambar sendiri sambil **kamera virtual benar-benar pan & zoom mengikuti** titik demi titik perjalanan.
5. **`phone-popout`** — Mockup HP berputar dalam perspektif 3D, klik tombol nyata, lalu **bubble chat WhatsApp melompat keluar melampaui bezel HP** + karakter reaksi.
6. **`footage-stage`** — Integrasi **B-Roll video (`.mp4`) atau foto editorial** dalam 3 gaya: `editorial-frame`, `split-broll`, atau `cinematic-fullbleed` (lengkap dengan Ken Burns, Selat scrim, & callout sinkron VO!).
7. **`punch-outro`** — Penutup berwibawa dengan tipografi terungkap dari mask, tombol CTA berkilau tipis elegan, & gestur ramah menuju `www.digimong.id`.
8. *(Opsional tambahan)* `saas-card`, `radial-hub`, `slot-grid`, atau **buat komponen Remotion custom baru kapan saja** bila sebuah topik butuh metafora visual yang benar-benar unik!

### C. Transisi Sinematik Bervariasi (`reels-studio/src/transitions/customTransitions.tsx`)
Jangan hanya mengulang `fade` / `slide` datar — pilih transisi sesuai energi cerita:
- `whip-left` / `whip-right` / `whip-up` — Kamera banting cepat dengan *velocity skew* & *motion blur*.
- `iris-portal` — Portal lingkaran mengembang/mengecil membuka dunia baru.
- `card-flip-3d` — Seluruh panggung berbalik dalam ruang 3D (`rotateY`) untuk perubahan *Before → After*.
- `zoom-through` — Kamera *dolly zoom* menembus masuk ke scene berikutnya.
- `shutter-wipe` — Sapuan tirai diagonal editorial yang tajam.
- `curtain-split` — Layar terbelah membuka dari tengah.

---

## 3. Standar Audio & Pacing
- **Voiceover:** 1 suara neural Indonesia konsisten penuh (`id-ID-ArdiNeural`) atau suara asli Jihat.
- **SFX Sinkron Aksi:** `whoosh` di setiap transisi, `stamp` saat stiker jatuh, `pop` per ketukan angka/step, `click` saat tombol ditekan, `chime` saat hasil muncul.
- **BGM:** Ambient lembut di-duck (`volume: 0.17`) agar suara VO tetap dominan dan nyaman didengar.
- **Durasi Ideal:** `22–38 detik`, pergantian ritme visual tiap `3.5–5.5 detik`.
