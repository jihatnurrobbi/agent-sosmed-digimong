import React, { useMemo } from 'react';
import { AbsoluteFill, Easing } from 'remotion';
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from '@remotion/transitions';

/**
 * 1. IRIS PORTAL WIPE
 * Expanding circular portal mask revealing the entering scene with a subtle scale punch.
 */
type IrisProps = {
  cx?: string;
  cy?: string;
};

const IrisPortalComponent: React.FC<TransitionPresentationComponentProps<IrisProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const cx = passedProps.cx || '50%';
  const cy = passedProps.cy || '48%';
  const eased = Easing.bezier(0.22, 1, 0.36, 1)(presentationProgress);

  const style: React.CSSProperties = useMemo(() => {
    if (presentationDirection === 'entering') {
      const radius = eased * 135;
      const scale = 1.08 - eased * 0.08;
      return {
        clipPath: `circle(${radius.toFixed(2)}% at ${cx} ${cy})`,
        transform: `scale(${scale.toFixed(4)})`,
      };
    }
    const exitScale = 1 - eased * 0.05;
    return {
      transform: `scale(${exitScale.toFixed(4)})`,
      filter: `brightness(${(1 - eased * 0.14).toFixed(3)})`,
    };
  }, [presentationDirection, eased, cx, cy]);

  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

export function irisPortal(props: IrisProps = {}): TransitionPresentation<IrisProps> {
  return { component: IrisPortalComponent, props };
}

/**
 * 2. WHIP-PAN WITH VELOCITY SKEW
 * High-energy camera whip-pan with subtle directional skew & blur peak in the middle.
 */
type WhipPanProps = {
  direction?: 'left' | 'right' | 'up';
};

const WhipPanComponent: React.FC<TransitionPresentationComponentProps<WhipPanProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const dir = passedProps.direction || 'left';
  const eased = Easing.bezier(0.65, 0, 0.35, 1)(presentationProgress);
  const velocity = Math.sin(presentationProgress * Math.PI); // peaks at 0.5

  const style: React.CSSProperties = useMemo(() => {
    const blurPx = velocity * 5;
    if (dir === 'up') {
      const shift = presentationDirection === 'entering' ? (1 - eased) * 100 : -eased * 100;
      const scaleY = 1 + velocity * 0.06;
      return {
        transform: `translateY(${shift.toFixed(2)}%) scaleY(${scaleY.toFixed(3)})`,
        filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
      };
    }
    const sign = dir === 'left' ? -1 : 1;
    const shift =
      presentationDirection === 'entering' ? -sign * (1 - eased) * 100 : sign * eased * 100;
    const skewX = sign * velocity * 8;
    return {
      transform: `translateX(${shift.toFixed(2)}%) skewX(${skewX.toFixed(2)}deg)`,
      filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
    };
  }, [presentationDirection, eased, velocity, dir]);

  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

export function whipPan(props: WhipPanProps = {}): TransitionPresentation<WhipPanProps> {
  return { component: WhipPanComponent, props };
}

/**
 * 3. CAMERA ZOOM-THROUGH
 * Cinematic dolly zoom where the outgoing scene scales past the lens while the incoming scene emerges from depth.
 */
const ZoomThroughComponent: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  const eased = Easing.bezier(0.45, 0, 0.25, 1)(presentationProgress);

  const style: React.CSSProperties = useMemo(() => {
    if (presentationDirection === 'exiting') {
      const scale = 1 + eased * 0.55;
      const opacity = Math.max(0, 1 - eased * 1.35);
      return {
        transform: `scale(${scale.toFixed(4)})`,
        opacity,
        filter: eased > 0.15 ? `blur(${(eased * 8).toFixed(1)}px)` : undefined,
      };
    }
    const scale = 0.78 + eased * 0.22;
    const opacity = Math.min(1, eased * 1.45);
    return {
      transform: `scale(${scale.toFixed(4)})`,
      opacity,
    };
  }, [presentationDirection, eased]);

  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

export function zoomThrough(): TransitionPresentation<Record<string, never>> {
  return { component: ZoomThroughComponent, props: {} };
}

/**
 * 4. 3D PERSPECTIVE CARD FLIP
 * Whole stage flips cleanly on Y-axis (like flipping a magazine page or before/after coin).
 */
const CardFlip3DComponent: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  const eased = Easing.bezier(0.4, 0, 0.2, 1)(presentationProgress);

  const style: React.CSSProperties = useMemo(() => {
    const scale = 1 - Math.sin(eased * Math.PI) * 0.12;
    if (presentationDirection === 'exiting') {
      const deg = eased * 90;
      return {
        transform: `perspective(1800px) scale(${scale.toFixed(3)}) rotateY(${deg.toFixed(2)}deg)`,
        opacity: eased < 0.52 ? 1 : 0,
        backfaceVisibility: 'hidden',
      };
    }
    const deg = -90 + eased * 90;
    return {
      transform: `perspective(1800px) scale(${scale.toFixed(3)}) rotateY(${deg.toFixed(2)}deg)`,
      opacity: eased >= 0.48 ? 1 : 0,
      backfaceVisibility: 'hidden',
    };
  }, [presentationDirection, eased]);

  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

export function cardFlip3d(): TransitionPresentation<Record<string, never>> {
  return { component: CardFlip3DComponent, props: {} };
}

/**
 * 5. EDITORIAL DIAGONAL SHUTTER WIPE
 * Crisp diagonal slash reveal that sweeps smoothly across the frame.
 */
const ShutterWipeComponent: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  const eased = Easing.bezier(0.25, 1, 0.5, 1)(presentationProgress);

  const style: React.CSSProperties = useMemo(() => {
    if (presentationDirection === 'entering') {
      const p = eased * 145;
      const topX = Math.min(100, p);
      const botX = Math.max(0, p - 45);
      return {
        clipPath: `polygon(0% 0%, ${topX.toFixed(1)}% 0%, ${botX.toFixed(1)}% 100%, 0% 100%)`,
      };
    }
    return {
      transform: `translateX(${(eased * 45).toFixed(1)}px)`,
      filter: `brightness(${(1 - eased * 0.15).toFixed(3)})`,
    };
  }, [presentationDirection, eased]);

  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

export function shutterWipe(): TransitionPresentation<Record<string, never>> {
  return { component: ShutterWipeComponent, props: {} };
}

/**
 * 6. CENTER CURTAIN SPLIT
 * Entering scene opens horizontally from center outward like an editorial foldout.
 */
const CurtainSplitComponent: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  const eased = Easing.bezier(0.22, 1, 0.36, 1)(presentationProgress);

  const style: React.CSSProperties = useMemo(() => {
    if (presentationDirection === 'entering') {
      const insetX = (1 - eased) * 50;
      return {
        clipPath: `inset(0% ${insetX.toFixed(2)}% 0% ${insetX.toFixed(2)}%)`,
      };
    }
    return {
      transform: `scale(${(1 - eased * 0.04).toFixed(4)})`,
    };
  }, [presentationDirection, eased]);

  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

export function curtainSplit(): TransitionPresentation<Record<string, never>> {
  return { component: CurtainSplitComponent, props: {} };
}
