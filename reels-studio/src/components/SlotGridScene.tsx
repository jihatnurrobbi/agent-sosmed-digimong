import React from 'react';
import { Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Globe, Zap, Building2, ShoppingBag, Cpu, ShieldCheck, MessageSquare, FileSpreadsheet } from 'lucide-react';
import { COLORS, FONTS, GRID, SPRINGS } from '../theme';
import { SlotItem } from '../types';

interface SlotGridSceneProps {
  headerLeft: string;
  headerRight?: string;
  items: SlotItem[];
}

const ICONS = {
  globe: Globe,
  zap: Zap,
  building: Building2,
  shopping: ShoppingBag,
  cpu: Cpu,
  shield: ShieldCheck,
  message: MessageSquare,
  sheet: FileSpreadsheet,
};

export const SlotGridScene: React.FC<SlotGridSceneProps> = ({
  headerLeft,
  headerRight,
  items,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({ frame, fps, config: SPRINGS.editorial });

  return (
    <div
      style={{
        position: 'absolute',
        top: GRID.stageTop + 26,
        left: GRID.marginX,
        right: GRID.marginX,
        transform: `translateY(${((1 - cardEnter) * 18).toFixed(1)}px)`,
        opacity: cardEnter,
      }}
    >
      <div
        style={{
          backgroundColor: COLORS.surface,
          borderRadius: 26,
          padding: '32px 32px 34px',
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: '0 12px 34px rgba(16,25,27,0.05)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 24,
            paddingBottom: 16,
            borderBottom: `1px solid ${COLORS.border}`,
          }}
        >
          <span
            style={{
              fontSize: 17,
              fontWeight: 700,
              letterSpacing: '0.11em',
              textTransform: 'uppercase',
              color: COLORS.muted,
            }}
          >
            {headerLeft}
          </span>
          {headerRight ? (
            <span style={{ fontSize: 17, fontWeight: 600, color: COLORS.ink2 }}>
              {headerRight}
            </span>
          ) : null}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 18,
          }}
        >
          {items.slice(0, 6).map((item, idx) => {
            const popStart = 8 + idx * 7;
            const pop = spring({
              frame: Math.max(0, frame - popStart),
              fps,
              config: SPRINGS.editorial,
            });
            const IconComp = ICONS[item.icon || 'globe'] || Globe;
            const revealed = frame >= popStart;

            return (
              <React.Fragment key={idx}>
                <Sequence from={popStart} durationInFrames={10}>
                  <Audio src={staticFile('sfx/pop.wav')} volume={0.16} />
                </Sequence>
                <div
                  style={{
                    height: 158,
                    borderRadius: 18,
                    border: revealed ? `1.5px solid ${COLORS.border}` : '1.5px dashed #cfd5d1',
                    backgroundColor: revealed ? COLORS.kertas : '#fafbf9',
                    padding: '20px 22px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                  }}
                >
                  <div
                    style={{
                      opacity: revealed ? pop : 0,
                      transform: `translateY(${((1 - pop) * 10).toFixed(1)}px)`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 18,
                      width: '100%',
                    }}
                  >
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 14,
                        flexShrink: 0,
                        backgroundColor: COLORS.selat,
                        color: item.accent === COLORS.kunyit ? COLORS.kunyit : COLORS.foam,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <IconComp size={26} strokeWidth={2.1} />
                    </div>
                    <div>
                      <div
                        style={{
                          fontFamily: FONTS.display,
                          fontSize: 24,
                          fontWeight: 700,
                          lineHeight: 1.18,
                          letterSpacing: '-0.02em',
                          color: COLORS.ink,
                        }}
                      >
                        {item.label}
                      </div>
                      {item.sub ? (
                        <div style={{ fontSize: 18, fontWeight: 600, color: COLORS.muted, marginTop: 4 }}>
                          {item.sub}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
