import React from 'react';
import { Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Check, CheckCircle2, FileText, MousePointer2, Search, ArrowRight } from 'lucide-react';
import { COLORS, FONTS, GRID, SPRINGS } from '../theme';
import { SaaSCardConfig } from '../types';

interface SaaSCardSceneProps {
  config: SaaSCardConfig;
  durationInFrames: number;
}

export const SaaSCardScene: React.FC<SaaSCardSceneProps> = ({ config, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({ frame, fps, config: SPRINGS.editorial });
  const tabs = config.tabs || [];
  const tabTimeline = config.activeTabTimeline || [0];
  const stepDur = Math.max(22, Math.floor(durationInFrames / tabTimeline.length));
  const activeTabIdx = tabTimeline[Math.min(tabTimeline.length - 1, Math.floor(frame / stepDur))];

  return (
    <div
      style={{
        position: 'absolute',
        top: GRID.stageTop + 20,
        left: GRID.marginX,
        right: GRID.marginX,
        transform: `translateY(${interpolate(cardEnter, [0, 1], [20, 0]).toFixed(1)}px)`,
        opacity: cardEnter,
      }}
    >
      <div
        style={{
          backgroundColor: COLORS.surface,
          borderRadius: 26,
          padding: '32px 34px 36px',
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: '0 12px 34px rgba(16,25,27,0.05)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Clean Editorial Card Header (NO fake spinner, NO redundant pill badges) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            paddingBottom: 18,
            marginBottom: tabs.length ? 20 : 26,
            borderBottom: `1px solid ${COLORS.border}`,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.display,
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: '-0.025em',
              color: COLORS.ink,
            }}
          >
            {config.moduleTitle}
          </span>
          {config.moduleMeta ? (
            <span style={{ fontSize: 18, fontWeight: 600, color: COLORS.muted }}>
              {config.moduleMeta}
            </span>
          ) : null}
        </div>

        {/* Minimal Underline Tabs (only when functionally switching steps) */}
        {tabs.length > 0 ? (
          <div style={{ display: 'flex', gap: 28, marginBottom: 28, borderBottom: `1px solid ${COLORS.sunk}` }}>
            {tabs.map((tab, i) => {
              const isActive = i === activeTabIdx;
              return (
                <div
                  key={i}
                  style={{
                    paddingBottom: 12,
                    fontSize: 20,
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? COLORS.selat : COLORS.muted,
                    borderBottom: isActive ? `3px solid ${COLORS.kunyit}` : '3px solid transparent',
                    marginBottom: -1,
                  }}
                >
                  {tab}
                </div>
              );
            })}
          </div>
        ) : null}

        {/* SUB-VARIANT 1: Live Typing Search + Results */}
        {config.variant === 'typing-search' ? (
          <div>
            {(() => {
              const q = config.searchQuery || 'website bisnis siap konversi';
              const chars = Math.min(q.length, Math.max(0, Math.floor((frame - 8) * 0.9)));
              const shown = q.slice(0, chars);
              const blink = Math.floor(frame / 10) % 2 === 0;
              return (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    backgroundColor: COLORS.kertas,
                    border: `1.5px solid ${COLORS.selat}`,
                    borderRadius: 14,
                    padding: '16px 20px',
                    marginBottom: 20,
                    fontSize: 23,
                    fontWeight: 600,
                    color: COLORS.ink,
                  }}
                >
                  <Search size={22} color={COLORS.selat} />
                  <span>
                    {shown}
                    <span style={{ opacity: blink ? 1 : 0, color: COLORS.kunyitDeep }}>|</span>
                  </span>
                </div>
              );
            })()}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(config.searchResults || []).map((row, idx) => {
                const startF = 32 + idx * 9;
                const pop = spring({ frame: Math.max(0, frame - startF), fps, config: SPRINGS.editorial });
                return (
                  <React.Fragment key={idx}>
                    <Sequence from={startF} durationInFrames={10}>
                      <Audio src={staticFile('sfx/pop.wav')} volume={0.16} />
                    </Sequence>
                    <div
                      style={{
                        opacity: frame >= startF ? pop : 0,
                        transform: `translateY(${interpolate(pop, [0, 1], [14, 0]).toFixed(1)}px)`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '16px 20px',
                        borderRadius: 14,
                        backgroundColor: COLORS.kertas,
                        border: `1px solid ${COLORS.border}`,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.ink }}>{row.title}</div>
                        <div style={{ fontSize: 18, color: COLORS.muted, marginTop: 3 }}>{row.meta}</div>
                      </div>
                      <span style={{ fontSize: 17, fontWeight: 700, color: COLORS.ok }}>
                        {row.badge}
                      </span>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* SUB-VARIANT 2: Chat / Follow-Up Timeline */}
        {config.variant === 'chat-followup' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {(config.messages || []).map((m, idx) => {
              const startF = 10 + idx * 18;
              const pop = spring({ frame: Math.max(0, frame - startF), fps, config: SPRINGS.editorial });
              const isReply = Boolean(m.reply);
              return (
                <React.Fragment key={idx}>
                  <Sequence from={startF} durationInFrames={10}>
                    <Audio src={staticFile('sfx/pop.wav')} volume={0.18} />
                  </Sequence>
                  <div
                    style={{
                      opacity: frame >= startF ? pop : 0,
                      transform: `translateY(${interpolate(pop, [0, 1], [14, 0]).toFixed(1)}px)`,
                      alignSelf: isReply ? 'flex-end' : 'flex-start',
                      width: '86%',
                      padding: '18px 22px',
                      borderRadius: 18,
                      backgroundColor: isReply ? COLORS.okSoft : COLORS.selat,
                      color: isReply ? COLORS.ink : COLORS.foam,
                      border: isReply ? `1px solid rgba(31,122,77,0.28)` : 'none',
                    }}
                  >
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        letterSpacing: '0.09em',
                        textTransform: 'uppercase',
                        color: isReply ? COLORS.ok : COLORS.kunyit,
                        marginBottom: 6,
                      }}
                    >
                      {m.tag}
                    </div>
                    <div style={{ fontSize: 22, lineHeight: 1.42, fontWeight: 500 }}>{m.text}</div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        ) : null}

        {/* SUB-VARIANT 3: Invoice / Proposal + Crisp Stamp */}
        {config.variant === 'invoice-stamp' && config.invoice ? (
          <div style={{ position: 'relative' }}>
            <div
              style={{
                backgroundColor: COLORS.kertas,
                border: `1px solid ${COLORS.border}`,
                borderRadius: 18,
                padding: '28px 30px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                <FileText size={24} color={COLORS.selat} />
                <span style={{ fontFamily: FONTS.display, fontSize: 26, fontWeight: 800, color: COLORS.ink }}>
                  {config.invoice.code}
                </span>
              </div>
              <div style={{ fontSize: 21, color: COLORS.muted, marginBottom: 26 }}>{config.invoice.client}</div>
              <div
                style={{
                  borderTop: `1px dashed ${COLORS.border}`,
                  paddingTop: 18,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: '0.08em', color: COLORS.muted }}>
                  HARGA TETAP DISEPAKATI
                </span>
                <span style={{ fontFamily: FONTS.display, fontSize: 36, fontWeight: 800, color: COLORS.selat }}>
                  {config.invoice.amount}
                </span>
              </div>
            </div>

            {(() => {
              const stampStart = 28;
              const stampP = spring({ frame: Math.max(0, frame - stampStart), fps, config: SPRINGS.stamp });
              const scale = interpolate(stampP, [0, 1], [1.9, 1]);
              return (
                <>
                  <Sequence from={stampStart} durationInFrames={14}>
                    <Audio src={staticFile('sfx/stamp.wav')} volume={0.3} />
                  </Sequence>
                  <div
                    style={{
                      position: 'absolute',
                      right: 30,
                      top: 30,
                      opacity: frame >= stampStart ? stampP : 0,
                      transform: `rotate(-6deg) scale(${scale.toFixed(3)})`,
                      border: `3.5px solid ${COLORS.ok}`,
                      color: COLORS.ok,
                      backgroundColor: 'rgba(221,241,229,0.95)',
                      padding: '10px 22px',
                      borderRadius: 12,
                      fontFamily: FONTS.display,
                      fontSize: 26,
                      fontWeight: 800,
                      letterSpacing: '0.09em',
                    }}
                  >
                    {config.invoice.stamp}
                  </div>
                </>
              );
            })()}
          </div>
        ) : null}

        {/* SUB-VARIANT 4: Approval Flow + Animated Mouse Cursor Clicking Button */}
        {config.variant === 'cursor-approve' && config.approval ? (
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 200px', gap: 18, alignItems: 'center', marginBottom: 24 }}>
              <div
                style={{
                  backgroundColor: COLORS.kertas,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 18,
                  padding: '22px 24px',
                }}
              >
                <div style={{ fontFamily: FONTS.display, fontSize: 23, fontWeight: 700, color: COLORS.ink, marginBottom: 8 }}>
                  {config.approval.cardTitle}
                </div>
                <div style={{ fontSize: 20, lineHeight: 1.45, color: COLORS.ink2 }}>
                  {config.approval.cardText}
                </div>
              </div>
              <ArrowRight size={28} color={COLORS.muted} />
              <div
                style={{
                  backgroundColor: COLORS.kertas,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 18,
                  padding: '28px 18px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: '0.1em', color: COLORS.muted, textTransform: 'uppercase', marginBottom: 6 }}>
                  REVIEW
                </div>
                <div style={{ fontFamily: FONTS.display, fontSize: 25, fontWeight: 800, color: COLORS.selat }}>
                  {config.approval.targetLabel}
                </div>
              </div>
            </div>

            {(() => {
              const clickFrame = 44;
              const moveP = spring({ frame: Math.max(0, frame - 16), fps, config: SPRINGS.smooth });
              const clicked = frame >= clickFrame;
              const pressScale =
                frame >= clickFrame && frame < clickFrame + 6
                  ? interpolate(frame, [clickFrame, clickFrame + 3, clickFrame + 6], [1, 0.94, 1])
                  : 1;
              const rippleP = spring({ frame: Math.max(0, frame - clickFrame), fps, config: SPRINGS.crisp });

              const cursorX = interpolate(moveP, [0, 1], [790, 695]);
              const cursorY = interpolate(moveP, [0, 1], [340, 232]);

              return (
                <>
                  <Sequence from={clickFrame} durationInFrames={10}>
                    <Audio src={staticFile('sfx/click.wav')} volume={0.34} />
                  </Sequence>
                  <Sequence from={clickFrame + 4} durationInFrames={16}>
                    <Audio src={staticFile('sfx/chime.wav')} volume={0.22} />
                  </Sequence>

                  <div
                    style={{
                      backgroundColor: COLORS.kertas,
                      border: `1.5px solid ${clicked ? COLORS.ok : COLORS.border}`,
                      borderRadius: 18,
                      padding: '20px 26px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div style={{ fontSize: 21, fontWeight: 600, color: COLORS.ink }}>
                      Pratinjau langsung di HP Anda
                    </div>
                    <div
                      style={{
                        position: 'relative',
                        transform: `scale(${pressScale.toFixed(3)})`,
                        backgroundColor: clicked ? COLORS.ok : COLORS.selat,
                        color: '#ffffff',
                        padding: '14px 28px',
                        borderRadius: 12,
                        fontFamily: FONTS.display,
                        fontSize: 22,
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      {clicked ? <CheckCircle2 size={22} /> : null}
                      <span>{clicked ? config.approval.approvedLabel : config.approval.buttonLabel}</span>
                      {clicked ? (
                        <div
                          style={{
                            position: 'absolute',
                            inset: -6,
                            borderRadius: 16,
                            border: `2.5px solid ${COLORS.ok}`,
                            opacity: 1 - rippleP,
                            transform: `scale(${(1 + rippleP * 0.16).toFixed(3)})`,
                          }}
                        />
                      ) : null}
                    </div>
                  </div>

                  {/* Animated Vector Mouse Cursor */}
                  <div
                    style={{
                      position: 'absolute',
                      left: cursorX,
                      top: cursorY,
                      zIndex: 40,
                      pointerEvents: 'none',
                      filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.22))',
                      transform: `scale(${pressScale.toFixed(3)})`,
                    }}
                  >
                    <MousePointer2 size={42} fill="#10191b" color="#ffffff" strokeWidth={2} />
                  </div>
                </>
              );
            })()}
          </div>
        ) : null}

        {/* SUB-VARIANT 5: Clean Editorial Before / After */}
        {config.variant === 'before-after' && config.beforeAfter ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {(() => {
              const ba = config.beforeAfter;
              const badPop = spring({ frame: Math.max(0, frame - 8), fps, config: SPRINGS.editorial });
              const okPop = spring({ frame: Math.max(0, frame - 26), fps, config: SPRINGS.editorial });
              return (
                <>
                  <Sequence from={8} durationInFrames={10}>
                    <Audio src={staticFile('sfx/pop.wav')} volume={0.16} />
                  </Sequence>
                  <Sequence from={26} durationInFrames={14}>
                    <Audio src={staticFile('sfx/chime.wav')} volume={0.22} />
                  </Sequence>
                  <div
                    style={{
                      opacity: badPop,
                      transform: `translateY(${interpolate(badPop, [0, 1], [16, 0]).toFixed(1)}px)`,
                      backgroundColor: COLORS.kertas,
                      border: `1.5px solid ${COLORS.border}`,
                      borderLeft: `5px solid ${COLORS.bad}`,
                      borderRadius: 16,
                      padding: '24px 26px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 800,
                        letterSpacing: '0.11em',
                        color: COLORS.bad,
                        marginBottom: 8,
                      }}
                    >
                      {ba.beforeTag}
                    </div>
                    <div style={{ fontFamily: FONTS.display, fontSize: 27, fontWeight: 800, marginBottom: 10, color: COLORS.ink }}>
                      {ba.beforeTitle}
                    </div>
                    {ba.beforePoints.map((pt, i) => (
                      <div key={i} style={{ fontSize: 21, color: COLORS.ink2, marginTop: 6, lineHeight: 1.4 }}>
                        × {pt}
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      opacity: okPop,
                      transform: `translateY(${interpolate(okPop, [0, 1], [16, 0]).toFixed(1)}px)`,
                      backgroundColor: COLORS.okSoft,
                      border: '1.5px solid rgba(31,122,77,0.28)',
                      borderLeft: `5px solid ${COLORS.ok}`,
                      borderRadius: 16,
                      padding: '24px 26px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 800,
                        letterSpacing: '0.11em',
                        color: COLORS.ok,
                        marginBottom: 8,
                      }}
                    >
                      {ba.afterTag}
                    </div>
                    <div style={{ fontFamily: FONTS.display, fontSize: 27, fontWeight: 800, marginBottom: 10, color: COLORS.ink }}>
                      {ba.afterTitle}
                    </div>
                    {ba.afterPoints.map((pt, i) => (
                      <div key={i} style={{ fontSize: 21, color: COLORS.ink2, marginTop: 6, display: 'flex', gap: 10, alignItems: 'center', lineHeight: 1.4 }}>
                        <Check size={20} color={COLORS.ok} strokeWidth={3} />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        ) : null}
      </div>
    </div>
  );
};
