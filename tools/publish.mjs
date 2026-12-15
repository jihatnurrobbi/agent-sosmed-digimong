import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[k]) process.env[k] = v;
    }
  }
}

function csvEscape(str = '') {
  return `"${String(str).replaceAll('"', '""')}"`;
}

function checkApprovalGate(contentDir, allowDryRun) {
  const statusPath = path.join(contentDir, 'status.json');
  if (!fs.existsSync(statusPath)) {
    throw new Error(`status.json tidak ditemukan di ${contentDir}`);
  }
  const statusObj = JSON.parse(fs.readFileSync(statusPath, 'utf8'));
  if (statusObj.status !== 'approved' && !allowDryRun) {
    throw new Error(
      `SAFETY GATE DITOLAK: Status "${statusObj.status}" (harus "approved" oleh founder). Gunakan --dry-run hanya untuk simulasi.`
    );
  }
  return statusObj;
}

function cmdPack(contentDir, allowDryRun) {
  const statusObj = checkApprovalGate(contentDir, allowDryRun);
  const copy = JSON.parse(fs.readFileSync(path.join(contentDir, 'copy.json'), 'utf8'));
  const assetsDir = path.join(contentDir, 'assets');
  const assetFiles = fs.existsSync(assetsDir)
    ? fs.readdirSync(assetsDir).filter((f) => /\.(png|jpg|jpeg|mp4)$/i.test(f)).sort()
    : [];

  const packDir = path.join(contentDir, 'publish-pack');
  fs.mkdirSync(packDir, { recursive: true });

  const igCaptionFull = [copy.instagram?.caption || '', '', (copy.instagram?.hashtags || []).join(' ')].join('\n').trim();
  const fbCaptionFull = [copy.facebook?.caption || '', '', (copy.facebook?.hashtags || []).join(' ')].join('\n').trim();
  const sched = statusObj.scheduledAt || 'YYYY-MM-DD HH:MM';
  const [datePart = '', timePart = ''] = sched.split(' ');

  // Metricool Bulk CSV Format (Text, Date, Time, Draft, Facebook, Instagram, Picture Url 1..N)
  const headers = ['Text', 'Date', 'Time', 'Draft', 'Facebook', 'Instagram', 'Instagram Post Type', 'First Comment Text'];
  const isReel = assetFiles.includes('reel.mp4');
  const rows = [
    [igCaptionFull, datePart, timePart, 'FALSE', 'FALSE', 'TRUE', isReel ? 'REEL' : 'POST', ''],
    [fbCaptionFull, datePart, timePart, 'FALSE', 'TRUE', 'FALSE', '', copy.facebook?.firstComment || ''],
  ];

  const csvContent = [headers.map(csvEscape).join(','), ...rows.map((r) => r.map(csvEscape).join(','))].join('\n') + '\n';
  fs.writeFileSync(path.join(packDir, 'metricool-import.csv'), csvContent, 'utf8');

  const manifest = {
    slug: copy.slug,
    status: statusObj.status,
    dryRun: allowDryRun,
    scheduledAt: statusObj.scheduledAt,
    timezone: 'Asia/Jakarta',
    format: isReel ? 'reels' : assetFiles.length > 1 ? 'carousel' : 'single',
    assets: assetFiles.map((f) => path.join(assetsDir, f)),
    instagram: { caption: igCaptionFull, altText: copy.instagram?.altText || '' },
    facebook: { caption: fbCaptionFull, firstComment: copy.facebook?.firstComment || '' },
  };
  fs.writeFileSync(path.join(packDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(`[OK] Metricool Publish Pack ready in: ${packDir}`);
  console.log(`     Assets (${assetFiles.length}): ${assetFiles.join(', ') || '(belum ada aset)'}`);
}

async function cmdMeta(contentDir, allowDryRun) {
  loadEnv();
  const statusObj = checkApprovalGate(contentDir, allowDryRun);
  const copy = JSON.parse(fs.readFileSync(path.join(contentDir, 'copy.json'), 'utf8'));
  const token = process.env.META_ACCESS_TOKEN;
  const igUserId = process.env.META_IG_USER_ID;
  const pageId = process.env.META_PAGE_ID;
  const graphVer = process.env.META_GRAPH_VERSION || 'v22.0';
  const publicBase = (process.env.PUBLIC_MEDIA_BASE_URL || '').replace(/\/$/, '');

  const assetsDir = path.join(contentDir, 'assets');
  const pngs = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir).filter((f) => /^slide-\d+\.png$/i.test(f)).sort() : [];
  const hasReel = fs.existsSync(path.join(assetsDir, 'reel.mp4'));

  if (allowDryRun) {
    console.log('=== [DRY RUN] Meta Graph API Publish Plan ===');
    console.log(`Slug        : ${copy.slug}`);
    console.log(`Status      : ${statusObj.status}`);
    console.log(`Graph Ver   : ${graphVer}`);
    console.log(`IG Account  : ${igUserId ? 'SET' : 'MISSING (META_IG_USER_ID)'}`);
    console.log(`FB Page     : ${pageId ? 'SET' : 'MISSING (META_PAGE_ID)'}`);
    console.log(`AccessToken : ${token ? 'SET' : 'MISSING (META_ACCESS_TOKEN)'}`);
    console.log(`Public Base : ${publicBase || 'MISSING (PUBLIC_MEDIA_BASE_URL — Cloudflare R2/Cloudinary)'}`);
    console.log(`Media Found : ${hasReel ? 'reel.mp4 (REELS)' : `${pngs.length} slide PNG`}`);
    return;
  }

  if (!token || !igUserId || !pageId || !publicBase) {
    throw new Error('Lengkapi META_ACCESS_TOKEN, META_IG_USER_ID, META_PAGE_ID, dan PUBLIC_MEDIA_BASE_URL di .env terlebih dahulu (atau gunakan Metricool MCP!).');
  }

  const igCaption = [copy.instagram?.caption || '', '', (copy.instagram?.hashtags || []).join(' ')].join('\n').trim();
  const fbCaption = [copy.facebook?.caption || '', '', (copy.facebook?.hashtags || []).join(' ')].join('\n').trim();

  async function graphPost(endpoint, payload) {
    const res = await fetch(`https://graph.facebook.com/${graphVer}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, access_token: token }),
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(`Meta Graph API Error (${endpoint}): ${JSON.stringify(data.error || data)}`);
    }
    return data;
  }

  let igContainerId;
  if (hasReel) {
    const videoUrl = `${publicBase}/${copy.slug}/reel.mp4`;
    const created = await graphPost(`${igUserId}/media`, {
      media_type: 'REELS',
      video_url: videoUrl,
      caption: igCaption,
      share_to_feed: true,
    });
    igContainerId = created.id;
  } else if (pngs.length > 1) {
    const childIds = [];
    for (const file of pngs) {
      const child = await graphPost(`${igUserId}/media`, {
        image_url: `${publicBase}/${copy.slug}/${file}`,
        is_carousel_item: true,
      });
      childIds.push(child.id);
    }
    const parent = await graphPost(`${igUserId}/media`, {
      media_type: 'CAROUSEL',
      children: childIds.join(','),
      caption: igCaption,
    });
    igContainerId = parent.id;
  } else if (pngs.length === 1) {
    const single = await graphPost(`${igUserId}/media`, {
      image_url: `${publicBase}/${copy.slug}/${pngs[0]}`,
      caption: igCaption,
    });
    igContainerId = single.id;
  } else {
    throw new Error('Tidak ada file media (slide-*.png atau reel.mp4) di folder assets/.');
  }

  const igPub = await graphPost(`${igUserId}/media_publish`, { creation_id: igContainerId });

  // Facebook Page publish (single/reel/link)
  let fbPub;
  if (hasReel) {
    fbPub = await graphPost(`${pageId}/videos`, {
      file_url: `${publicBase}/${copy.slug}/reel.mp4`,
      description: fbCaption,
    });
  } else {
    fbPub = await graphPost(`${pageId}/photos`, {
      url: `${publicBase}/${copy.slug}/${pngs[0]}`,
      message: fbCaption,
    });
  }

  console.log('[OK] Published via Meta Graph API:', { instagram: igPub.id, facebook: fbPub.id });
}

const args = process.argv.slice(2);
const mode = args[0];
const targetArg = args.find((a, i) => i > 0 && !a.startsWith('--'));
const allowDryRun = args.includes('--dry-run');

if (!mode || !targetArg) {
  console.error('Usage: node tools/publish.mjs <pack|meta> content/<slug> [--dry-run]');
  process.exit(1);
}

const contentDir = path.resolve(process.cwd(), targetArg);
if (mode === 'pack') {
  cmdPack(contentDir, allowDryRun);
} else if (mode === 'meta') {
  cmdMeta(contentDir, allowDryRun).catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
} else {
  console.error(`Unknown publish mode: ${mode}. Use "pack" or "meta".`);
  process.exit(1);
}
