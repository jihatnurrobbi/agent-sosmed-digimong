import React from 'react';
import { Audio, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Globe, Zap, ShoppingBag, Layers, Wrench, MessageCircle, BarChart3 } from 'lucide-react';
import { COLORS, FONTS, SPRINGS } from '../theme';
import { RadialNode } from '../types';

interface RadialHubSceneProps {
  centerLabel: string;
  subtitle?: string;
  nodes: RadialNode[];
}

const ICONS = {
  globe: Globe,
  zap: Zap,
  shopping: ShoppingBag,
  layers: Layers,
  wrench: Wrench,
  message: MessageCircle,
  chart: BarChart3,
};

export const RadialHubScene: React.FC<RadialHubSceneProps> = ({
  centerLabel,
  subtitle,
  nodes,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cx = 540;
  const cy = 960;
  const radiusX = 325;
  const radiusY = 258;

  const hubPop = spring({ frame, fps, config: SPRINGS.editorial });

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Sequence from={2} durationInFrames={18}>
        <Audio src={staticFile('sfx/chime.wav')} volume={0.22} />
      </Sequence>

      {/* Clean architectural SVG radial connectors (NO noisy polka dots) */}
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <circle
          cx={cx}
          cy={cy}
          r={126}
          fill="none"
          stroke={COLORS.selat}
          strokeOpacity={0.09}
          strokeWidth={1.5}
          strokeDasharray="5 7"
        />

        {nodes.map((_, i) => {
          const angle = -Math.PI / 2 - 0.35 + (i / nodes.length) * Math.PI * 2;
          const nx = cx + Math.cos(angle) * radiusX;
          const ny = cy + Math.sin(angle) * radiusY;
          const mx = (cx + nx) / 2 + (ny - cy) * 0.08;
          const my = (cy + ny) / 2 - (nx - cx) * 0.08;

          const startF = 8 + i * 6;
          const drawP = spring({ frame: Math.max(0, frame - startF), fps, config: SPRINGS.smooth });
          const pathLen = 400;
          const dashOff = pathLen * (1 - drawP);

          return (
            <path
              key={i}
              d={`M ${cx} ${cy} Q ${mx} ${my} ${nx} ${ny}`}
              fill="none"
              stroke={COLORS.selat3}
              strokeOpacity={0.28}
              strokeWidth={2}
              strokeDasharray={pathLen}
              strokeDashoffset={dashOff}
            />
          );
        })}
      </svg>

      {/* Clean Hairline Node Cards */}
      {nodes.map((node, i) => {
        const angle = -Math.PI / 2 - 0.35 + (i / nodes.length) * Math.PI * 2;
        const nx = cx + Math.cos(angle) * radiusX;
        const ny = cy + Math.sin(angle) * radiusY;
        const startF = 10 + i * 6;
        const pop = spring({ frame: Math.max(0, frame - startF), fps, config: SPRINGS.editorial });
        const IconComp = ICONS[node.icon || 'globe'] || Globe;

        return (
          <React.Fragment key={i}>
            <Sequence from={startF} durationInFrames={10}>
              <Audio src={staticFile('sfx/pop.wav')} volume={0.16} />
            </Sequence>
            <div
              style={{
                position: 'absolute',
                left: nx,
                top: ny,
                transform: `translate(-50%, -50%) scale(${(0.9 + pop * 0.1).toFixed(3)})`,
                opacity: pop,
                display: 'flex',
                alignItems: 'center',
                gap: 13,
                backgroundColor: COLORS.surface,
                border: `1.5px solid ${COLORS.border}`,
                padding: '13px 22px 13px 15px',
                borderRadius: 16,
                boxShadow: '0 8px 24px rgba(16,25,27,0.05)',
                whiteSpace: 'nowrap',
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: COLORS.kertas,
                  border: `1px solid ${COLORS.border}`,
                  color: COLORS.selat,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IconComp size={19} strokeWidth={2.2} />
              </div>
              <span
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 23,
                  fontWeight: 700,
                  color: COLORS.ink,
                  letterSpacing: '-0.02em',
                }}
              >
                {node.label}
              </span>
            </div>
          </React.Fragment>
        );
      })}

      {/* Center Hub with Real Official digimong.id Logo */}
      <div
        style={{
          position: 'absolute',
          left: cx,
          top: cy,
          transform: `translate(-50%, -50%) scale(${(0.9 + hubPop * 0.1).toFixed(3)})`,
          opacity: hubPop,
          width: 176,
          height: 176,
          borderRadius: 999,
          backgroundColor: COLORS.surface,
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: '0 14px 36px rgba(16,25,27,0.08)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
        }}
      >
        <Img
          src={staticFile('brand/logo-icon.svg')}
          style={{ width: 64, height: 64, borderRadius: 14 }}
        />
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 19,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: COLORS.ink,
          }}
        >
          {centerLabel}
        </div>
        {subtitle ? (
          <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.muted, marginTop: -6 }}>
            {subtitle}
          </div>
        ) : null}
      </div>
    </div>
  );
};
