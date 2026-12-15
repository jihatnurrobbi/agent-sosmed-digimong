import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { slide } from '@remotion/transitions/slide';
import { fade } from '@remotion/transitions/fade';
import {
  irisPortal,
  whipPan,
  zoomThrough,
  cardFlip3d,
  shutterWipe,
  curtainSplit,
} from '../transitions/customTransitions';
import { CanvasShell } from '../components/CanvasShell';
import { KineticHeadline } from '../components/KineticHeadline';
import { RadialHubScene } from '../components/RadialHubScene';
import { SlotGridScene } from '../components/SlotGridScene';
import { SaaSCardScene } from '../components/SaaSCardScene';
import { PhoneShowcaseScene } from '../components/PhoneShowcaseScene';
import { CtaCardScene } from '../components/CtaCardScene';
import { HeroMetaphorScene } from '../components/HeroMetaphorScene';
import { KineticBeatScene } from '../components/KineticBeatScene';
import { SplitWipeScene } from '../components/SplitWipeScene';
import { CameraJourneyScene } from '../components/CameraJourneyScene';
import { PhonePopoutScene } from '../components/PhonePopoutScene';
import { PunchOutroScene } from '../components/PunchOutroScene';
import { FootageStageScene } from '../components/FootageStageScene';
import { DigimongReelProps, ReelScene, TransitionType } from '../types';

const TRANSITION_FRAMES = 14;

