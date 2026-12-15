import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

function getTodayWib() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const [, , rawSlug, format = 'carousel', pillar = 'bukti-kerja'] = process.argv;
if (!rawSlug) {
  console.error('Usage: npm run content:new -- <slug-topik> [carousel|reels|both] [bukti-kerja|edukasi-ai|penawaran]');
  process.exit(1);
}

const dateStr = getTodayWib();
const folderName = /^\d{4}-\d{2}-\d{2}-/.test(rawSlug) ? slugify(rawSlug) : `${dateStr}-${slugify(rawSlug)}`;
const targetDir = path.join(ROOT, 'content', folderName);

fs.mkdirSync(path.join(targetDir, 'assets'), { recursive: true });

fs.writeFileSync(
  path.join(targetDir, 'brief.md'),
  `# Brief Konten — ${folderName}\n\n- **Pilar:** ${pillar}\n- **Format:** ${format}\n- **Target Industri:** \n- **Tujuan Funnel:** \n- **Angle / Hook Utama:** \n- **Referensi Riset:** \n`,
  'utf8'
);

fs.writeFileSync(
  path.join(targetDir, 'copy.json'),
  JSON.stringify(
    {
      slug: folderName,
      pillar,
      format,
      targetPlatforms: ['instagram', 'facebook'],
      instagram: {
        caption: '',
        hashtags: ['#digimongid'],
        seoKeywords: [],
        altText: '',
      },
      facebook: {
        caption: '',
        firstComment: 'Coba langsung simulasi tampilan website untuk bisnis Anda di https://www.digimong.id',
        hashtags: ['#digimongid'],
      },
      cta: {
        type: pillar === 'edukasi-ai' ? 'ecourse_doku' : 'demo_web',
        url: 'https://www.digimong.id',
      },
    },
    null,
    2
  ) + '\n',
  'utf8'
);

fs.writeFileSync(
  path.join(targetDir, 'status.json'),
  JSON.stringify(
    {
      slug: folderName,
      status: 'draft',
      createdAt: new Date().toISOString(),
      approvedAt: null,
      scheduledAt: null,
      publishedAt: null,
      publisher: 'metricool-mcp',
      externalIds: {},
    },
    null,
    2
  ) + '\n',
  'utf8'
);

console.log(`[OK] Content scaffold created: ${targetDir}`);
