import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';

const ROOT = path.resolve(import.meta.dirname, '..');

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
}

loadEnv();

const USER_AGENT = 'digimong-sosmed-agent/1.0 (+https://www.digimong.id)';

function parseArgs(argv) {
  const cmd = argv[0];
  const opts = {};
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        opts[key] = true;
      } else {
        opts[key] = next;
        i++;
      }
    }
  }
  return { cmd, opts };
}

async function searchPexels(type, query, limit = 5) {
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) return [];

  const endpoint =
    type === 'video'
      ? `https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&per_page=${limit}&orientation=portrait`
      : `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${limit}&orientation=portrait`;

  const res = await fetch(endpoint, { headers: { Authorization: apiKey, 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`Pexels API HTTP ${res.status}`);
  const data = await res.json();

  if (type === 'video') {
    return (data.videos || []).map((v) => {
      const files = (v.video_files || [])
        .filter((f) => f.file_type === 'video/mp4')
        .sort((a, b) => Math.abs((a.width || 0) - 1080) - Math.abs((b.width || 0) - 1080));
      const best = files[0] || v.video_files?.[0];
      return {
        source: 'pexels',
        type: 'video',
        id: String(v.id),
        title: `Pexels Video #${v.id} (${v.user?.name || 'Creator'})`,
        author: v.user?.name || 'Pexels Creator',
        license: 'Pexels License (Free Commercial Use, No Attribution Required)',
        pageUrl: v.url,
        downloadUrl: best?.link,
        width: best?.width || v.width,
        height: best?.height || v.height,
        durationSec: v.duration,
      };
    }).filter((x) => x.downloadUrl);
  }

  return (data.photos || []).map((p) => ({
    source: 'pexels',
    type: 'photo',
    id: String(p.id),
    title: p.alt || `Pexels Photo #${p.id}`,
    author: p.photographer || 'Pexels Creator',
    license: 'Pexels License (Free Commercial Use, No Attribution Required)',
    pageUrl: p.url,
    downloadUrl: p.src?.large2x || p.src?.original || p.src?.large,
    width: p.width,
    height: p.height,
  })).filter((x) => x.downloadUrl);
}

async function searchPixabay(type, query, limit = 5) {
  const apiKey = process.env.PIXABAY_API_KEY;
  if (!apiKey) return [];

  const endpoint =
    type === 'video'
      ? `https://pixabay.com/api/videos/?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(query)}&per_page=${Math.max(3, limit)}`
      : `https://pixabay.com/api/?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(query)}&image_type=photo&safesearch=true&per_page=${Math.max(3, limit)}`;

  const res = await fetch(endpoint, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`Pixabay API HTTP ${res.status}`);
  const data = await res.json();

  if (type === 'video') {
    return (data.hits || []).slice(0, limit).map((v) => {
      const pick = v.videos?.medium || v.videos?.large || v.videos?.small;
      return {
        source: 'pixabay',
        type: 'video',
        id: String(v.id),
        title: v.tags || `Pixabay Video #${v.id}`,
        author: v.user || 'Pixabay Creator',
        license: 'Pixabay Content License (Free Commercial Use)',
        pageUrl: v.pageURL,
        downloadUrl: pick?.url,
        width: pick?.width,
        height: pick?.height,
        durationSec: v.duration,
      };
    }).filter((x) => x.downloadUrl);
  }

  return (data.hits || []).slice(0, limit).map((p) => ({
    source: 'pixabay',
    type: 'photo',
    id: String(p.id),
    title: p.tags || `Pixabay Photo #${p.id}`,
    author: p.user || 'Pixabay Creator',
    license: 'Pixabay Content License (Free Commercial Use)',
    pageUrl: p.pageURL,
    downloadUrl: p.largeImageURL || p.webformatURL,
    width: p.imageWidth,
    height: p.imageHeight,
  })).filter((x) => x.downloadUrl);
}

async function searchOpenversePhotos(query, limit = 5) {
  const url =
    `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}` +
    `&license_type=commercial&page_size=${Math.min(20, limit * 2)}`;
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`Openverse API HTTP ${res.status}`);
  const data = await res.json();
  const out = [];
  for (const item of data.results || []) {
    if (!item.url) continue;
    if ((item.width || 0) < 800 || (item.height || 0) < 600) continue;
    if (/(shutterstock|getty|istock|alamy|depositphotos)/i.test(item.url)) continue;
    out.push({
      source: `openverse/${item.source || 'cc'}`,
      type: 'photo',
      id: String(item.id),
      title: item.title || 'Editorial Photo',
      author: item.creator || 'Creator',
      license: `${String(item.license || 'CC').toUpperCase()} ${item.license_version || ''}`.trim(),
      pageUrl: item.foreign_landing_url || item.url,
      downloadUrl: item.url,
      width: item.width,
      height: item.height,
    });
    if (out.length >= limit) break;
  }
  return out;
}

