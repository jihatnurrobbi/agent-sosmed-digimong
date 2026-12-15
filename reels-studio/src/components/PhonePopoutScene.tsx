import React from 'react';
import { Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { MessageCircle } from 'lucide-react';
import { COLORS, FONTS, GRID } from '../theme';
import { PhonePopoutConfig } from '../types';

interface PhonePopoutSceneProps {
  config: PhonePopoutConfig;
}

/**
 * CREATIVE SCENE 5: 3D PERSPECTIVE PHONE + POP-OUT WHATSAPP BURST + HAPPY CHARACTER
 * Phone enters rotating in 3D space (perspective), button pulses & gets tapped,
 * then real WhatsApp inquiry cards physically POP OUT beyond the phone bezel in 3D depth
 * while our cheerful 3D character pops in on the side celebrating!
 */
export const PhonePopoutScene: React.FC<PhonePopoutSceneProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150, mass: 0.9 },
  });

  // Tap pulse on CTA button at frame 24
  const tapFrame = 24;
  const tapPulse = spring({
    frame: Math.max(0, frame - tapFrame),
    fps,
    config: { damping: 14, stiffness: 280 },
  });
  const btnScale = frame >= tapFrame && frame < tapFrame + 8 ? 0.92 : 1;

  // 2 WA bubbles pop out past the phone bezel at frame 32 & 48
  const b1 = spring({
    frame: Math.max(0, frame - 32),
    fps,
    config: { damping: 15, stiffness: 230, mass: 0.75 },
  });
  const b2 = spring({
    frame: Math.max(0, frame - 48),
    fps,
    config: { damping: 15, stiffness: 230, mass: 0.75 },
  });

  // Cheerful character pops up from lower-right beside the phone!
  const charPop = spring({
    frame: Math.max(0, frame - 38),
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.8 },
  });
  const charFloat = Math.sin(frame / 14) * 7;

  // 3D angle settles smoothly from tilted to subtle editorial angle
  const rotY = interpolate(phoneEnter, [0, 1], [-28, -6]);
  const rotX = interpolate(phoneEnter, [0, 1], [14, 2]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 550,
        left: GRID.marginX,
        right: GRID.marginX,
        height: 810,
        perspective: 1400,
      }}
    >
      <Sequence from={tapFrame} durationInFrames={12}>
        <Audio src={staticFile('sfx/click.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={32} durationInFrames={14}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.28} />
      </Sequence>
      <Sequence from={48} durationInFrames={16}>
        <Audio src={staticFile('sfx/chime.wav')} volume={0.30} />
      </Sequence>

      {/* 3D Tilted Smartphone anchored slightly left to create room for pop-out bubbles + character */}
      <div
        style={{
          position: 'absolute',
          top: 24,
          left: 14,
          width: 470,
          backgroundColor: '#091a1d',
          borderRadius: 50,
          padding: 16,
          border: '3px solid rgba(234,243,241,0.18)',
          boxShadow: '0 40px 90px rgba(0,0,0,0.48)',
          opacity: phoneEnter,
          transform: `translateY(${((1 - phoneEnter) * 110).toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg)`,
        }}
      >
        <div
          style={{
            backgroundColor: COLORS.kertas,
            borderRadius: 36,
            padding: '22px 22px 28px 22px',
            minHeight: 620,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          {/* Phone notch */}
          <div
            style={{
              width: 112,
              height: 22,
              borderRadius: 999,
              backgroundColor: COLORS.ink,
              alignSelf: 'center',
            }}
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 16,
              fontWeight: 700,
              color: COLORS.muted,
              paddingBottom: 10,
              borderBottom: `1px solid ${COLORS.border}`,
            }}
          >
            <span>{config.url}</span>
            <span style={{ color: COLORS.ok }}>● Online</span>
          </div>

          {/* Mini site hero */}
          <div
            style={{
              backgroundColor: COLORS.selat,
              color: COLORS.foam,
              borderRadius: 22,
              padding: '26px 22px',
            }}
          >
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 800,
                fontSize: 30,
                lineHeight: 1.15,
                marginBottom: 18,
              }}
            >
              {config.heroTitle}
            </div>

            <div
              style={{
                position: 'relative',
                backgroundColor: COLORS.kunyit,
                color: COLORS.kunyitInk,
                borderRadius: 14,
                padding: '16px 18px',
                fontFamily: FONTS.display,
                fontWeight: 800,
                fontSize: 20,
                textAlign: 'center',
                transform: `scale(${btnScale})`,
                boxShadow:
                  tapPulse > 0.1
                    ? '0 0 0 8px rgba(244,180,0,0.28)'
                    : '0 8px 18px rgba(0,0,0,0.18)',
              }}
            >
              {config.ctaLabel}
            </div>
          </div>

          <div
            style={{
              marginTop: 'auto',
              backgroundColor: '#e9f7ee',
              borderRadius: 16,
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              color: COLORS.ok,
              fontWeight: 700,
              fontSize: 18,
            }}
          >
            <MessageCircle size={22} strokeWidth={2.5} />
            <span>Tersambung langsung ke WhatsApp</span>
          </div>
        </div>
      </div>

      {/* POP-OUT WHATSAPP BUBBLE #1 (breaks outside phone frame!) */}
      {config.bubbles[0] ? (
        <div
          style={{
            position: 'absolute',
            top: 90,
            right: -6,
            width: 520,
            backgroundColor: '#ffffff',
            borderRadius: 24,
            borderLeft: `8px solid ${COLORS.whatsapp}`,
            padding: '22px 26px',
            boxShadow: '0 28px 60px rgba(0,0,0,0.38)',
            opacity: interpolate(b1, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateX(${((1 - b1) * 140).toFixed(1)}px) scale(${(0.84 + b1 * 0.16).toFixed(3)}) rotate(1.5deg)`,
            zIndex: 15,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 16,
              fontWeight: 800,
              color: COLORS.ok,
              marginBottom: 8,
            }}
          >
            <span>WhatsApp · {config.bubbles[0].sender}</span>
            <span style={{ color: COLORS.muted }}>{config.bubbles[0].time}</span>
          </div>
          <div
            style={{
              fontFamily: FONTS.body,
              fontSize: 23,
              fontWeight: 600,
              lineHeight: 1.38,
              color: COLORS.ink,
            }}
          >
            "{config.bubbles[0].text}"
          </div>
        </div>
      ) : null}

      {/* POP-OUT WHATSAPP BUBBLE #2 */}
      {config.bubbles[1] ? (
        <div
          style={{
            position: 'absolute',
            top: 290,
            right: 8,
            width: 495,
            backgroundColor: COLORS.kunyitSoft,
            borderRadius: 24,
            borderLeft: `8px solid ${COLORS.kunyit}`,
            padding: '22px 26px',
            boxShadow: '0 28px 60px rgba(0,0,0,0.34)',
            opacity: interpolate(b2, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateX(${((1 - b2) * 140).toFixed(1)}px) scale(${(0.84 + b2 * 0.16).toFixed(3)}) rotate(-1.5deg)`,
            zIndex: 16,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 16,
              fontWeight: 800,
              color: COLORS.kunyitDeep,
              marginBottom: 8,
            }}
          >
            <span>WhatsApp · {config.bubbles[1].sender}</span>
            <span style={{ color: COLORS.muted }}>{config.bubbles[1].time}</span>
          </div>
          <div
            style={{
              fontFamily: FONTS.body,
              fontSize: 23,
              fontWeight: 700,
              lineHeight: 1.38,
              color: COLORS.ink,
            }}
          >
            "{config.bubbles[1].text}"
          </div>
        </div>
      ) : null}

      {/* CHEERFUL 3D CHARACTER PEEKING UP AT LOWER RIGHT */}
      {config.characterSrc ? (
        <div
          style={{
            position: 'absolute',
            bottom: -10,
            right: -24,
            width: 380,
            height: 380,
            opacity: interpolate(charPop, [0, 0.2], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateY(${((1 - charPop) * 190 + charFloat).toFixed(1)}px) rotate(${((1 - charPop) * 14 - 3).toFixed(1)}deg)`,
            filter: 'drop-shadow(0 24px 32px rgba(0,0,0,0.42))',
            zIndex: 18,
          }}
        >
          <Img
            src={staticFile(config.characterSrc)}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </div>
      ) : null}
    </div>
  );
};
