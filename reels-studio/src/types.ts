export interface WordTiming {
  word: string;
  startMs: number;
  durationMs: number;
  endMs: number;
}

export type TransitionType =
  | 'whip-left'
  | 'whip-right'
  | 'whip-up'
  | 'iris-portal'
  | 'zoom-through'
  | 'card-flip-3d'
  | 'shutter-wipe'
  | 'curtain-split'
  | 'slide'
  | 'fade';

export interface RadialNode {
  label: string;
  icon?: 'globe' | 'zap' | 'shopping' | 'layers' | 'wrench' | 'message' | 'chart';
}

export interface SlotItem {
  label: string;
  sub?: string;
  accent?: string;
  icon?: 'globe' | 'zap' | 'building' | 'shopping' | 'cpu' | 'shield' | 'message' | 'sheet';
}

export interface SaaSCardConfig {
  moduleTitle: string;
  moduleMeta?: string;
  tabs?: string[];
  activeTabTimeline?: number[];
  variant: 'typing-search' | 'chat-followup' | 'invoice-stamp' | 'cursor-approve' | 'before-after';
  searchQuery?: string;
  searchResults?: Array<{ title: string; meta: string; badge: string }>;
  messages?: Array<{ tag: string; text: string; reply?: boolean }>;
  invoice?: { code: string; client: string; amount: string; stamp: string };
  approval?: {
    cardTitle: string;
    cardText: string;
    targetLabel: string;
    buttonLabel: string;
    approvedLabel: string;
  };
  beforeAfter?: {
    beforeTag: string;
    beforeTitle: string;
    beforePoints: string[];
    afterTag: string;
    afterTitle: string;
    afterPoints: string[];
  };
}

export interface PhoneShowcaseConfig {
  url: string;
  badge: string;
  heroTitle: string;
  heroSub: string;
  ctaLabel: string;
  waHeader: string;
  waMessage: string;
}

export interface CtaCardConfig {
  cardTitle: string;
  bullets: string[];
  buttonText: string;
  subNote: string;
}

// --- NEW BESPOKE CREATIVE STORYTELLING SCENE CONFIGS ---

export interface HeroMetaphorConfig {
  assetSrc: string; // Transparent PNG cutout in public/
  stickerLabel: string;
  stickerTone?: 'bad' | 'kunyit' | 'ok';
  subCaption: string;
  floatStyle?: 'sleep' | 'bounce' | 'tilt';
}

export interface KineticBeatConfig {
  bigNumber: string; // e.g. "3"
  bigUnit: string; // e.g. "DETIK"
  countdownFrom?: number; // e.g. 3 -> 2 -> 1
  characterSrc?: string; // Cutout character peeking from edge!
  verdictLeft: string;
  verdictRight: string;
}

export interface SplitWipeConfig {
  topLabel: string;
  topTitle: string;
  topSub: string;
  topAssetSrc?: string;
  bottomLabel: string;
  bottomTitle: string;
  bottomPoints: string[];
}

export interface CameraJourneyConfig {
  steps: Array<{
    num: string;
    title: string;
    desc: string;
    highlight?: boolean;
  }>;
}

export interface PhonePopoutConfig {
  url: string;
  heroTitle: string;
  ctaLabel: string;
  bubbles: Array<{
    sender: string;
    text: string;
    time: string;
  }>;
  characterSrc?: string;
}

export interface PunchOutroConfig {
  eyebrow: string;
  bigLine1: string;
  bigLine2: string; // supports **accent**
  buttonText: string;
  subNote: string;
  characterSrc?: string;
}

export interface FootageStageConfig {
  mediaType: 'video' | 'photo';
  mediaSrc: string; // Relative path in reels-studio/public/ (e.g. "assets/broll/clip.mp4") or https URL
  layout?: 'editorial-frame' | 'split-broll' | 'cinematic-fullbleed';
  badge?: string;
  calloutTitle?: string;
  calloutSub?: string;
  startFromFrame?: number;
  playbackRate?: number;
}

export type SceneKind =
  | 'radial-hub'
  | 'slot-grid'
  | 'saas-card'
  | 'phone-showcase'
  | 'cta-card'
  | 'hero-metaphor'
  | 'kinetic-beat'
  | 'split-wipe'
  | 'camera-journey'
  | 'phone-popout'
  | 'punch-outro'
  | 'footage-stage';

export interface ReelScene {
  id: string;
  theme?: 'kertas' | 'selat' | 'kunyit';
  kind: SceneKind;
  transitionOut?: TransitionType;
  hideDefaultHeadline?: boolean; // For full-bleed kinetic/outro scenes with custom typography layout
  kicker?: string;
  headline: string;
  voiceover?: string;
  audioSrc?: string;
  durationInFrames: number;
  words?: WordTiming[];
  radial?: {
    centerLabel: string;
    subtitle?: string;
    nodes: RadialNode[];
  };
  slotGrid?: {
    headerLeft: string;
    headerRight?: string;
    items: SlotItem[];
  };
  saasCard?: SaaSCardConfig;
  phone?: PhoneShowcaseConfig;
  cta?: CtaCardConfig;
  heroMetaphor?: HeroMetaphorConfig;
  kineticBeat?: KineticBeatConfig;
  splitWipe?: SplitWipeConfig;
  cameraJourney?: CameraJourneyConfig;
  phonePopout?: PhonePopoutConfig;
  punchOutro?: PunchOutroConfig;
  footageStage?: FootageStageConfig;
}

export interface DigimongReelProps {
  title: string;
  fps: number;
  bgmSrc?: string;
  bgmVolume?: number;
  scenes: ReelScene[];
}
