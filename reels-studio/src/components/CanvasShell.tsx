import React from 'react';
import { AbsoluteFill } from 'remotion';
import { COLORS, FONTS, GRID } from '../theme';

export type CanvasTheme = 'kertas' | 'selat' | 'kunyit';

interface CanvasShellProps {
  theme?: CanvasTheme;
  globalProgress: number; // 0..1
  children: React.ReactNode;
}

export const CanvasShell: React.FC<CanvasShellProps> = ({
  theme = 'kertas',
  globalProgress,
  children,
}) => {
  const isDark = theme === 'selat';
  const isKunyit = theme === 'kunyit';

  const bg = isDark
    ? COLORS.selat
    : isKunyit
      ? COLORS.kunyit
      : COLORS.kertas;

  const bgImage = isDark
    ? 'linear-gradient(175deg, #0f3238 0%, #0d2b30 58%, #092024 100%)'
    : isKunyit
      ? 'linear-gradient(175deg, #f7bc17 0%, #f4b400 58%, #e8a800 100%)'
      : 'linear-gradient(175deg, #f7f8f5 0%, #f5f6f3 58%, #eff1ed 100%)';

  const textColor = isDark ? COLORS.foam : isKunyit ? COLORS.selat : COLORS.ink;
  const domainColor = isDark
    ? COLORS.foam2
    : isKunyit
      ? 'rgba(13,43,48,0.78)'
      : COLORS.muted;
  const ruleColor = isDark
    ? 'rgba(234,243,241,0.14)'
    : isKunyit
      ? 'rgba(13,43,48,0.18)'
      : 'rgba(16,25,27,0.10)';
  const progressTrackColor = isDark
    ? 'rgba(234,243,241,0.10)'
    : isKunyit
      ? 'rgba(13,43,48,0.14)'
      : 'rgba(16,25,27,0.06)';
  const progressFillColor = isKunyit ? COLORS.selat : COLORS.kunyit;
  const dotColor = isKunyit ? COLORS.selat : COLORS.kunyit;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        backgroundImage: bgImage,
        fontFamily: FONTS.body,
        color: textColor,
        overflow: 'hidden',
      }}
    >
      {/* Ultra-quiet 5px top hairline progress bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          backgroundColor: progressTrackColor,
          zIndex: 50,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${(Math.max(0, Math.min(1, globalProgress)) * 100).toFixed(2)}%`,
            backgroundColor: progressFillColor,
          }}
        />
      </div>

      {/* ADAPTIVE FIXED BRAND MASTHEAD (Y: 192..262, locked to 80px grid)
          HANYA Logo resmi digimong.id (kiri) + www.digimong.id (kanan).
          Otomatis kontras di atas Kertas, Selat, dan Kunyit! */}
      <div
        style={{
          position: 'absolute',
          top: GRID.mastheadTop,
          left: GRID.marginX,
          right: GRID.marginX,
          height: GRID.mastheadRuleY - GRID.mastheadTop,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: `1.5px solid ${ruleColor}`,
          paddingBottom: 14,
          zIndex: 40,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span
            style={{
              fontFamily: FONTS.display,
              fontWeight: 800,
              fontSize: 32,
              letterSpacing: '-0.055em',
              color: textColor,
              lineHeight: 1,
            }}
          >
            digimong
            <span style={{ color: dotColor }}>.</span>
            id
          </span>
        </div>

        <span
          style={{
            fontFamily: FONTS.body,
            fontWeight: 600,
            fontSize: 21,
            letterSpacing: '-0.01em',
            color: domainColor,
          }}
        >
          www.digimong.id
        </span>
      </div>

      {/* Creative Storytelling Stage */}
      {children}
    </AbsoluteFill>
  );
};
