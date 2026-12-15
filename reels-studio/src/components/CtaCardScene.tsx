import React from 'react';
import { Audio, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ArrowRight, Check } from 'lucide-react';
import { COLORS, FONTS, GRID, SPRINGS } from '../theme';
import { CtaCardConfig } from '../types';

interface CtaCardSceneProps {
  config: CtaCardConfig;
  theme?: 'kertas' | 'selat';
}

export const CtaCardScene: React.FC<CtaCardSceneProps> = ({ config, theme = 'selat' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isDark = theme === 'selat';

  const cardPop = spring({ frame, fps, config: SPRINGS.editorial });
  const btnPop = spring({ frame: Math.max(0, frame - 14), fps, config: SPRINGS.editorial });

  return (
    <div
      style={{
        position: 'absolute',
        top: GRID.stageTop + 26,
        left: GRID.marginX,
        right: GRID.marginX,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 28,
      }}
    >
      <Sequence from={4} durationInFrames={18}>
        <Audio src={staticFile('sfx/chime.wav')} volume={0.26} />
      </Sequence>

      <div
        style={{
          width: '100%',
          backgroundColor: isDark ? COLORS.selat2 : COLORS.surface,
          borderRadius: 24,
          padding: '36px 38px',
          border: `1.5px solid ${isDark ? 'rgba(234,243,241,0.14)' : COLORS.border}`,
          transform: `translateY(${((1 - cardPop) * 18).toFixed(1)}px)`,
          opacity: cardPop,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
          <Img
            src={staticFile('brand/logo-icon.svg')}
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              border: isDark ? '1px solid rgba(234,243,241,0.18)' : 'none',
            }}
          />
          <span
            style={{
              fontFamily: FONTS.display,
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: isDark ? COLORS.foam : COLORS.ink,
            }}
          >
            {config.cardTitle}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {config.bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 14,
                fontSize: 24,
                lineHeight: 1.4,
                color: isDark ? COLORS.foam2 : COLORS.ink2,
                fontWeight: 500,
              }}
            >
              <Check size={24} color={COLORS.kunyit} strokeWidth={3} style={{ flexShrink: 0, marginTop: 4 }} />
              <span>{b}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Primary Action Button */}
      <div
        style={{
          opacity: frame >= 14 ? btnPop : 0,
          transform: `translateY(${((1 - btnPop) * 14).toFixed(1)}px)`,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          alignItems: 'flex-start',
        }}
      >
        <div
          style={{
            backgroundColor: COLORS.kunyit,
            color: COLORS.kunyitInk,
            padding: '22px 38px',
            borderRadius: 16,
            fontFamily: FONTS.display,
            fontSize: 30,
            fontWeight: 800,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <span>{config.buttonText}</span>
          <ArrowRight size={28} strokeWidth={2.8} />
        </div>
        <div style={{ fontSize: 21, fontWeight: 500, color: isDark ? COLORS.foam2 : COLORS.muted }}>
          {config.subNote}
        </div>
      </div>
    </div>
  );
};
