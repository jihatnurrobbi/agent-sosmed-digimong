import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, GRID, SPRINGS } from '../theme';
import { WordTiming } from '../types';

interface KineticHeadlineProps {
  kicker?: string;
  text: string;
  theme?: 'kertas' | 'selat';
  words?: WordTiming[];
  durationInFrames: number;
}

interface ParsedToken {
  text: string;
  accent: boolean;
}

function parseHeadlineTokens(raw: string): ParsedToken[] {
  const tokens: ParsedToken[] = [];
  const regex = /\*\*(.+?)\*\*([.,!?:;]*)|(\S+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(raw)) !== null) {
    if (match[1]) {
      const innerWords = match[1].split(/\s+/).filter(Boolean);
      const trailingPunct = match[2] || '';
      innerWords.forEach((w, idx) => {
        const suffix = idx === innerWords.length - 1 ? trailingPunct : '';
        tokens.push({ text: w + suffix, accent: true });
      });
    } else if (match[3]) {
      if (/^[.,!?:;]+$/.test(match[3]) && tokens.length > 0) {
        tokens[tokens.length - 1].text += match[3];
      } else {
        tokens.push({ text: match[3], accent: false });
      }
    }
  }
  return tokens;
}

export const KineticHeadline: React.FC<KineticHeadlineProps> = ({
  kicker,
  text,
  theme = 'kertas',
  words,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isDark = theme === 'selat';
  const tokens = parseHeadlineTokens(text);

  const kickerFade = spring({ frame, fps, config: SPRINGS.crisp });

  return (
    <div
      style={{
        position: 'absolute',
        top: GRID.headlineTop,
        left: GRID.marginX,
        right: GRID.marginX,
        zIndex: 25,
      }}
    >
      {kicker ? (
        <div
          style={{
            fontFamily: FONTS.body,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.13em',
            textTransform: 'uppercase',
            color: isDark ? COLORS.kunyit : COLORS.muted,
            marginBottom: 14,
            opacity: kickerFade,
          }}
        >
          {kicker}
        </div>
      ) : null}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'flex-start',
          alignItems: 'baseline',
          columnGap: 15,
          rowGap: 6,
          textAlign: 'left',
          maxWidth: 890,
        }}
      >
        {tokens.map((tok, i) => {
          let startFrame: number;
          if (words && words.length > 0) {
            const mappedIdx = Math.min(
              words.length - 1,
              Math.floor((i / Math.max(1, tokens.length)) * words.length)
            );
            startFrame = Math.max(0, Math.round((words[mappedIdx].startMs / 1000) * fps));
          } else {
            const spanFrames = Math.max(20, Math.min(durationInFrames * 0.5, tokens.length * 5));
            startFrame = Math.round((i / Math.max(1, tokens.length)) * spanFrames);
          }

          const localF = Math.max(0, frame - startFrame);
          const prog = spring({
            frame: localF,
            fps,
            config: SPRINGS.crisp,
          });

          const opacity = frame < startFrame ? 0 : interpolate(prog, [0, 0.8, 1], [0, 0.95, 1]);
          const translateY = interpolate(prog, [0, 1], [12, 0]);
          const blur = interpolate(prog, [0, 1], [4.5, 0]);

          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                fontFamily: FONTS.display,
                fontSize: 60,
                fontWeight: 800,
                lineHeight: 1.13,
                letterSpacing: '-0.03em',
                fontStyle: tok.accent ? 'italic' : 'normal',
                color: tok.accent
                  ? isDark
                    ? COLORS.kunyit
                    : COLORS.kunyitDeep
                  : isDark
                    ? COLORS.foam
                    : COLORS.ink,
                opacity,
                transform: `translateY(${translateY.toFixed(1)}px)`,
                filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none',
              }}
            >
              {tok.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
