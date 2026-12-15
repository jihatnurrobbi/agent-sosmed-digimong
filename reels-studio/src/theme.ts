import { loadFont as loadBricolage } from '@remotion/google-fonts/BricolageGrotesque';
import { loadFont as loadJakarta } from '@remotion/google-fonts/PlusJakartaSans';

const bricolage = loadBricolage('normal', {
  weights: ['600', '700', '800'],
  subsets: ['latin'],
});

const jakarta = loadJakarta('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
});

export const FONTS = {
  display: bricolage.fontFamily,
  body: jakarta.fontFamily,
};

export const COLORS = {
  selat: '#0d2b30',
  selat2: '#143a40',
  selat3: '#1d4a51',
  foam: '#eaf3f1',
  foam2: '#a9c2c2',
  kertas: '#f5f6f3',
  surface: '#ffffff',
  sunk: '#eceeea',
  border: '#dfe2dd',
  ink: '#10191b',
  ink2: '#3e4a4d',
  muted: '#5b6669',
  kunyit: '#f4b400',
  kunyit2: '#ffc62e',
  kunyitInk: '#1a1300',
  kunyitDeep: '#8a6100',
  kunyitSoft: '#fff1c7',
  ok: '#1f7a4d',
  okSoft: '#ddf1e5',
  warn: '#93580a',
  warnSoft: '#fcefd3',
  bad: '#b33a27',
  badSoft: '#f9e1dc',
  whatsapp: '#25d366',
};

// Restrained, editorial springs (no cartoonish rubber bounce)
export const SPRINGS = {
  editorial: { damping: 24, stiffness: 185, mass: 0.85 },
  crisp: { damping: 26, stiffness: 225, mass: 0.72 },
  snappy: { damping: 22, stiffness: 210, mass: 0.75 },
  smooth: { damping: 28, stiffness: 130, mass: 1.0 },
  stamp: { damping: 16, stiffness: 240, mass: 0.75 },
};

// Fixed editorial grid constants (1080x1920)
export const GRID = {
  marginX: 80,
  mastheadTop: 192,
  mastheadRuleY: 262,
  headlineTop: 302,
  stageTop: 556,
  stageBottom: 1360,
};
