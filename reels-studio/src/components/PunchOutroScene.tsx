import React from 'react';
import { Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ArrowUpRight } from 'lucide-react';
import { COLORS, FONTS, GRID } from '../theme';
import { PunchOutroConfig } from '../types';

interface PunchOutroSceneProps {
  config: PunchOutroConfig;
}

/**
 * CREATIVE SCENE 6: PUNCHY BRAND FINALE
 * High-contrast editorial finale: giant masked two-line typography,
 * crisp kunyit CTA button with subtle light sweep, and friendly cutout character beside it.
 */
export const PunchOutroScene: React.FC<PunchOutroSceneProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const line1 = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 20, stiffness: 190 },
  });
  const line2 = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 18, stiffness: 185 },
  });
  const btnPop = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 16, stiffness: 210 },
  });
  const charPop = spring({
    frame: Math.max(0, frame - 20),
    fps,
    config: { damping: 15, stiffness: 165 },
  });

  // Subtle light sheen sweeping across CTA button
  const sheenX = interpolate(frame, [38, 68], [-120, 480], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderAccentText = (text: string) => {
    return text.split(/(\*\*.*?\*\*)/g).map((seg, i) => {
      if (seg.startsWith('**') && seg.endsWith('**')) {
        return (
          <span key={i} style={{ color: COLORS.kunyit, fontStyle: 'italic' }}>
            {seg.slice(2, -2)}
          </span>
        );
      }
      return <span key={i}>{seg}</span>;
    });
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: 320,
        left: GRID.marginX,
        right: GRID.marginX,
        height: 1040,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <Sequence from={26} durationInFrames={16}>
        <Audio src={staticFile('sfx/chime.wav')} volume={0.26} />
      </Sequence>

      <div
        style={{
          fontFamily: FONTS.body,
          fontSize: 18,
          fontWeight: 800,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: COLORS.kunyit,
          marginBottom: 22,
          opacity: line1,
        }}
      >
        {config.eyebrow}
      </div>

      {/* Masked Line 1 */}
      <div style={{ overflow: 'hidden', paddingBottom: 8 }}>
        <div
          style={{
            fontFamily: FONTS.display,
            fontWeight: 800,
            fontSize: 82,
            lineHeight: 1.04,
            letterSpacing: '-0.04em',
            color: COLORS.foam,
            transform: `translateY(${((1 - line1) * 110).toFixed(1)}%)`,
          }}
        >
          {config.bigLine1}
        </div>
      </div>

      {/* Masked Line 2 */}
      <div style={{ overflow: 'hidden', paddingBottom: 14, marginBottom: 42 }}>
        <div
          style={{
            fontFamily: FONTS.display,
            fontWeight: 800,
            fontSize: 82,
            lineHeight: 1.06,
            letterSpacing: '-0.04em',
            color: COLORS.foam,
            transform: `translateY(${((1 - line2) * 110).toFixed(1)}%)`,
          }}
        >
          {renderAccentText(config.bigLine2)}
        </div>
      </div>

      {/* CTA Button + Character Row */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
        }}
      >
        <div style={{ flex: 1, zIndex: 10 }}>
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 16,
              backgroundColor: COLORS.kunyit,
              color: COLORS.kunyitInk,
              borderRadius: 22,
              padding: '28px 40px',
              fontFamily: FONTS.display,
              fontWeight: 800,
              fontSize: 34,
              letterSpacing: '-0.02em',
              boxShadow: '0 22px 48px rgba(244,180,0,0.32)',
              opacity: btnPop,
              transform: `scale(${(0.85 + btnPop * 0.15).toFixed(3)})`,
            }}
          >
            {/* Subtle editorial sheen */}
            <div
              style={{
                position: 'absolute',
                top: -20,
                bottom: -20,
                left: sheenX,
                width: 70,
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)',
                transform: 'skewX(-22deg)',
              }}
            />
            <span>{config.buttonText}</span>
            <ArrowUpRight size={34} strokeWidth={2.8} />
          </div>

          <div
            style={{
              marginTop: 24,
              fontFamily: FONTS.body,
              fontSize: 24,
              fontWeight: 500,
              color: COLORS.foam2,
              lineHeight: 1.45,
              opacity: btnPop,
            }}
          >
            {config.subNote}
          </div>
        </div>

        {config.characterSrc ? (
          <div
            style={{
              width: 300,
              height: 300,
              flexShrink: 0,
              opacity: interpolate(charPop, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }),
              transform: `translateY(${((1 - charPop) * 80 + Math.sin(frame / 14) * 6).toFixed(1)}px) scale(${(0.82 + charPop * 0.18).toFixed(3)})`,
              filter: 'drop-shadow(0 22px 30px rgba(0,0,0,0.45))',
            }}
          >
            <Img
              src={staticFile(config.characterSrc)}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
};
