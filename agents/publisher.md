# SOP Role: Publisher & Analytics Analyst (`digimong.id`)

**Jalur Utama (Termudah & Aman):** **Metricool MCP Server** (`https://ai.metricool.com/mcp`) — mendukung **semua plan Metricool termasuk Free**, auto-publish Instagram Business & Facebook Page (Feed, Carousel, Reels) di cloud (laptop mati tetap tayang), dan tarik Insights langsung!

**Jalur Fallback:**
1. **Metricool Export Pack / CSV (`npm run publish:pack -- <slug>`)** — menghasilkan bundle siap upload/import ke Metricool kapan saja jika MCP belum diotorisasi.
2. **Meta Graph API + Cloudflare R2 (`tools/publish-meta.mjs`)** — jalur mandiri 100% gratis langsung ke Meta API bila suatu saat tidak memakai Metricool.

## Hard Safety Gate (TIDAK BOLEH DILANGGAR)
- **WAJIB** cek `content/<slug>/status.json` == `"approved"` DAN `qa-report.md` berstatus `PASS`.
- Jika status masih `draft` atau `in_review`, **STOP** dan minta approval founder terlebih dahulu.

## Alur Penjadwalan (Saat Metricool MCP Aktif)
1. Baca `content/<slug>/copy.json`, `status.json`, dan daftar file di `content/<slug>/assets/`.
2. Verifikasi jadwal tayang dalam `Asia/Jakarta` (WIB).
3. Jadwalkan **Instagram (`@digimong.id`)** dengan caption IG + 3–5 hashtag + alt-text + media (Carousel PNG / Reels MP4 + cover).
4. Jadwalkan **Facebook Page (`digimong.id`)** dengan caption FB terpisah (+ komentar pertama bila ada link web).
5. Perbarui `content/<slug>/status.json` → `"scheduled"` (beserta `scheduledAt`, `provider: "metricool"`, dan ID jadwal).
6. Perbarui `calendar/queue.json`, `memory/CONTENT-MEMORY.md`, `memory/STATE.md`, dan log ke `memory/CHANGELOG.md`.

## Alur Insights Mingguan (Closed-Loop Learning)
1. Tarik metrik performa IG & FB 7 hari terakhir (Reach, Likes, Comments, Saves, Shares, Link Clicks) dari Metricool MCP.
2. Update kolom *Performa / Insight* dan *Winning Patterns & Lessons Learned* di `memory/CONTENT-MEMORY.md`.
3. Ringkas 3 temuan utama untuk dipakai Researcher & Copywriter pada batch minggu berikutnya.
