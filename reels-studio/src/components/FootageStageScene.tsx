import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS, GRID } from '../theme';
import { FootageStageConfig } from '../types';

interface FootageStageSceneProps {
  config: FootageStageConfig;
  theme?: 'kertas' | 'selat' | 'kunyit';
  durationInFrames: number;
}

/**
 * CREATIVE SCENE 7: B-ROLL FOOTAGE & EDITORIAL PHOTO STAGE
 * Seamlessly integrates real B-roll video (.mp4/.webm) or editorial photography (.jpg/.png)
 * into digimong.id's visual identity without looking like raw unbranded stock clips.
 *
 * Supports 3 layouts:
 * - 'editorial-frame'    : Framed inside Focal Stage (y:556..1360) with subtle Ken Burns,
 *                          branded Selat tint, and kinetic callout chip synced to VO.
 * - 'split-broll'        : Top half moving B-roll / photo + bottom crisp Selat/Kunyit insight panel.
 * - 'cinematic-fullbleed': Full-canvas B-roll / photo with editorial Selat scrim so Masthead
 *                          and Headline remain 100% legible and punchy.
 */
export const FootageStageScene: React.FC<FootageStageSceneProps> = ({
  config,
  theme = 'selat',
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 170, mass: 0.9 },
  });

  const calloutPop = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 16, stiffness: 220, mass: 0.75 },
  });

  // Gentle editorial Ken Burns zoom for photos (and subtle depth zoom for video)
  const kenBurnsScale = interpolate(
    frame,
    [0, Math.max(30, durationInFrames)],
    config.mediaType === 'video' ? [1.02, 1.08] : [1.04, 1.15],
    { extrapolateRight: 'clamp' }
  );

  const src = config.mediaSrc.startsWith('http://') || config.mediaSrc.startsWith('https://')
    ? config.mediaSrc
    : staticFile(config.mediaSrc);

  const renderMedia = (extraStyle?: React.CSSProperties) => {
    const baseStyle: React.CSSProperties = {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      transform: `scale(${kenBurnsScale.toFixed(4)})`,
      ...extraStyle,
    };

    if (config.mediaType === 'video') {
      return (
        <OffthreadVideo
          src={src}
          muted
          startFrom={config.startFromFrame || 0}
          playbackRate={config.playbackRate || 1}
          style={baseStyle}
        />
      );
    }
    return <Img src={src} style={baseStyle} />;
  };

  const layout = config.layout || 'editorial-frame';

  // MODE 1: CINEMATIC FULL-BLEED (Background layer behind Masthead & Headline)
  if (layout === 'cinematic-fullbleed') {
    return (
      <>
        <AbsoluteFill style={{ zIndex: 1, overflow: 'hidden' }}>
          {renderMedia({ filter: 'contrast(1.06) saturate(0.92)' })}
          {/* Editorial Selat gradient scrim ensuring 100% Masthead & Headline legibility */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(13,43,48,0.88) 0%, rgba(13,43,48,0.72) 34%, rgba(13,43,48,0.38) 62%, rgba(13,43,48,0.90) 100%)',
            }}
          />
        </AbsoluteFill>

        {config.calloutTitle ? (
          <div
            style={{
              position: 'absolute',
              top: 1090,
              left: GRID.marginX,
              right: GRID.marginX,
              zIndex: 15,
              backgroundColor: 'rgba(13,43,48,0.86)',
              border: `2px solid ${COLORS.kunyit}`,
              borderRadius: 24,
              padding: '28px 32px',
              boxShadow: '0 24px 54px rgba(0,0,0,0.38)',
              opacity: calloutPop,
              transform: `translateY(${((1 - calloutPop) * 34).toFixed(1)}px)`,
            }}
          >
            {config.badge ? (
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
                {config.badge}
              </div>
            ) : null}
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 800,
                fontSize: 38,
                lineHeight: 1.15,
                color: COLORS.foam,
              }}
            >
              {config.calloutTitle}
            </div>
            {config.calloutSub ? (
              <div
                style={{
                  marginTop: 8,
                  fontFamily: FONTS.body,
                  fontSize: 24,
                  lineHeight: 1.38,
                  color: COLORS.foam2,
                }}
              >
                {config.calloutSub}
              </div>
            ) : null}
          </div>
        ) : null}
      </>
    );
  }

  // MODE 2: SPLIT B-ROLL (Top live footage/photo + bottom crisp editorial insight panel)
  if (layout === 'split-broll') {
    const isDark = theme === 'selat';
    return (
      <div
        style={{
          position: 'absolute',
          top: 556,
          left: GRID.marginX,
          right: GRID.marginX,
          height: 780,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          opacity: enter,
          transform: `translateY(${((1 - enter) * 44).toFixed(1)}px)`,
        }}
      >
        <Sequence from={24} durationInFrames={14}>
          <Audio src={staticFile('sfx/pop.wav')} volume={0.22} />
        </Sequence>

        {/* Top Footage Window */}
        <div
          style={{
            position: 'relative',
            flex: 1.3,
            borderRadius: 28,
            overflow: 'hidden',
            border: `2px solid ${isDark ? 'rgba(234,243,241,0.18)' : COLORS.border}`,
            boxShadow: '0 22px 48px rgba(16,25,27,0.16)',
          }}
        >
          {renderMedia()}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(13,43,48,0.06) 0%, rgba(13,43,48,0.34) 100%)',
            }}
          />
          {config.badge ? (
            <div
              style={{
                position: 'absolute',
                top: 22,
                left: 24,
                backgroundColor: COLORS.selat,
                color: COLORS.kunyit,
                fontFamily: FONTS.body,
                fontWeight: 800,
                fontSize: 16,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                padding: '9px 18px',
                borderRadius: 999,
              }}
            >
              {config.badge}
            </div>
          ) : null}
        </div>

        {/* Bottom Insight Panel */}
        <div
          style={{
            flex: 0.72,
            backgroundColor: isDark ? COLORS.selat2 : COLORS.selat,
            color: COLORS.foam,
            borderRadius: 26,
            padding: '28px 34px',
            borderLeft: `8px solid ${COLORS.kunyit}`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            opacity: calloutPop,
            transform: `translateY(${((1 - calloutPop) * 24).toFixed(1)}px)`,
          }}
        >
          {config.calloutTitle ? (
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 800,
                fontSize: 38,
                lineHeight: 1.15,
                marginBottom: 8,
              }}
            >
              {config.calloutTitle}
            </div>
          ) : null}
          {config.calloutSub ? (
            <div
              style={{
                fontFamily: FONTS.body,
                fontSize: 24,
                lineHeight: 1.4,
                color: COLORS.foam2,
              }}
            >
              {config.calloutSub}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  // MODE 3 (DEFAULT): EDITORIAL FRAME (Crisp rounded focal stage + floating VO callout overlay)
  const isDark = theme === 'selat';
  return (
    <div
      style={{
        position: 'absolute',
        top: 556,
        left: GRID.marginX,
        right: GRID.marginX,
        height: 780,
        opacity: enter,
        transform: `translateY(${((1 - enter) * 48).toFixed(1)}px) scale(${(0.95 + enter * 0.05).toFixed(3)})`,
      }}
    >
      <Sequence from={24} durationInFrames={14}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.22} />
      </Sequence>

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: 30,
          overflow: 'hidden',
          border: `2px solid ${isDark ? 'rgba(234,243,241,0.18)' : COLORS.border}`,
          boxShadow: isDark
            ? '0 28px 70px rgba(0,0,0,0.42)'
            : '0 22px 54px rgba(16,25,27,0.12)',
        }}
      >
        {renderMedia()}

        {/* Subtle editorial bottom vignette so overlay stays legible */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(13,43,48,0.08) 0%, rgba(13,43,48,0.10) 48%, rgba(13,43,48,0.82) 100%)',
          }}
        />

        {config.badge ? (
          <div
            style={{
              position: 'absolute',
              top: 26,
              left: 26,
              backgroundColor: COLORS.kunyit,
              color: COLORS.kunyitInk,
              fontFamily: FONTS.display,
              fontWeight: 800,
              fontSize: 18,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              padding: '10px 20px',
              borderRadius: 12,
              boxShadow: '0 10px 24px rgba(0,0,0,0.24)',
            }}
          >
            {config.badge}
          </div>
        ) : null}

        {config.calloutTitle ? (
          <div
            style={{
              position: 'absolute',
              left: 28,
              right: 28,
              bottom: 28,
              backgroundColor: 'rgba(13,43,48,0.88)',
              border: '1.5px solid rgba(234,243,241,0.18)',
              borderLeft: `7px solid ${COLORS.kunyit}`,
              borderRadius: 20,
              padding: '22px 26px',
              opacity: calloutPop,
              transform: `translateY(${((1 - calloutPop) * 28).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 800,
                fontSize: 34,
                lineHeight: 1.16,
                color: COLORS.foam,
              }}
            >
              {config.calloutTitle}
            </div>
            {config.calloutSub ? (
              <div
                style={{
                  marginTop: 6,
                  fontFamily: FONTS.body,
                  fontSize: 22,
                  lineHeight: 1.38,
                  color: COLORS.foam2,
                }}
              >
                {config.calloutSub}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
};
