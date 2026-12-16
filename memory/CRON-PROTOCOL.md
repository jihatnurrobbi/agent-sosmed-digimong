# Cron & Automated Schedule Protocol (`digimong.id`)

> Protokol wajib untuk setiap eksekusi otomatis melalui **T3 Code `schedule_task`** (`freshSession: true`) di server PC Windows lokal (`C:\Sosmed Digimong`, menyala rutin pagi sampai malam hari). Lihat `DEC-041`.

---

## 1. Aturan Keras Semua Cron Run
1. **Boot Memory Wajib:** Setiap run selalu mulai dari sesi segar (*fresh session*), jadi WAJIB jalankan `npm run memory:boot`, lalu baca `memory/STATE.md`, `memory/DECISIONS.md`, `memory/CONTENT-MEMORY.md`, `calendar/cadence.json`, dan `calendar/queue.json`.
2. **Fokus Format Sementara (`DEC-041`):** Selama `reelsPaused: true` di `calendar/cadence.json`, **HANYA** usulkan dan produksi **Feed Single 4:5** atau **Feed Carousel 4:5 (Style `M1` / `M2`)**. Dilarang mengusulkan Reels sampai founder menetapkan aturan dan konsep style design Reels.
3. **WIP Limit Wajib (Anti-Backlog):** Sebelum membuat riset/draft baru, periksa `calendar/queue.json`. Jika masih ada item berstatus `brief_review` atau `in_review` yang menunggu keputusan founder, **JANGAN buat batch baru**. Cukup kirim ringkasan pengingat singkat berisi daftar item yang menunggu approval founder dan berhenti.
4. **3 Gerbang QC Founder (Hard Stop):**
   - **QC #1 (Pilih Ide + Format + Hook):** Cron riset berhenti setelah menyajikan 4 opsi ide lengkap dengan rekomendasi format (`Single` / `Carousel M1` / `Carousel M2`) & 2-3 opsi Hook panas (`DEC-033`, `DEC-039`). Tunggu founder memilih 2 konten untuk batch berjalan.
   - **QC #2 (Brief, Slide Copy, Konsep Visual Bespoke, Caption & Hashtag):** Setelah founder pilih ide, susun `brief.md` + `copy.json` (zero em-dash `DEC-038`, copy mengalir 14-22 kata `DEC-036`, visual bespoke anti-template `DEC-040`, hashtag teriset) lalu **BERHENTI** sebelum generate gambar.
   - **QC #3 (Visual Final & Auto-Schedule):** Setelah founder approve QC #2, produksi visual 4:5 via Codex `image_gen` (atau Adaptive Hybrid), jalankan `tools/qa-check.mjs` + inspeksi visual, tampilkan preview PNG + caption lengkap + usulan jam tayang. **HANYA** jadwalkan ke Metricool MCP (`autoPublish: true`) setelah founder memberi `approved` eksplisit (`DEC-009`).
5. **Notifikasi Telegram Otomatis (`tools/notify-telegram.mjs` · `@digimong_sosmed_bot`):**
   - Setiap kali cron berhenti di **WIP Limit**, **QC #1**, **QC #2**, **QC #3**, selesai **Auto-Schedule**, atau selesai **Cron B (Insights)**, agent WAJIB mengirim notifikasi ke HP founder via `node tools/notify-telegram.mjs` (0 API token AI, kredensial aman di `.env` lokal ter-ignore Git).
   - Khusus **QC #3 (Visual Final)**, kirim album preview PNG langsung menggunakan flag `--dir "content/<slug>/assets"` agar founder bisa langsung melihat hasil slide dari HP.
6. **Write-Back Wajib:** Setelah setiap tahap/cron run selesai, catat log dengan `node tools/memory.mjs log --actor "<cron-name>" --action "<aksi>" --summary "<ringkasan>"` dan perbarui `memory/STATE.md`.

---

## 2. Jadwal Cron Aktif (PC Lokal Jam Kerja WIB)

