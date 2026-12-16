<img src="assets/icon.svg" width="64" height="64" alt="">

# digimong.id — Virtual Social Media Agency (T3 Code)

> **"Website yang kerja, bukan cuma pajangan."**
> Sistem AI Agent multi-provider + Global Memory portabel + **13 Agent Skills** untuk riset, produksi **Feed/Carousel Editorial Minimalist v4 (4:5)**, **Editorial Motion Reels (9:16 Remotion + Indonesian Neural TTS + SFX)**, serta **Metricool MCP Auto-Scheduler**.

## Struktur Kantor Virtual
- `AGENTS.md` & `CLAUDE.md` — SOP utama tim virtual, routing multi-provider T3 Code, Pre-Production Review Gate (`DEC-028`), & protokol wajib baca/tulis Global Memory.
- `.agents/skills/` & `.claude/skills/` — **13 Agent Skills**: **`digimong-visual-direction` (v4)** + 5 Remotion official (`remotion-best-practices`, `remotion-saas`, `remotion-captions`, `remotion-multimedia`, `remotion-render`) + 7 Marketing/Social (`social`, `copywriting`, `copy-editing`, `content-strategy`, `marketing-psychology`, `competitor-profiling`, `video`) + `product-marketing-context.md`.
- `brand/` — Brand Bible (`brand-bible.md`), Proof Bank (`proof-bank.md`), Content Pillars (`content-pillars.md`), Script Playbook (`script-playbook.md`), **Feed Design Bible v4 (`feed-design-bible.md`)**, **Gold-Standard v4 References (`feed-v4-references/` — 5 slide approved)**, Reels Motion Bible (`reels-motion-bible.md`), Logo Pack (`logo-pack/`), Master Templates (`templates/brand-frame-cta.html`, `cta-A1-dark-reference.png`, `cta-A2-light-reference.png`), & Visual Tokens (`visual-tokens.json`).
- `memory/` — **Global Memory lintas-device & cron-ready** (`STATE.md`, `DECISIONS.md` `DEC-001`–`DEC-039`, `CONTENT-MEMORY.md`, `CHANGELOG.md`, `CRON-PROTOCOL.md`).
- `agents/` — Playbook spesifik 5 peran: `researcher.md`, `copywriter.md`, `visual-reels-producer.md`, `qa-guardian.md`, `publisher.md`.
- `reels-studio/` — **Remotion Studio** dengan komponen animasi editorial & transisi sinematik + SFX pack (`public/sfx/`).
- `tools/` — Pipeline otomatis (`memory.mjs`, `brand-frame.mjs`, `scaffold-content.mjs`, `qa-check.mjs`, `fetch-media.mjs`, `cutout-sticker.mjs`, `render-reel-pro.mjs`, `tts-sync.py`, `generate-sfx.mjs`, `publish.mjs`).
- `docs/` — Referensi resmi `Rencana-Bisnis-digimong_id-by-JNR-Update-2026.pdf` & `reference-reels-style.mp4`.
- `content/`, `research/`, `calendar/` — Folder produksi, arsip riset, & antrean jadwal (terhubung live ke Metricool MCP untuk `@digimong.id` & FB Page).

## Perintah Cepat
```bash
npm run memory:boot                                         # Boot digest Global Memory (sesi baru / cron)
npm run memory:sync-check                                   # Cek status sync Git lintas device
npm run content:new -- <slug> [carousel|reels] [pillar]     # Buat folder konten baru
npm run brand:stamp -- --in raw.png --out slide.png         # Stempel Logo L1 / nomor slide / Mode B pill (Adaptive Hybrid)
npm run brand:cta -- --style A1 --out slide-cta.png         # Render Dedicated CTA Ultra-Clean A1/A2 (1080x1350)
npm run render:reel -- content/<slug>/reel.json             # Render Remotion Pro Reels (TTS + SFX + MP4 9:16 + cover)
npm run reels:studio                                        # Buka Remotion Studio interaktif di browser
npm run qa:check -- content/<slug>                          # Audit otomatis guardrails & Anti-Crowding digimong.id
```
