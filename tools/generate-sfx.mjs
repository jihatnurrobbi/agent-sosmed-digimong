import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT_DIR = path.join(ROOT, 'reels-studio', 'public', 'sfx');
fs.mkdirSync(OUT_DIR, { recursive: true });

function runFfmpeg(args, outFile) {
  execFileSync(ffmpegPath, ['-y', ...args, outFile], { stdio: 'ignore' });
  const kb = Math.round(fs.statSync(outFile).size / 1024);
  console.log(`[SFX] Generated ${path.basename(outFile)} (${kb} KB)`);
}

// 1. Pop: crisp bubble pop (pitch sweep 280Hz -> 820Hz, 95ms)
runFfmpeg(
  [
    '-f', 'lavfi',
    '-i', "aevalsrc=0.45*sin(2*PI*(280+540*t/0.095)*t)*exp(-t*32):s=48000:d=0.11",
    '-af', 'afade=t=in:d=0.006,afade=t=out:st=0.06:d=0.05',
  ],
  path.join(OUT_DIR, 'pop.wav')
);

// 2. Whoosh: soft filtered pink-noise air swipe (320ms)
runFfmpeg(
  [
    '-f', 'lavfi',
    '-i', 'anoisesrc=color=pink:amplitude=0.35:s=48000:d=0.32',
    '-af', 'bandpass=f=900:width_type=h:w=1400,afade=t=in:d=0.09,afade=t=out:st=0.14:d=0.18,volume=0.85',
  ],
  path.join(OUT_DIR, 'whoosh.wav')
);

// 3. Click: sharp modern UI mouse click (50ms)
runFfmpeg(
  [
    '-f', 'lavfi',
    '-i', "aevalsrc=(0.5*sin(2*PI*1800*t)+0.3*sin(2*PI*3600*t))*exp(-t*95):s=48000:d=0.06",
    '-af', 'highpass=f=600',
  ],
  path.join(OUT_DIR, 'click.wav')
);

// 4. Stamp: tactile low thud + crisp harmonic ping (240ms)
runFfmpeg(
  [
    '-f', 'lavfi',
    '-i', "aevalsrc=(0.65*sin(2*PI*(150-70*t/0.2)*t)*exp(-t*18)+0.22*sin(2*PI*1200*t)*exp(-t*35)):s=48000:d=0.25",
    '-af', 'afade=t=out:st=0.15:d=0.10',
  ],
  path.join(OUT_DIR, 'stamp.wav')
);

// 5. Chime: warm two-note harmonic bell (C6 + G6, 520ms)
runFfmpeg(
  [
    '-f', 'lavfi',
    '-i', "aevalsrc=0.28*sin(2*PI*1046.5*t)*exp(-t*6)+0.22*sin(2*PI*1568*max(0\\,t-0.06))*exp(-max(0\\,t-0.06)*6)*gt(t\\,0.06):s=48000:d=0.55",
    '-af', 'afade=t=in:d=0.008,afade=t=out:st=0.35:d=0.20',
  ],
  path.join(OUT_DIR, 'chime.wav')
);

// 6. Soft minimal ambient BGM pad (warm major-9th gentle pulse, 30s loopable, subtle volume)
runFfmpeg(
  [
    '-f', 'lavfi',
    '-i', "aevalsrc=0.07*(sin(2*PI*220*t)+0.7*sin(2*PI*277.18*t)+0.6*sin(2*PI*329.63*t)+0.4*sin(2*PI*493.88*t))*(0.78+0.22*sin(2*PI*0.5*t)):s=48000:d=30",
    '-af', 'lowpass=f=900,afade=t=in:d=1.2,afade=t=out:st=28.5:d=1.5',
    '-c:a', 'libmp3lame',
    '-b:a', '128k',
  ],
  path.join(OUT_DIR, 'bgm-soft.mp3')
);

console.log('[OK] All royalty-free procedural UI SFX & soft BGM generated!');
