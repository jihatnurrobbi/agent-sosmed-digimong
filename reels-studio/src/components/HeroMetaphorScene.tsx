import React from 'react';
import { Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, GRID } from '../theme';
import { HeroMetaphorConfig } from '../types';

interface HeroMetaphorSceneProps {
  config: HeroMetaphorConfig;
  theme?: 'kertas' | 'selat' | 'kunyit';
}

/**
 * CREATIVE SCENE 1: HERO METAPHOR STAGE
 * Floating cutout 3D editorial object with organic breathing, slow 3D tilt,
 * grounded floor shadow ellipse, tactile angled sticker slam, and clean sub-caption.
 * Zero boxed card — pure editorial poster storytelling.
 */
export const HeroMetaphorScene: React.FC<HeroMetaphorSceneProps> = ({
  config,
  theme = 'selat',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isDark = theme === 'selat';

  // Object enters with playful weight + settle
  const objEnter = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.9 },
  });

  // Tactile sticker slams in on beat ~frame 34
  const stickerSlam = spring({
    frame: Math.max(0, frame - 34),
    fps,
    config: { damping: 13, stiffness: 260, mass: 0.7 },
  });

  // Sub-caption glides in smoothly
  const subEnter = spring({
    frame: Math.max(0, frame - 48),
    fps,
    config: { damping: 24, stiffness: 170 },
  });

  // Gentle breathing float & slow 3D parallax sway
  const floatY = Math.sin(frame / 18) * 14;
  const tiltDeg = Math.sin(frame / 26) * 2.8;
  const rotateY = Math.cos(frame / 32) * 7;
  const shadowScale = 1 - Math.sin(frame / 18) * 0.08;

  // Floating subtle editorial "Zzz" motion if floatStyle === 'sleep'
  const z1Progress = (frame % 48) / 48;
  const z2Progress = ((frame + 24) % 48) / 48;

  const stickerBg =
    config.stickerTone === 'bad'
      ? COLORS.bad
      : config.stickerTone === 'ok'
        ? COLORS.ok
        : COLORS.kunyit;
  const stickerColor =
    config.stickerTone === 'bad' || config.stickerTone === 'ok' ? '#ffffff' : COLORS.kunyitInk;

  return (
    <div
      style={{
        position: 'absolute',
        top: 560,
        left: GRID.marginX,
        right: GRID.marginX,
        height: 800,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Micro-SFX when tactile sticker lands */}
      <Sequence from={34} durationInFrames={16}>
        <Audio src={staticFile('sfx/stamp.wav')} volume={0.28} />
      </Sequence>

      {/* Editorial arched backdrop pedestal (subtle tonal depth, NOT neon glow!) */}
      <div
        style={{
          position: 'relative',
          width: 720,
          height: 580,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1200,
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 540,
            height: 540,
            borderRadius: '50%',
            backgroundColor: isDark ? 'rgba(234,243,241,0.05)' : 'rgba(13,43,48,0.05)',
            border: `1.5px dashed ${isDark ? 'rgba(234,243,241,0.14)' : 'rgba(13,43,48,0.14)'}`,
            transform: `scale(${(0.75 + objEnter * 0.25).toFixed(3)}) rotate(${(frame * 0.12).toFixed(2)}deg)`,
          }}
        />

        {/* Grounded soft contact shadow under floating object */}
        <div
          style={{
            position: 'absolute',
            bottom: 42,
            width: 340,
            height: 36,
            borderRadius: '50%',
            backgroundColor: isDark ? 'rgba(0,0,0,0.42)' : 'rgba(16,25,27,0.14)',
            filter: 'blur(14px)',
            transform: `scaleX(${(shadowScale * objEnter).toFixed(3)})`,
          }}
        />

        {/* True transparent cutout 3D object */}
        <div
          style={{
            position: 'relative',
            opacity: objEnter,
            transform: `translateY(${((1 - objEnter) * 90 + floatY).toFixed(1)}px) scale(${(0.72 + objEnter * 0.28).toFixed(3)}) rotateZ(${tiltDeg.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`,
            filter: isDark
              ? 'drop-shadow(0 28px 34px rgba(0,0,0,0.45))'
              : 'drop-shadow(0 24px 30px rgba(16,25,27,0.18))',
          }}
        >
          <Img
            src={staticFile(config.assetSrc)}
            style={{
              width: 480,
              height: 480,
              objectFit: 'contain',
            }}
          />
        </div>

        {/* Gentle rising kinetic Zzz when sleeping metaphor */}
        {config.floatStyle === 'sleep' ? (
          <>
            <div
              style={{
                position: 'absolute',
                top: 90 - z1Progress * 70,
                right: 115 - z1Progress * 22,
                fontFamily: FONTS.display,
                fontWeight: 800,
                fontSize: 38,
                color: COLORS.kunyit,
                opacity: Math.sin(z1Progress * Math.PI) * 0.9,
                transform: `rotate(${(-8 + z1Progress * 14).toFixed(1)}deg)`,
              }}
            >
              z
            </div>
            <div
              style={{
                position: 'absolute',
                top: 64 - z2Progress * 80,
                right: 82 - z2Progress * 28,
                fontFamily: FONTS.display,
                fontWeight: 800,
                fontSize: 52,
                color: COLORS.kunyit,
                opacity: Math.sin(z2Progress * Math.PI) * 0.85,
                transform: `rotate(${(6 - z2Progress * 14).toFixed(1)}deg)`,
              }}
            >
              Z
            </div>
          </>
        ) : null}

        {/* Tactile Angled Stamp Sticker */}
        <div
          style={{
            position: 'absolute',
            bottom: 66,
            right: 26,
            backgroundColor: stickerBg,
            color: stickerColor,
            fontFamily: FONTS.display,
            fontWeight: 800,
            fontSize: 28,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            padding: '14px 28px',
            borderRadius: 16,
            boxShadow: '0 18px 36px rgba(0,0,0,0.28)',
            opacity: interpolate(stickerSlam, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `scale(${interpolate(stickerSlam, [0, 1], [1.9, 1]).toFixed(3)}) rotate(-6deg)`,
          }}
        >
          {config.stickerLabel}
        </div>
      </div>

      {/* Crisp bottom editorial takeaway line */}
      <div
        style={{
          marginTop: 28,
          maxWidth: 820,
          textAlign: 'center',
          fontFamily: FONTS.body,
          fontSize: 30,
          fontWeight: 600,
          lineHeight: 1.4,
          color: isDark ? COLORS.foam2 : COLORS.ink2,
          opacity: subEnter,
          transform: `translateY(${((1 - subEnter) * 24).toFixed(1)}px)`,
        }}
      >
        {config.subCaption}
      </div>
    </div>
  );
};
