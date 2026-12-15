import asyncio
import json
import os
import re
import sys
import edge_tts
from gtts import gTTS
from mutagen.mp3 import MP3

# Usage: python tools/tts-sync.py <input-script.json> <output-dir>
# Enforces 100% SINGLE CONSISTENT VOICE across every scene in a Reel!
# Primary: Microsoft Edge Neural TTS (id-ID-ArdiNeural) with polite pacing & retry.
# Fallback: If Edge cannot complete all scenes consistently, regenerates all scenes with gTTS (id)
# so the voice never switches mid-video.

def estimate_word_timings(text: str, audio_duration_ms: float):
    raw_words = [w for w in re.split(r"\s+", text.strip()) if w]
    if not raw_words:
        return []

    lead_ms = min(130.0, audio_duration_ms * 0.05)
    trail_ms = min(200.0, audio_duration_ms * 0.08)
    speech_ms = max(300.0, audio_duration_ms - lead_ms - trail_ms)

    weights = []
    for w in raw_words:
        clean = re.sub(r"[^\w]", "", w)
        base = max(2.2, float(len(clean)))
        if w.endswith((".", "!", "?")):
            base += 3.5
        elif w.endswith((",", ";", ":")):
            base += 2.0
        weights.append(base)

    total_w = sum(weights) or 1.0
    cursor = lead_ms
    timings = []
    for w, wt in zip(raw_words, weights):
        dur = (wt / total_w) * speech_ms
        timings.append({
            "word": w,
            "startMs": round(cursor, 2),
            "durationMs": round(dur, 2),
            "endMs": round(cursor + dur, 2),
        })
        cursor += dur
    return timings

async def try_edge_tts(text: str, voice: str, rate: str, out_mp3: str) -> bool:
    for attempt in range(5):
        try:
            comm = edge_tts.Communicate(text, voice, rate=rate)
            await comm.save(out_mp3)
            if os.path.exists(out_mp3) and os.path.getsize(out_mp3) > 500:
                return True
        except Exception as exc:
            print(f"[TTS retry {attempt+1}/5] edge-tts error: {exc}", file=sys.stderr)
        await asyncio.sleep(1.5 + attempt * 1.2)
    return False

async def main():
    if len(sys.argv) < 3:
        print("Usage: python tools/tts-sync.py <script.json> <out-dir>", file=sys.stderr)
        sys.exit(1)

    spec_path = os.path.abspath(sys.argv[1])
    out_dir = os.path.abspath(sys.argv[2])
    os.makedirs(out_dir, exist_ok=True)

    with open(spec_path, "r", encoding="utf-8") as f:
        spec = json.load(f)

    voice = spec.get("voice", "id-ID-ArdiNeural")
    rate = spec.get("rate", "+8%")
    fps = int(spec.get("fps", 30))
    scenes = spec.get("scenes", [])

    # Pass 1: Attempt consistent edge-tts across ALL voiced scenes
    edge_all_ok = True
    generated_files = {}
    for idx, scene in enumerate(scenes):
        sid = scene.get("id") or f"scene-{idx+1:02d}"
        vo_text = (scene.get("voiceover") or "").strip()
        if not vo_text:
            continue
        out_mp3 = os.path.join(out_dir, f"vo-{idx+1:02d}-{sid}.mp3")
        ok = await try_edge_tts(vo_text, voice, rate, out_mp3)
        if not ok:
            edge_all_ok = False
            break
        generated_files[idx] = out_mp3
        await asyncio.sleep(0.8)  # polite pacing to prevent Edge throttling

    provider_used = "edge-tts"
    if not edge_all_ok:
        print("[TTS WARN] edge-tts could not finish all scenes; switching ENTIRE video to gTTS for 100% consistent voice.", file=sys.stderr)
        provider_used = "gtts"
        for idx, scene in enumerate(scenes):
            sid = scene.get("id") or f"scene-{idx+1:02d}"
            vo_text = (scene.get("voiceover") or "").strip()
            if not vo_text:
                continue
            out_mp3 = os.path.join(out_dir, f"vo-{idx+1:02d}-{sid}.mp3")
            gTTS(text=vo_text, lang="id").save(out_mp3)
            generated_files[idx] = out_mp3

    results = []
    for idx, scene in enumerate(scenes):
        sid = scene.get("id") or f"scene-{idx+1:02d}"
        vo_text = (scene.get("voiceover") or "").strip()
        if not vo_text:
            dur_ms = float(scene.get("durationSec", 3.2)) * 1000.0
            results.append({
                "id": sid,
                "audioFile": None,
                "durationMs": dur_ms,
                "durationInFrames": max(45, round((dur_ms / 1000.0) * fps)),
                "words": [],
            })
            continue

        out_mp3 = generated_files[idx]
        audio_dur_ms = round(MP3(out_mp3).info.length * 1000.0, 2)
        words = estimate_word_timings(vo_text, audio_dur_ms)
        min_ms = float(scene.get("minDurationSec", 3.2)) * 1000.0
        final_ms = max(round(audio_dur_ms + 380.0, 2), min_ms)
        results.append({
            "id": sid,
            "provider": provider_used,
            "voiceover": vo_text,
            "audioFile": os.path.basename(out_mp3),
            "audioDurationMs": audio_dur_ms,
            "durationMs": final_ms,
            "durationInFrames": max(60, round((final_ms / 1000.0) * fps)),
            "words": words,
        })
        print(f"[TTS:{provider_used}] {sid}: {len(words)} words, audio={audio_dur_ms:.0f}ms, scene={final_ms:.0f}ms -> {os.path.basename(out_mp3)}")

    manifest_path = os.path.join(out_dir, "tts-manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump({"voice": voice, "provider": provider_used, "rate": rate, "fps": fps, "scenes": results}, f, ensure_ascii=False, indent=2)
    print(f"[OK] Consistent TTS ({provider_used}) manifest saved: {manifest_path}")

if __name__ == "__main__":
    asyncio.run(main())
