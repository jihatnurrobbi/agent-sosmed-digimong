# Cron & Automated Schedule Protocol (`digimong.id`)

> Protokol wajib untuk setiap eksekusi otomatis tanpa manusia — baik via **T3 Code `schedule_task`** (`freshSession: true`), VPS linked environment, maupun **GitHub Actions cron**.

## 1. Prinsip Kerja Sesi Otomatis
Setiap cron run selalu dimulai dalam kondisi "ingatan kosong" (fresh session). Karena itu, cron prompt WAJIB menyertakan langkah:
1. **Sync (jika ada Git remote):** Jalankan `git pull --rebase` terlebih dahulu agar mendapat memory terbaru dari device lain.
2. **Boot Memory:** Jalankan `npm run memory:boot` lalu baca `memory/STATE.md`, `memory/DECISIONS.md`, dan `calendar/queue.json`.
3. **Execute Job Sesuai Tipe Cron:**
   - **Tipe A — Weekly Research Cron** *(misal: setiap Senin 08:00 WIB)*:
     - Lakukan riset tren industri, topik bebas Instagram-native (`DEC-039` — tidak wajib terpaku isi web `www.digimong.id`; hubungkan ke `digimong.id` hanya bila nyambung natural), & kompetitor (`agents/researcher.md`), cek `memory/CONTENT-MEMORY.md` agar anti-duplikat.
     - Simpan laporan ke `research/YYYY-MM-DD-weekly-research.md` dan tambah usulan ke `memory/CONTENT-MEMORY.md` (status: `proposed`).
     - Update `memory/STATE.md` bagian "Menunggu Approval Founder".
   - **Tipe B — Scheduled Publisher Cron** *(misal: tiap 30 menit atau jam tayang tetap)*:
     - Cek `calendar/queue.json` khusus item yang **berstatus `approved`** dan `scheduledAt <= now` dan belum dipublikasikan.
     - **HARD STOP:** Abaikan semua item dengan status `idea`, `brief_review`, `draft`, atau `in_review`!
     - Jalankan publish via adapter aktif (Metricool MCP atau Meta Graph API), ubah status item ke `published` (atau `failed` beserta pesan errornya), simpan post URL/ID.
   - **Tipe C — Weekly Insights & Learning Cron** *(misal: setiap Minggu 20:00 WIB)*:
     - Tarik metrik performa konten 7 hari terakhir (reach, saves, shares, comments, clicks) via Metricool MCP / Meta Graph API.
     - Simpan ringkasan di `memory/CONTENT-MEMORY.md` bagian *Winning Patterns & Lessons Learned* agar riset hari Senin otomatis lebih tajam.
4. **Write-Back & Persist:**
   - Log aksi dengan `node tools/memory.mjs log --actor "cron-<tipe>" --action "<aksi>" --summary "<hasil>"`.
   - Update `memory/STATE.md`.
   - Jika Git remote sudah tersambung & bersih, commit + push hanya perubahan `memory/`, `research/`, `calendar/`, dan `content/`.

## 2. Contoh Prompt Siap Pakai untuk `schedule_task` T3 Code
```text
Jalankan Cron Protokol `digimong.id` sesuai `AGENTS.md` dan `memory/CRON-PROTOCOL.md`.
1. Jalankan `npm run memory:boot` dan baca `memory/STATE.md`, `memory/DECISIONS.md`, `calendar/queue.json`.
2. Jalankan tugas: [Weekly Research / Publish Approved Queue / Weekly Insights].
3. Jangan pernah mempublish item yang belum berstatus `approved`.
4. Setelah selesai, catat ke `memory/CHANGELOG.md` via `tools/memory.mjs log` dan perbarui `memory/STATE.md`.
```
