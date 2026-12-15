import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { findBrowserExecutable } from './browser.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const STUDIO_DIR = path.join(ROOT, 'reels-studio');

function main() {
  const args = process.argv.slice(2);
  const specArg = args.find((a) => !a.startsWith('--'));
  const skipTts = args.includes('--no-tts');
  const outIdx = args.indexOf('--out');

  if (!specArg) {
    console.error('Usage: npm run render:reel:pro -- <path/to/reel-spec.json> [--out path/to/reel.mp4] [--no-tts]');
    process.exit(1);
  }

  const specPath = path.resolve(process.cwd(), specArg);
  if (!fs.existsSync(specPath)) {
    console.error(`Reel spec not found: ${specPath}`);
    process.exit(1);
  }

  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const jobId = path.basename(specPath, '.json').replace(/[^a-zA-Z0-9_-]/g, '-');
  const voPublicSubdir = path.posix.join('vo', jobId);
  const voDirAbs = path.join(STUDIO_DIR, 'public', 'vo', jobId);
  fs.mkdirSync(voDirAbs, { recursive: true });

  // 1. Ensure SFX pack exists
  if (!fs.existsSync(path.join(STUDIO_DIR, 'public', 'sfx', 'whoosh.wav'))) {
    console.log('[PRO] Generating UI SFX pack...');
    execFileSync(process.execPath, [path.join(ROOT, 'tools', 'generate-sfx.mjs')], { stdio: 'inherit' });
  }

  // 2. Generate Indonesian Neural TTS + Exact WordBoundary Timestamps (unless --no-tts)
  const hydrated = JSON.parse(JSON.stringify(spec));
  if (!skipTts) {
    console.log('[PRO] Synthesizing Indonesian Neural Voiceover + WordBoundary Timestamps...');
    execFileSync('python', [path.join(ROOT, 'tools', 'tts-sync.py'), specPath, voDirAbs], {
      stdio: 'inherit',
    });
    const manifest = JSON.parse(fs.readFileSync(path.join(voDirAbs, 'tts-manifest.json'), 'utf8'));
    hydrated.scenes = hydrated.scenes.map((scene, idx) => {
      const m = manifest.scenes[idx];
      if (!m) return scene;
      return {
        ...scene,
        audioSrc: m.audioFile ? `${voPublicSubdir}/${m.audioFile}` : undefined,
        durationInFrames: m.durationInFrames || scene.durationInFrames || 90,
        words: m.words || [],
      };
    });
  }

  // 3. Write hydrated props file for Remotion
  const propsPath = path.join(voDirAbs, 'hydrated-props.json');
  fs.writeFileSync(propsPath, JSON.stringify(hydrated, null, 2), 'utf8');

  const baseDir = path.dirname(specPath);
  const outMp4 =
    outIdx >= 0
      ? path.resolve(process.cwd(), args[outIdx + 1])
      : path.resolve(baseDir, spec.outputDir || 'assets', spec.outputFile || 'reel.mp4');
  fs.mkdirSync(path.dirname(outMp4), { recursive: true });
  const coverPng = path.join(path.dirname(outMp4), 'cover.png');

  const browserExecutable = findBrowserExecutable();
  const remotionBin = path.join(
    STUDIO_DIR,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'remotion.cmd' : 'remotion'
  );

  const isWin = process.platform === 'win32';
  function runRemotion(subArgs) {
    if (isWin) {
      execFileSync('cmd.exe', ['/c', remotionBin, ...subArgs], { cwd: STUDIO_DIR, stdio: 'inherit' });
    } else {
      execFileSync(remotionBin, subArgs, { cwd: STUDIO_DIR, stdio: 'inherit' });
    }
  }

  const firstSceneFrames = hydrated.scenes?.[0]?.durationInFrames || 100;
  const coverFrame = Math.max(40, firstSceneFrames - 18);
  console.log(`[PRO] Rendering cover.png (frame ${coverFrame}) -> ${coverPng}`);
  runRemotion([
    'still',
    'src/index.ts',
    'DigimongEditorialReel',
    coverPng,
    `--props=${propsPath}`,
    `--frame=${coverFrame}`,
    `--browser-executable=${browserExecutable}`,
  ]);

  console.log(`[PRO] Rendering Remotion Editorial Motion Reel -> ${outMp4}`);
  runRemotion([
    'render',
    'src/index.ts',
    'DigimongEditorialReel',
    outMp4,
    `--props=${propsPath}`,
    `--browser-executable=${browserExecutable}`,
    '--codec=h264',
    '--pixel-format=yuv420p',
    '--crf=20',
  ]);

  const kb = Math.round(fs.statSync(outMp4).size / 1024);
  console.log(`[OK] Pro Motion Reel rendered: ${outMp4} (${kb} KB)`);
}

main();
