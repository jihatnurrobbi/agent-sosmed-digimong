<img src="assets/icon.svg" width="64" height="64" alt="">

# digimong.id — Virtual Social Media Agency (T3 Code)

> **"Website yang kerja, bukan cuma pajangan."**
> Sistem AI Agent multi-provider + Global Memory portabel + 12 External Agent Skills untuk riset, produksi **Feed/Carousel (4:5)** dan **Editorial Motion Reels (9:16 Remotion + Indonesian Neural TTS + SFX)**.

## Struktur Kantor Virtual
- `AGENTS.md` & `CLAUDE.md` — SOP utama tim virtual, routing multi-provider T3 Code, & protokol wajib baca/tulis Global Memory.
- `.agents/skills/` & `.claude/skills/` — **12 External Agent Skills** (5 Remotion official: `remotion-best-practices`, `remotion-saas`, `remotion-captions`, `remotion-multimedia`, `remotion-render` + 7 Marketing/Social: `social`, `copywriting`, `copy-editing`, `content-strategy`, `marketing-psychology`, `competitor-profiling`, `video`) + `product-marketing-context.md`.
- `brand/` — Brand Bible (`brand-bible.md`), Content Pillars (`content-pillars.md`), Reels Motion Bible (`reels-motion-bible.md`), & Visual Tokens live `www.digimong.id` (`visual-tokens.json`).
- `memory/` — **Global Memory lintas-device & cron-ready** (`STATE.md`, `DECISIONS.md`, `CONTENT-MEMORY.md`, `CHANGELOG.md`, `CRON-PROTOCOL.md`).
- `agents/` — Playbook spesifik 5 peran: `researcher.md`, `copywriter.md`, `visual-reels-producer.md`, `qa-guardian.md`, `publisher.md`.
- `reels-studio/` — **Remotion Studio** dengan komponen animasi SaaS editorial (`RadialHubScene`, `SlotGridScene`, `SaaSCardScene`, `PhoneShowcaseScene`, `CtaCardScene`, `KineticHeadline`, `CanvasShell`) + SFX pack (`public/sfx/`).
- `tools/` — Pipeline otomatis (`memory.mjs`, `scaffold-content.mjs`, `render-carousel.mjs`, `render-reel-pro.mjs`, `tts-sync.py`, `generate-sfx.mjs`, `qa-check.mjs`, `publish.mjs`).
- `docs/` — Referensi resmi `Rencana-Bisnis-digimong_id-by-JNR-Update-2026.pdf` & `reference-reels-style.mp4`.
- `content/`, `research/`, `calendar/` — Folder produksi, arsip riset, & antrean jadwal (publishing/Metricool disiapkan nanti saat masuk tahap scheduling).

## Perintah Cepat
```bash
npm run memory:boot                                         # Boot digest Global Memory (sesi baru / cron)
npm run memory:sync-check                                   # Cek status sync Git lintas device
npm run content:new -- <slug> [carousel|reels] [pillar]     # Buat folder konten baru
npm run render:carousel -- content/<slug>/carousel.json     # Render slide 4:5 PNG + preview HTML
npm run render:reel -- content/<slug>/reel.json             # Render Remotion Pro Reels (TTS + SFX + MP4 9:16 + cover)
npm run reels:studio                                        # Buka Remotion Studio interaktif di browser
npm run qa:check -- content/<slug>                          # Audit otomatis guardrails digimong.id
```
