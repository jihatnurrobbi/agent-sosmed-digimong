import React from 'react';
import { Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, GRID } from '../theme';
import { KineticBeatConfig } from '../types';

interface KineticBeatSceneProps {
  config: KineticBeatConfig;
  headline: string;
  durationInFrames: number;
}

/**
 * CREATIVE SCENE 2: FULL-BLEED KUNYIT KINETIC SLAM + PEEKING CHARACTER
 * Dramatic rhythm breaker! Full mustard yellow canvas, oversized countdown ring (3 -> 2 -> 1),
 * bold typographic punch, and our stylized 3D character peeking in from the right edge holding a phone!
 */
export const KineticBeatScene: React.FC<KineticBeatSceneProps> = ({
  config,
  headline,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Giant number slams in immediately on beat 0
  const slam = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 240, mass: 0.7 },
  });

  // Countdown tick logic: 3 -> 2 -> 1 across the middle of the scene
  const startCount = config.countdownFrom || 3;
  const tickEvery = Math.max(18, Math.floor((durationInFrames - 28) / startCount));
  const stepIndex = Math.min(startCount - 1, Math.floor(Math.max(0, frame - 10) / tickEvery));
  const currentNum = Math.max(1, startCount - stepIndex);
  const localTickFrame = Math.max(0, frame - 10 - stepIndex * tickEvery);
  const tickBounce = spring({
    frame: localTickFrame,
    fps,
    config: { damping: 14, stiffness: 280 },
  });

  // Stopwatch radial ring sweep
  const ringProgress = interpolate(frame, [8, durationInFrames - 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const radius = 158;
  const circumference = 2 * Math.PI * radius;

  // Character peeks playfully from the right edge around frame 20
  const charPeek = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.85 },
  });
  const charBob = Math.sin(frame / 14) * 8;

  // Binary decision pills pop in near the end
  const verdictPop = spring({
    frame: Math.max(0, frame - 38),
    fps,
    config: { damping: 18, stiffness: 210 },
  });

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {/* Countdown tick SFX */}
      <Sequence from={10} durationInFrames={12}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.26} />
      </Sequence>
      <Sequence from={10 + tickEvery} durationInFrames={12}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.26} />
      </Sequence>
      <Sequence from={10 + tickEvery * 2} durationInFrames={12}>
        <Audio src={staticFile('sfx/chime.wav')} volume={0.28} />
      </Sequence>

      {/* Top Editorial Context Headline */}
      <div
        style={{
          position: 'absolute',
          top: 304,
          left: GRID.marginX,
          right: GRID.marginX,
          fontFamily: FONTS.display,
          fontWeight: 800,
          fontSize: 54,
          lineHeight: 1.1,
          letterSpacing: '-0.03em',
          color: COLORS.selat,
          opacity: slam,
          transform: `translateY(${((1 - slam) * 28).toFixed(1)}px)`,
        }}
      >
        {headline.replaceAll('**', '')}
      </div>

      {/* Center-Left Giant Stopwatch Ring + Oversized Countdown */}
      <div
        style={{
          position: 'absolute',
          top: 530,
          left: GRID.marginX,
          width: 440,
          height: 440,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${(0.7 + slam * 0.3).toFixed(3)})`,
        }}
      >
        <svg width="400" height="400" viewBox="0 0 400 400">
          {/* Dark Selat disc */}
          <circle cx="200" cy="200" r="184" fill={COLORS.selat} />
          {/* Subtle inner track */}
          <circle
            cx="200"
            cy="200"
            r={radius}
            fill="none"
            stroke="rgba(234,243,241,0.16)"
            strokeWidth="12"
          />
          {/* Animated Kunyit countdown arc */}
          <circle
            cx="200"
            cy="200"
            r={radius}
            fill="none"
            stroke={COLORS.kunyit}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * ringProgress}
            transform="rotate(-90 200 200)"
          />
        </svg>

        <div
          style={{
            position: 'absolute',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${(0.86 + tickBounce * 0.14).toFixed(3)})`,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.display,
              fontWeight: 800,
              fontSize: 164,
              lineHeight: 0.9,
              color: COLORS.kertas,
              letterSpacing: '-0.05em',
            }}
          >
            {currentNum}
          </span>
          <span
            style={{
              marginTop: 6,
              fontFamily: FONTS.display,
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: '0.18em',
              color: COLORS.kunyit,
            }}
          >
            {config.bigUnit}
          </span>
        </div>
      </div>

      {/* Stylized 3D Character Peeking Playfully From Right Edge! */}
      {config.characterSrc ? (
        <div
          style={{
            position: 'absolute',
            top: 560,
            right: -30,
            width: 520,
            height: 520,
            opacity: interpolate(charPeek, [0, 0.2], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateX(${((1 - charPeek) * 340).toFixed(1)}px) translateY(${charBob.toFixed(1)}px) rotate(${(-4 + (1 - charPeek) * 14).toFixed(1)}deg)`,
            filter: 'drop-shadow(-18px 24px 28px rgba(13,43,48,0.28))',
            pointerEvents: 'none',
          }}
        >
          <Img
            src={staticFile(config.characterSrc)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
            }}
          />
        </div>
      ) : null}

      {/* Bottom Split Verdict Strip (Inside Safe Zone above Y:1360) */}
      <div
        style={{
          position: 'absolute',
          top: 1090,
          left: GRID.marginX,
          right: GRID.marginX,
          display: 'flex',
          gap: 20,
          opacity: verdictPop,
          transform: `translateY(${((1 - verdictPop) * 38).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            flex: 1,
            backgroundColor: COLORS.selat,
            color: COLORS.foam,
            borderRadius: 24,
            padding: '28px 30px',
            boxShadow: '0 18px 34px rgba(13,43,48,0.20)',
          }}
        >
          <div
            style={{
              fontFamily: FONTS.body,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: COLORS.kunyit,
              marginBottom: 8,
            }}
          >
            PILIHAN A
          </div>
          <div
            style={{
              fontFamily: FONTS.display,
              fontWeight: 800,
              fontSize: 34,
              lineHeight: 1.15,
            }}
          >
            {config.verdictLeft}
          </div>
        </div>

        <div
          style={{
            flex: 1,
            backgroundColor: 'rgba(13,43,48,0.12)',
            border: `2px solid ${COLORS.selat}`,
            color: COLORS.selat,
            borderRadius: 24,
            padding: '28px 30px',
          }}
        >
          <div
            style={{
              fontFamily: FONTS.body,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: COLORS.bad,
              marginBottom: 8,
            }}
          >
            PILIHAN B
          </div>
          <div
            style={{
              fontFamily: FONTS.display,
              fontWeight: 800,
              fontSize: 34,
              lineHeight: 1.15,
            }}
          >
            {config.verdictRight}
          </div>
        </div>
      </div>
    </div>
  );
};