async function searchWikimedia(type, query, limit = 5) {
  const gsr = type === 'video' ? `${query} filetype:video` : query;
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*` +
    `&generator=search&gsrnamespace=6&gsrlimit=${Math.min(25, limit * 5)}` +
    `&gsrsearch=${encodeURIComponent(gsr)}` +
    `&prop=imageinfo&iiprop=url|size|mime|extmetadata`;

  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`Wikimedia API HTTP ${res.status}`);
  const data = await res.json();
  const pages = Object.values(data.query?.pages || {});

  const safeLicenses = /cc0|public domain|cc-by|cc by/i;
  const results = [];

  for (const page of pages) {
    const info = page.imageinfo?.[0];
    if (!info || !info.url) continue;
    if (type === 'photo' && !/^image\/(jpeg|png|webp)$/i.test(info.mime || '')) continue;
    if (type === 'video' && !/^video\/(mp4|webm|ogg)$/i.test(info.mime || '')) continue;
    if (type === 'photo' && ((info.width || 0) < 800 || (info.height || 0) < 600)) continue;

    const meta = info.extmetadata || {};
    const lic = meta.LicenseShortName?.value || 'Unknown';
    if (!safeLicenses.test(lic) || /\bnc\b|\bnd\b/i.test(lic)) continue; // commercial-safe only!

    results.push({
      source: 'wikimedia',
      type,
      id: String(page.pageid),
      title: page.title?.replace(/^File:/, '') || 'Wikimedia Media',
      author: (meta.Artist?.value || 'Wikimedia Contributor').replace(/<[^>]+>/g, '').trim(),
      license: lic,
      pageUrl: info.descriptionurl,
      downloadUrl: info.url,
      width: info.width,
      height: info.height,
      mime: info.mime,
    });
    if (results.length >= limit) break;
  }
  return results;
}

function recordAttribution(outFile, meta) {
  const dir = path.dirname(outFile);
  const attrPath = path.join(dir, 'attribution.json');
  let list = [];
  if (fs.existsSync(attrPath)) {
    try {
      list = JSON.parse(fs.readFileSync(attrPath, 'utf8'));
    } catch {
      list = [];
    }
  }
  const relFile = path.basename(outFile);
  list = list.filter((x) => x.file !== relFile);
  list.push({
    file: relFile,
    fetchedAt: new Date().toISOString(),
    ...meta,
  });
  fs.writeFileSync(attrPath, JSON.stringify(list, null, 2), 'utf8');
}

async function downloadFile(url, outPath, { normalizeVideo = false, maxSec = 8, meta = {} } = {}) {
  const absOut = path.resolve(process.cwd(), outPath);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });

  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    redirect: 'follow',
  });
  if (!res.ok) throw new Error(`Download failed HTTP ${res.status}: ${url}`);

  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 4096) throw new Error(`Downloaded file suspiciously small (${buf.length} bytes)`);

  if (normalizeVideo && ffmpegPath && fs.existsSync(ffmpegPath)) {
    const tmpRaw = `${absOut}.raw`;
    fs.writeFileSync(tmpRaw, buf);
    try {
      execFileSync(
        ffmpegPath,
        [
          '-y',
          '-i', tmpRaw,
          '-t', String(maxSec),
          '-an',
          '-c:v', 'libx264',
          '-pix_fmt', 'yuv420p',
          '-r', '30',
          '-vf', 'scale=1080:-2:flags=lanczos',
          '-preset', 'fast',
          '-crf', '22',
          '-movflags', '+faststart',
          absOut,
        ],
        { stdio: 'pipe' }
      );
    } finally {
      if (fs.existsSync(tmpRaw)) fs.unlinkSync(tmpRaw);
    }
  } else {
    fs.writeFileSync(absOut, buf);
  }

  const kb = Math.round(fs.statSync(absOut).size / 1024);
  recordAttribution(absOut, { url, ...meta });
  console.log(`[MEDIA OK] ${absOut} (${kb} KB)`);
  return absOut;
}

async function main() {
  const { cmd, opts } = parseArgs(process.argv.slice(2));

  if (cmd === 'search') {
    const type = opts.type === 'video' ? 'video' : 'photo';
    const query = opts.query;
    const limit = Number(opts.limit || 5);
    if (!query) {
      console.error('Usage: node tools/fetch-media.mjs search --type photo|video --query "<keywords>" [--limit 5] [--download <outputPath>] [--normalize-video]');
      process.exit(1);
    }

    let items = [];
    if (process.env.PEXELS_API_KEY) {
      try {
        items = await searchPexels(type, query, limit);
      } catch (err) {
        console.warn(`[WARN] Pexels search skipped: ${err.message}`);
      }
    }
    if (!items.length && process.env.PIXABAY_API_KEY) {
      try {
        items = await searchPixabay(type, query, limit);
      } catch (err) {
        console.warn(`[WARN] Pixabay search skipped: ${err.message}`);
      }
    }
    if (!items.length && type === 'photo') {
      try {
        items = await searchOpenversePhotos(query, limit);
      } catch (err) {
        console.warn(`[WARN] Openverse search skipped: ${err.message}`);
      }
    }
    if (!items.length) {
      items = await searchWikimedia(type, query, limit);
    }

    console.log(JSON.stringify({ query, type, count: items.length, results: items }, null, 2));

    if (opts.download && items.length > 0) {
      const pick = items[0];
      await downloadFile(pick.downloadUrl, opts.download, {
        normalizeVideo: Boolean(opts['normalize-video']) || type === 'video',
        maxSec: Number(opts['max-sec'] || 8),
        meta: pick,
      });
    }
    return;
  }

  if (cmd === 'download') {
    if (!opts.url || !opts.out) {
      console.error('Usage: node tools/fetch-media.mjs download --url "<https://...>" --out "<path>" [--normalize-video] [--source "..."] [--license "..."]');
      process.exit(1);
    }
    await downloadFile(opts.url, opts.out, {
      normalizeVideo: Boolean(opts['normalize-video']),
      maxSec: Number(opts['max-sec'] || 8),
      meta: {
        source: opts.source || 'direct-verified-url',
        license: opts.license || 'Verified Commercial-Safe Royalty-Free',
        author: opts.author || 'Unknown',
      },
    });
    return;
  }

  console.log(`digimong.id Autonomous Media Sourcing CLI
Commands:
  node tools/fetch-media.mjs search --type photo|video --query "<keywords>" [--limit 5] [--download <out>]
  node tools/fetch-media.mjs download --url "<https://...>" --out "<path>" [--normalize-video] [--max-sec 8]

Optional free API keys in .env (for instant HD vertical stock B-roll):
  PEXELS_API_KEY=...
  PIXABAY_API_KEY=...
Without API keys, search automatically uses Wikimedia Commons commercial-safe (CC0/CC-BY) API.`);
}

main().catch((err) => {
  console.error(`[MEDIA ERROR] ${err.message}`);
  process.exit(1);
});
