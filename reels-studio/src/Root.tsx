import React from 'react';
import { Composition } from 'remotion';
import { DigimongEditorialReel, calculateReelTotalFrames } from './compositions/DigimongEditorialReel';
import defaultShowcase from './data/showcase-reel.json';
import { DigimongReelProps } from './types';

const defaultProps = defaultShowcase as unknown as DigimongReelProps;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DigimongEditorialReel"
        component={DigimongEditorialReel as unknown as React.FC<Record<string, unknown>>}
        width={1080}
        height={1920}
        fps={defaultProps.fps || 30}
        durationInFrames={calculateReelTotalFrames(defaultProps.scenes)}
        defaultProps={defaultProps as unknown as Record<string, unknown>}
        calculateMetadata={({ props }) => {
          const typed = props as unknown as DigimongReelProps;
          return {
            fps: typed.fps || 30,
            durationInFrames: calculateReelTotalFrames(typed.scenes || []),
            width: 1080,
            height: 1920,
          };
        }}
      />
    </>
  );
};
