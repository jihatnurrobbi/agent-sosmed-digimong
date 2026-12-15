import React from 'react';
import { Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ArrowDown, Check } from 'lucide-react';
import { COLORS, FONTS, GRID } from '../theme';
import { CameraJourneyConfig } from '../types';

interface CameraJourneySceneProps {
  config: CameraJourneyConfig;
  durationInFrames: number;
}

/**
 * CREATIVE SCENE 4: DYNAMIC CAMERA PAN & FOLLOW JOURNEY
 * Instead of static cards, a continuous curved SVG road draws downward while the virtual camera
 * dynamically shifts focus & zoom from Station 01 -> Station 02 -> Station 03, highlighting each beat
 * right as the voiceover mentions it!
 */
export const CameraJourneyScene: React.FC<CameraJourneySceneProps> = ({
  config,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const steps = config.steps.slice(0, 3);
  const segLen = Math.max(24, Math.floor((durationInFrames - 18) / Math.max(1, steps.length)));

  // Active step index tracks time smoothly
  const activeIdx = Math.min(steps.length - 1, Math.floor(Math.max(0, frame - 6) / segLen));

  // Road line draws progressively from 0 -> 100%
  const roadProgress = interpolate(frame, [6, durationInFrames - 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.33, 1, 0.68, 1),
  });

  // Virtual camera gently tracks downward toward the active station with subtle scale zoom!
  const camY = interpolate(
    frame,
    [0, segLen, segLen * 2, durationInFrames],
    [28, 0, -34, -46],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    }
  );
  const camScale = interpolate(
    frame,
    [0, 18, durationInFrames - 18, durationInFrames],
    [0.95, 1.0, 1.03, 1.06],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Traveling glowing Kunyit orb along the curved S-path (x oscillates left-right-left)
  const orbY = interpolate(roadProgress, [0, 1], [68, 675]);
  const orbX = 88 + Math.sin(roadProgress * Math.PI * 2) * 28;

  return (
    <div
      style={{
        position: 'absolute',
        top: 548,
        left: GRID.marginX,
        right: GRID.marginX,
        height: 810,
        overflow: 'visible',
      }}
    >
      {/* Micro-SFX pops as each journey station lights up */}
      {steps.map((_, idx) => (
        <Sequence key={`step-sfx-${idx}`} from={8 + idx * segLen} durationInFrames={14}>
          <Audio src={staticFile(idx === steps.length - 1 ? 'sfx/chime.wav' : 'sfx/pop.wav')} volume={0.25} />
        </Sequence>
      ))}

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transform: `translateY(${camY.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
          transformOrigin: '50% 45%',
        }}
      >
        {/* Curved SVG Journey Track on the left spine */}
        <svg
          width="170"
          height="760"
          viewBox="0 0 170 760"
          style={{ position: 'absolute', top: 0, left: 0, overflow: 'visible' }}
        >
          {/* Base muted dashed rail */}
          <path
            d="M 88 68 C 135 190, 40 310, 88 370 C 135 430, 40 560, 88 675"
            fill="none"
            stroke="#d4d8d2"
            strokeWidth="6"
            strokeDasharray="10 10"
            strokeLinecap="round"
          />
          {/* Active animated Selat + Kunyit ink path */}
          <path
            d="M 88 68 C 135 190, 40 310, 88 370 C 135 430, 40 560, 88 675"
            fill="none"
            stroke={COLORS.selat}
            strokeWidth="7"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={100 * (1 - roadProgress)}
          />
          {/* Traveling Kunyit bead */}
          <circle cx={orbX} cy={orbY} r="15" fill={COLORS.kunyit} stroke={COLORS.selat} strokeWidth="4" />
        </svg>

        {/* Three Station Cards along the track */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 162,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 36,
          }}
        >
          {steps.map((step, idx) => {
            const enterFrame = 4 + idx * segLen;
            const pop = spring({
              frame: Math.max(0, frame - enterFrame),
              fps,
              config: { damping: 18, stiffness: 200, mass: 0.8 },
            });
            const isCurrent = idx === activeIdx;
            const isDone = idx < activeIdx;
            const isHighlight = Boolean(step.highlight);

            const cardBg = isCurrent
              ? isHighlight
                ? COLORS.selat
                : COLORS.surface
              : 'rgba(255,255,255,0.68)';

            const borderCol = isCurrent
              ? isHighlight
                ? COLORS.kunyit
                : COLORS.selat
              : COLORS.border;

            const titleCol = isCurrent && isHighlight ? COLORS.foam : COLORS.ink;
            const descCol = isCurrent && isHighlight ? COLORS.foam2 : COLORS.ink2;

            return (
              <div
                key={idx}
                style={{
                  position: 'relative',
                  backgroundColor: cardBg,
                  border: `2.5px solid ${borderCol}`,
                  borderRadius: 26,
                  padding: '30px 34px',
                  opacity: interpolate(pop, [0, 0.25], [0.22, isCurrent ? 1 : 0.78], {
                    extrapolateRight: 'clamp',
                  }),
                  transform: `translateX(${((1 - pop) * 65).toFixed(1)}px) scale(${isCurrent ? (0.98 + pop * 0.04).toFixed(3) : '0.96'})`,
                  boxShadow: isCurrent
                    ? '0 22px 46px rgba(13,43,48,0.14)'
                    : '0 8px 20px rgba(16,25,27,0.04)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 10,
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      fontFamily: FONTS.display,
                      fontWeight: 800,
                      fontSize: 20,
                      letterSpacing: '0.08em',
                      color: isCurrent && isHighlight ? COLORS.kunyit : COLORS.kunyitDeep,
                    }}
                  >
                    LANGKAH {step.num}
                  </span>

                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      backgroundColor: isDone
                        ? COLORS.ok
                        : isCurrent
                          ? COLORS.kunyit
                          : COLORS.sunk,
                      color: isDone ? '#ffffff' : COLORS.selat,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isDone ? (
                      <Check size={18} strokeWidth={3} />
                    ) : (
                      <ArrowDown size={18} strokeWidth={2.8} />
                    )}
                  </div>
                </div>

                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontWeight: 800,
                    fontSize: 38,
                    lineHeight: 1.12,
                    color: titleCol,
                    letterSpacing: '-0.025em',
                    marginBottom: 8,
                  }}
                >
                  {step.title}
                </div>
                <div
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: 24,
                    lineHeight: 1.38,
                    color: descCol,
                  }}
                >
                  {step.desc}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
