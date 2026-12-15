import React from 'react';
import { Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { MessageCircle } from 'lucide-react';
import { COLORS, FONTS, GRID, SPRINGS } from '../theme';
import { PhoneShowcaseConfig } from '../types';

interface PhoneShowcaseSceneProps {
  config: PhoneShowcaseConfig;
}

export const PhoneShowcaseScene: React.FC<PhoneShowcaseSceneProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phonePop = spring({ frame, fps, config: SPRINGS.editorial });
  const tapFrame = 28;
  const waFrame = 36;
  const btnScale =
    frame >= tapFrame && frame < tapFrame + 8
      ? interpolate(frame, [tapFrame, tapFrame + 3, tapFrame + 8], [1, 0.94, 1])
      : 1;
  const waPop = spring({ frame: Math.max(0, frame - waFrame), fps, config: SPRINGS.editorial });

  return (
    <div
      style={{
        position: 'absolute',
        top: GRID.stageTop + 12,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <Sequence from={tapFrame} durationInFrames={10}>
        <Audio src={staticFile('sfx/click.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={waFrame} durationInFrames={16}>
        <Audio src={staticFile('sfx/chime.wav')} volume={0.25} />
      </Sequence>

      <div
        style={{
          width: 556,
          backgroundColor: COLORS.ink,
          borderRadius: 50,
          padding: 18,
          border: '4px solid #283436',
          boxShadow: '0 26px 64px rgba(16,25,27,0.20)',
          transform: `translateY(${interpolate(phonePop, [0, 1], [36, 0]).toFixed(1)}px)`,
          opacity: phonePop,
        }}
      >
        <div
          style={{
            width: 136,
            height: 20,
            borderRadius: 99,
            backgroundColor: COLORS.ink,
            margin: '0 auto -10px',
            position: 'relative',
            zIndex: 5,
          }}
        />
        <div
          style={{
            backgroundColor: COLORS.kertas,
            borderRadius: 34,
            padding: '30px 24px 24px',
            minHeight: 710,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: 14,
                borderBottom: `1px solid ${COLORS.border}`,
                fontSize: 18,
                fontWeight: 600,
                color: COLORS.muted,
              }}
            >
              <span>{config.url}</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: COLORS.ok }}>
                {config.badge}
              </span>
            </div>

            <div
              style={{
                backgroundColor: COLORS.selat,
                color: COLORS.foam,
                borderRadius: 22,
                padding: '28px 24px',
                marginTop: 20,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 34,
                  fontWeight: 800,
                  lineHeight: 1.14,
                  letterSpacing: '-0.025em',
                  marginBottom: 12,
                }}
              >
                {config.heroTitle}
              </div>
              <div style={{ fontSize: 20, lineHeight: 1.44, color: COLORS.foam2, marginBottom: 22 }}>
                {config.heroSub}
              </div>
              <div
                style={{
                  backgroundColor: COLORS.kunyit,
                  color: COLORS.kunyitInk,
                  fontFamily: FONTS.display,
                  fontSize: 21,
                  fontWeight: 800,
                  textAlign: 'center',
                  padding: '15px 18px',
                  borderRadius: 14,
                  transform: `scale(${btnScale.toFixed(3)})`,
                }}
              >
                {config.ctaLabel}
              </div>
            </div>
          </div>

          <div
            style={{
              opacity: frame >= waFrame ? waPop : 0,
              transform: `translateY(${interpolate(waPop, [0, 1], [20, 0]).toFixed(1)}px)`,
              backgroundColor: '#ffffff',
              border: `1px solid ${COLORS.border}`,
              borderLeft: `5px solid ${COLORS.whatsapp}`,
              borderRadius: 16,
              padding: '18px 20px',
              boxShadow: '0 8px 24px rgba(16,25,27,0.08)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <MessageCircle size={18} color={COLORS.ok} />
              <span style={{ fontSize: 16, fontWeight: 700, color: COLORS.ok }}>{config.waHeader}</span>
            </div>
            <div style={{ fontSize: 19, lineHeight: 1.4, color: COLORS.ink, fontWeight: 500 }}>
              {config.waMessage}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
