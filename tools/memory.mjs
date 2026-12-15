import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const MEMORY_DIR = path.join(ROOT, 'memory');
const STATE_PATH = path.join(MEMORY_DIR, 'STATE.md');
const DECISIONS_PATH = path.join(MEMORY_DIR, 'DECISIONS.md');
const CHANGELOG_PATH = path.join(MEMORY_DIR, 'CHANGELOG.md');
const QUEUE_PATH = path.join(ROOT, 'calendar', 'queue.json');

function getWibTimestamp() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);
  return `${parts} WIB`;
}

function safeGit(cmd) {
  try {
    return execSync(`git ${cmd}`, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch {
    return '';
  }
}

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      opts[key] = val;
    }
  }
  return opts;
}

function cmdBoot() {
  const branch = safeGit('branch --show-current') || '(detached/none)';
  const remotes = safeGit('remote -v');
  const dirty = safeGit('status --porcelain');
  const queue = fs.existsSync(QUEUE_PATH) ? JSON.parse(fs.readFileSync(QUEUE_PATH, 'utf8')) : { items: [] };

  const statusCounts = {};
  for (const item of queue.items || []) {
    const s = item.status || 'unknown';
    statusCounts[s] = (statusCounts[s] || 0) + 1;
  }

  console.log('=======================================================');
  console.log('  DIGIMONG.ID — GLOBAL MEMORY BOOT DIGEST');
  console.log('=======================================================');
  console.log(`Time (WIB)  : ${getWibTimestamp()}`);
  console.log(`Workspace   : ${ROOT}`);
  console.log(`Git Branch  : ${branch}`);
  console.log(`Git Remote  : ${remotes ? remotes.split('\n')[0] : 'BELUM TERPASANG (tambahkan remote agar sinkron antar device)'}`);
  console.log(`Working Tree: ${dirty ? `${dirty.split('\n').length} perubahan belum di-commit` : 'Bersih'}`);
  console.log(`Queue Items : ${queue.items?.length || 0} (${JSON.stringify(statusCounts)})`);
  console.log('\n--- memory/STATE.md ---');
  if (fs.existsSync(STATE_PATH)) {
    console.log(fs.readFileSync(STATE_PATH, 'utf8').trim());
  }
  console.log('\n--- Recent Changelog (last 5) ---');
  if (fs.existsSync(CHANGELOG_PATH)) {
    const lines = fs
      .readFileSync(CHANGELOG_PATH, 'utf8')
      .split('\n')
      .filter((l) => l.trim().startsWith('- '));
    console.log(lines.slice(-5).join('\n') || '(Kosong)');
  }
  console.log('\n--- Mandatory Files for Full Context ---');
  console.log('- AGENTS.md');
  console.log('- memory/DECISIONS.md');
  console.log('- memory/CONTENT-MEMORY.md');
  console.log('- brand/brand-bible.md');
  console.log('- brand/proof-bank.md');
  console.log('- brand/content-pillars.md');
  console.log('- brand/script-playbook.md');
  console.log('- brand/feed-design-bible.md');
  console.log('- brand/feed-v4-references/ (5 approved gold-standard PNG benchmarks)');
  console.log('- .agents/skills/digimong-visual-direction/SKILL.md');
}

function cmdLog(args) {
  const actor = args.actor || 'agent';
  const action = args.action || 'update';
  const summary = args.summary;
  if (!summary) {
    console.error('Usage: node tools/memory.mjs log --actor "<name>" --action "<action>" --summary "<ringkasan>"');
    process.exit(1);
  }
  const ts = getWibTimestamp();
  const entry = `- **${ts}** | \`${actor}\` | \`${action}\` — ${summary}\n`;
  fs.appendFileSync(CHANGELOG_PATH, entry, 'utf8');

  if (fs.existsSync(STATE_PATH)) {
    let state = fs.readFileSync(STATE_PATH, 'utf8');
    state = state.replace(/> \*\*Last Updated:\*\* .*/, `> **Last Updated:** ${ts}`);
    state = state.replace(/> \*\*Updated By:\*\* .*/, `> **Updated By:** ${actor}`);
    fs.writeFileSync(STATE_PATH, state, 'utf8');
  }
  console.log(`Logged to memory/CHANGELOG.md & updated STATE.md timestamp:\n${entry.trim()}`);
}

function cmdSyncCheck() {
  const branch = safeGit('branch --show-current') || 'main';
  const remotes = safeGit('remote -v');
  const status = safeGit('status -s');

  console.log('=== Cross-Device Global Memory Sync Check ===');
  console.log(`Branch : ${branch}`);
  console.log(`Remote : ${remotes || 'BELUM ADA'}`);
  console.log(`Status :\n${status || '(Clean — semua sudah ter-commit)'}`);

  if (!remotes) {
    console.log('\n[ACTION] Untuk sinkron lintas device & cron cloud:');
    console.log('  1. Buat repository privat di GitHub/GitLab (misal: digimong-sosmed-agent).');
    console.log('  2. Jalankan: git remote add origin <URL-REPO-PRIVAT>');
    console.log('  3. Jalankan: git add -A && git commit -m "init: digimong sosmed agency" && git push -u origin main');
  } else if (status) {
    console.log('\n[ACTION] Ada perubahan lokal yang belum disinkronkan. Jalankan:');
    console.log('  git add -A && git commit -m "chore(memory): sync social media state" && git push');
  } else {
    console.log('\n[OK] Siap dipull dari device lain atau cron otomatis.');
  }
}

const [, , subcmd, ...rest] = process.argv;
const args = parseArgs(rest);

if (subcmd === 'boot') {
  cmdBoot();
} else if (subcmd === 'log') {
  cmdLog(args);
} else if (subcmd === 'sync-check') {
  cmdSyncCheck();
} else {
  console.log('Usage: node tools/memory.mjs <boot|log|sync-check>');
  process.exit(1);
}