### Cron A: Mini-Batch Riset & Pipeline Feed/Carousel (Senin & Kamis · 09:00 WIB)
- **Target Batch:**
  - **Senin 09:00 WIB (Batch 1):** Menyiapkan **2 konten** untuk slot **Senin 12:00 WIB** (atau Selasa bila mepet) dan **Rabu 19:00 WIB**.
  - **Kamis 09:00 WIB (Batch 2):** Menyiapkan **2 konten** untuk slot **Jumat 12:00 WIB** dan **Sabtu 10:30 WIB**.
- **Alur Eksekusi Otomatis:**
  1. Jalankan boot memory + cek `calendar/queue.json` (patuhi WIP Limit!).
  2. Baca `memory/CONTENT-MEMORY.md` bagian **3.1 Approved Taste Bank**, **3.2 Avoid Patterns**, dan **3.3 Algorithm Insights** agar arah riset otomatis makin tajam.
  3. Lakukan riset tren Instagram-native (`DEC-039` — bebas dan segar, tidak wajib terpaku isi web `www.digimong.id`) + cek anti-duplikat.
  4. Simpan laporan singkat ke `research/YYYY-MM-DD-batch-research.md`.
  5. Tampilkan **4 opsi ide terbaik** khusus **Feed Single / Feed Carousel 4:5** lengkap dengan:
     - Rekomendasi format & style visual (`Single`, `Carousel M1`, atau `Carousel M2`)
     - 2-3 opsi Hook panas & memicu penasaran (`DEC-033`)
     - Alasan singkat kenapa relevan & nyambung dengan pola pemenang terakhir
  6. **BERHENTI DI QC #1** dan minta founder memilih 2 ide untuk diproduksi.

### Cron B: Weekly Metricool Insights & Algorithm Learning (Minggu · 19:30 WIB)
- **Alur Eksekusi Otomatis Penuh (0% ganggu founder):**
  1. Jalankan boot memory & cek postingan yang sudah tayang dalam 7 hari terakhir di `memory/CONTENT-MEMORY.md` dan `calendar/queue.json`.
  2. Tarik data performa nyata IG `@digimong.id` & FB Page (`blogId: 7055685`) via **Metricool MCP** (Reach, Impressions, Likes, Comments, Saves, Shares, Engagement Rate).
  3. Analisa irisan antara **Approved Taste Bank** (selera founder) dengan **metrik performa nyata** (respon audiens):
     - Hook & topik apa yang paling tinggi Saves/Shares?
     - Format mana (`Single` vs `Carousel M1` vs `Carousel M2`) yang paling kuat performanya?
     - Apa yang perlu diulang dan apa yang perlu dihindari minggu depan?
  4. Perbarui `memory/CONTENT-MEMORY.md` bagian **1. Published & Scheduled Archive** (kolom Performa/Insight) dan **3.3 Algorithm Insights**.
  5. Catat ringkasan singkat ke `memory/STATE.md` dan `memory/CHANGELOG.md` agar otomatis terbaca oleh Cron A hari Senin pagi.

---

## 3. Protokol Controlled Self-Improvement Loop (`DEC-041`)

Self-improvement berjalan **terkendali** (anti-ngawur) dengan dua aturan ketat:
1. **Saat Founder Menyetujui Hasil (`approved` / "sudah sesuai"):**
   - Ekstrak 3-4 faktor kunci yang membuat hasil tersebut disukai founder (rumus Hook, gaya argumen, pendekatan komposisi visual bespoke `DEC-040`, gaya caption/hashtag) dan tambahkan ke `memory/CONTENT-MEMORY.md` bagian **3.1 Approved Taste Bank**.
   - Jika ada koreksi berulang atau standar baru yang founder nyatakan *"pakai aturan ini seterusnya"*, perbarui `memory/DECISIONS.md` (nomor `DEC-XXX` berikutnya) serta dokumen/skill terkait (`brand/feed-design-bible.md`, `brand/script-playbook.md`, `.agents/skills/digimong-visual-direction/SKILL.md`), lalu commit ke Git.
2. **Saat Founder Menolak / Merevisi Draft:**
   - DILARANG mengubah `DECISIONS.md` dari draft yang belum disetujui.
   - Catat akar masalahnya ke `memory/CONTENT-MEMORY.md` bagian **3.2 Avoid Patterns** agar agent tidak mengulang pola yang sama pada batch berikutnya.