export function calculateReelTotalFrames(scenes: ReelScene[]): number {
  if (!scenes.length) return 90;
  const raw = scenes.reduce((sum, s) => sum + (s.durationInFrames || 90), 0);
  const overlap = Math.max(0, scenes.length - 1) * TRANSITION_FRAMES;
  return Math.max(30, raw - overlap);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveTransition(type?: TransitionType, idx = 0): any {
  switch (type) {
    case 'whip-left':
      return whipPan({ direction: 'left' });
    case 'whip-right':
      return whipPan({ direction: 'right' });
    case 'whip-up':
      return whipPan({ direction: 'up' });
    case 'iris-portal':
      return irisPortal({ cx: '50%', cy: '48%' });
    case 'zoom-through':
      return zoomThrough();
    case 'card-flip-3d':
      return cardFlip3d();
    case 'shutter-wipe':
      return shutterWipe();
    case 'curtain-split':
      return curtainSplit();
    case 'fade':
      return fade();
    case 'slide':
      return slide({ direction: 'from-right' });
    default: {
      // Dynamic default rotation so videos are never monotonous even without explicit transitionOut
      const defaults = [
        whipPan({ direction: 'left' }),
        irisPortal({ cx: '50%', cy: '48%' }),
        cardFlip3d(),
        zoomThrough(),
        shutterWipe(),
      ];
      return defaults[idx % defaults.length];
    }
  }
}

const SceneStage: React.FC<{
  scene: ReelScene;
  startGlobalFrame: number;
  totalGlobalFrames: number;
}> = ({ scene, startGlobalFrame, totalGlobalFrames }) => {
  const localFrame = useCurrentFrame();
  const globalProgress = Math.min(1, (startGlobalFrame + localFrame) / Math.max(1, totalGlobalFrames));
  const theme = scene.theme || 'kertas';

  const useCustomFullLayout =
    scene.hideDefaultHeadline ||
    scene.kind === 'kinetic-beat' ||
    scene.kind === 'punch-outro';

  const isFullbleedFootage =
    scene.kind === 'footage-stage' && scene.footageStage?.layout === 'cinematic-fullbleed';

  return (
    <CanvasShell theme={isFullbleedFootage ? 'selat' : theme} globalProgress={globalProgress}>
      {scene.audioSrc ? <Audio src={staticFile(scene.audioSrc)} volume={1} /> : null}

      {/* Full-bleed B-Roll / Photo sits behind Masthead & Headline */}
      {isFullbleedFootage && scene.footageStage ? (
        <FootageStageScene
          config={scene.footageStage}
          theme="selat"
          durationInFrames={scene.durationInFrames}
        />
      ) : null}

      {!useCustomFullLayout ? (
        <div style={{ position: 'relative', zIndex: 20 }}>
          <KineticHeadline
            kicker={scene.kicker}
            text={scene.headline}
            theme={isFullbleedFootage ? 'selat' : theme === 'kunyit' ? 'kertas' : theme}
            words={scene.words}
            durationInFrames={scene.durationInFrames}
          />
        </div>
      ) : null}

      {/* Classic Editorial UI Modules */}
      {scene.kind === 'radial-hub' && scene.radial ? (
        <RadialHubScene
          centerLabel={scene.radial.centerLabel}
          subtitle={scene.radial.subtitle}
          nodes={scene.radial.nodes}
        />
      ) : null}

      {scene.kind === 'slot-grid' && scene.slotGrid ? (
        <SlotGridScene
          headerLeft={scene.slotGrid.headerLeft}
          headerRight={scene.slotGrid.headerRight}
          items={scene.slotGrid.items}
        />
      ) : null}

      {scene.kind === 'saas-card' && scene.saasCard ? (
        <SaaSCardScene config={scene.saasCard} durationInFrames={scene.durationInFrames} />
      ) : null}

      {scene.kind === 'phone-showcase' && scene.phone ? (
        <PhoneShowcaseScene config={scene.phone} />
      ) : null}

      {scene.kind === 'cta-card' && scene.cta ? (
        <CtaCardScene config={scene.cta} theme={theme === 'kunyit' ? 'kertas' : theme} />
      ) : null}

      {/* Bespoke Creative Storytelling Modules (Anti-Monotonous) */}
      {scene.kind === 'hero-metaphor' && scene.heroMetaphor ? (
        <HeroMetaphorScene config={scene.heroMetaphor} theme={theme} />
      ) : null}

      {scene.kind === 'kinetic-beat' && scene.kineticBeat ? (
        <KineticBeatScene
          config={scene.kineticBeat}
          headline={scene.headline}
          durationInFrames={scene.durationInFrames}
        />
      ) : null}

      {scene.kind === 'split-wipe' && scene.splitWipe ? (
        <SplitWipeScene config={scene.splitWipe} durationInFrames={scene.durationInFrames} />
      ) : null}

      {scene.kind === 'camera-journey' && scene.cameraJourney ? (
        <CameraJourneyScene
          config={scene.cameraJourney}
          durationInFrames={scene.durationInFrames}
        />
      ) : null}

      {scene.kind === 'phone-popout' && scene.phonePopout ? (
        <PhonePopoutScene config={scene.phonePopout} />
      ) : null}

      {scene.kind === 'punch-outro' && scene.punchOutro ? (
        <PunchOutroScene config={scene.punchOutro} />
      ) : null}

      {scene.kind === 'footage-stage' && scene.footageStage && !isFullbleedFootage ? (
        <FootageStageScene
          config={scene.footageStage}
          theme={theme}
          durationInFrames={scene.durationInFrames}
        />
      ) : null}
    </CanvasShell>
  );
};

export const DigimongEditorialReel: React.FC<DigimongReelProps> = ({
  bgmSrc = 'sfx/bgm-soft.mp3',
  bgmVolume = 0.17,
  scenes,
}) => {
  const { durationInFrames } = useVideoConfig();

  const starts: number[] = [];
  let cursor = 0;
  for (let i = 0; i < scenes.length; i++) {
    starts.push(cursor);
    cursor += scenes[i].durationInFrames - (i < scenes.length - 1 ? TRANSITION_FRAMES : 0);
  }

  return (
    <AbsoluteFill>
      {bgmSrc ? <Audio src={staticFile(bgmSrc)} volume={bgmVolume} loop /> : null}

      {starts.slice(1).map((st, idx) => (
        <Sequence key={`whoosh-${idx}`} from={Math.max(0, st - 2)} durationInFrames={16}>
          <Audio src={staticFile('sfx/whoosh.wav')} volume={0.25} />
        </Sequence>
      ))}

      <TransitionSeries>
        {scenes.map((scene, idx) => (
          <React.Fragment key={scene.id || idx}>
            <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
              <SceneStage
                scene={scene}
                startGlobalFrame={starts[idx]}
                totalGlobalFrames={durationInFrames}
              />
            </TransitionSeries.Sequence>
            {idx < scenes.length - 1 ? (
              <TransitionSeries.Transition
                presentation={resolveTransition(scene.transitionOut, idx)}
                timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
              />
            ) : null}
          </React.Fragment>
        ))}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
