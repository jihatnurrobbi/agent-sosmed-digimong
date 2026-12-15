import React from 'react';
import { Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { COLORS, FONTS, GRID } from '../theme';
import { SplitWipeConfig } from '../types';

interface SplitWipeSceneProps {
  config: SplitWipeConfig;
  durationInFrames: number;
}

/**
 * CREATIVE SCENE 3: INTERACTIVE CURTAIN WIPE CONTRAST
 * Stage literally splits into two living worlds (Confusion/Leaking vs Clear Flow).
 * Halfway through the VO, a bold Kunyit divider handle sweeps UPWARD, pushing out the leaking world
 * so the clear conversion world takes over the stage!
 */
export const SplitWipeScene: React.FC<SplitWipeSceneProps> = ({ config, durationInFrames }) => {
  const frame = useCurrentFrame();

  // Divider stays at 74% (showing top problem world + leaking funnel) until midpoint, then wipes up to 22%!
  const wipeStart = Math.round(durationInFrames * 0.44);
  const wipeEnd = Math.round(durationInFrames * 0.72);
  const wipeT = interpolate(frame, [wipeStart, wipeEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const dividerY = interpolate(wipeT, [0, 1], [540, 130]); // inside the 760px tall stage
  const funnelShake = Math.sin(frame / 5) * 4 * (1 - wipeT);

  return (
    <div
      style={{
        position: 'absolute',
        top: 560,
        left: GRID.marginX,
        right: GRID.marginX,
        height: 760,
        borderRadius: 30,
        overflow: 'hidden',
        border: `2px solid ${COLORS.border}`,
        boxShadow: '0 24px 60px rgba(16,25,27,0.10)',
        backgroundColor: COLORS.selat,
      }}
    >
      {/* Wipe whoosh SFX right when the curtain sweeps up */}
      <Sequence from={wipeStart} durationInFrames={16}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.28} />
      </Sequence>
      <Sequence from={wipeEnd - 4} durationInFrames={16}>
        <Audio src={staticFile('sfx/chime.wav')} volume={0.24} />
      </Sequence>

      {/* BOTTOM WORLD (Clear Conversion World — Selat Dark, revealed as curtain sweeps up!) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: COLORS.selat,
          padding: '175px 46px 46px 46px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            alignSelf: 'flex-start',
            backgroundColor: 'rgba(244,180,0,0.16)',
            color: COLORS.kunyit,
            padding: '10px 18px',
            borderRadius: 999,
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            marginBottom: 20,
          }}
        >
          <CheckCircle2 size={20} strokeWidth={2.5} />
          {config.bottomLabel}
        </div>

        <div
          style={{
            fontFamily: FONTS.display,
            fontWeight: 800,
            fontSize: 48,
            lineHeight: 1.12,
            color: COLORS.foam,
            letterSpacing: '-0.03em',
            marginBottom: 28,
          }}
        >
          {config.bottomTitle}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {config.bottomPoints.map((pt, idx) => {
            const pOp = interpolate(wipeT, [0.25 + idx * 0.16, 0.55 + idx * 0.16], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  backgroundColor: 'rgba(234,243,241,0.08)',
                  border: '1px solid rgba(234,243,241,0.14)',
                  borderRadius: 18,
                  padding: '20px 24px',
                  opacity: pOp,
                  transform: `translateY(${((1 - pOp) * 26).toFixed(1)}px)`,
                }}
              >
                <div
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    backgroundColor: COLORS.kunyit,
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: 27,
                    fontWeight: 600,
                    color: COLORS.foam,
                  }}
                >
                  {pt}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* TOP WORLD (Problem World — Soft Blush/Paper with Leaking Funnel Cutout, clipped dynamically!) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: dividerY,
          overflow: 'hidden',
          backgroundColor: '#fcf5f3',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 540,
            padding: '40px 44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          <div style={{ flex: 1.15 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                backgroundColor: COLORS.badSoft,
                color: COLORS.bad,
                padding: '9px 16px',
                borderRadius: 999,
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                marginBottom: 18,
              }}
            >
              <AlertTriangle size={18} strokeWidth={2.5} />
              {config.topLabel}
            </div>
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 800,
                fontSize: 44,
                lineHeight: 1.12,
                color: COLORS.ink,
                letterSpacing: '-0.03em',
                marginBottom: 16,
              }}
            >
              {config.topTitle}
            </div>
            <div
              style={{
                fontFamily: FONTS.body,
                fontSize: 25,
                lineHeight: 1.4,
                color: COLORS.ink2,
              }}
            >
              {config.topSub}
            </div>
          </div>

          {config.topAssetSrc ? (
            <div
              style={{
                flex: 0.9,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                transform: `translateY(${funnelShake.toFixed(1)}px) rotate(${(funnelShake * 0.6).toFixed(1)}deg)`,
                filter: 'drop-shadow(0 18px 24px rgba(179,58,39,0.22))',
              }}
            >
              <Img
                src={staticFile(config.topAssetSrc)}
                style={{ width: 320, height: 320, objectFit: 'contain' }}
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* BOLD KUNYIT WIPER HANDLE LINE */}
      <div
        style={{
          position: 'absolute',
          top: dividerY - 4,
          left: 0,
          right: 0,
          height: 8,
          backgroundColor: COLORS.kunyit,
          zIndex: 20,
          boxShadow: '0 4px 20px rgba(244,180,0,0.45)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            backgroundColor: COLORS.kunyit,
            color: COLORS.kunyitInk,
            fontFamily: FONTS.display,
            fontWeight: 800,
            fontSize: 18,
            padding: '8px 22px',
            borderRadius: 999,
            letterSpacing: '0.08em',
            boxShadow: '0 8px 22px rgba(0,0,0,0.22)',
          }}
        >
          ▲ ALUR BARU
        </div>
      </div>
    </div>
  );
};
