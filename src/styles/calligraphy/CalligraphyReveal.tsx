// Calligraphy logo reveal: the strokes are written on in ink, the diamond dot drops in,
// then a gold sheen passes over the finished logo. Pass your own `art` (see strokes.ts) to reveal your logo.
import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { type Art, autoTimes, DEMO_ART } from "./strokes";

export const CALLIGRAPHY_FRAMES = 180;

// scripts/calligraphy_sfx.py times its sound to these beats.
export const DOT_AT = 104;
export const SHINE_AT = 122;

const DEFAULT_INK = "#15110d";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** transparent: no paper/vignette, for overlaying on other footage (render as ProRes 4444). */
export type CalligraphyProps = {
  readonly transparent?: boolean;
  readonly ink?: string;
  readonly volume?: number;
  /** The artwork to write on. Defaults to a neutral demo flourish. */
  readonly art?: Art;
};

export const CalligraphyReveal: React.FC<CalligraphyProps> = ({
  transparent = false,
  ink = DEFAULT_INK,
  volume = 0.9,
  art = DEMO_ART,
}) => {
  const { strokes: STROKES, dot: DOT, view: VIEW, size, src } = art;
  const STROKE_TIMES = art.times ?? autoTimes(STROKES);
  const crop = art.crop ?? { x: 0, y: 0, w: size.w, h: size.h };
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const logoW = Math.min(width * (height > width ? 0.86 : 0.62), 1300);

  const bgIn = interpolate(frame, [0, 14], [0, 1], clamp);
  const settle = interpolate(frame, [0, CALLIGRAPHY_FRAMES], [0.965, 1.0]);
  // Once writing is done, fade the complete logo in underneath so no sliver is missed.
  const full = interpolate(frame, [98, 112], [0, 1], clamp);

  const d = spring({
    frame: frame - DOT_AT,
    fps,
    config: { damping: 9, stiffness: 160, mass: 0.6 },
  });
  const dotScale = frame < DOT_AT ? 0 : d;
  const ripple = interpolate(frame - DOT_AT, [0, 26], [0, 1], clamp);

  const shine = interpolate(frame - SHINE_AT, [0, 32], [-0.35, 1.35], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const shineX = VIEW.x + shine * VIEW.w;

  return (
    <AbsoluteFill style={{ background: transparent ? undefined : "#efe8dc" }}>
      {!transparent && (
        <AbsoluteFill style={{ opacity: bgIn }}>
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(ellipse at 50% 45%, #fbf7ef 0%, #f1e9dc 55%, #d9cdb9 100%)",
            }}
          />
          {/* Paper fibre texture */}
          <svg
            width="100%"
            height="100%"
            style={{
              position: "absolute",
              opacity: 0.22,
              mixBlendMode: "multiply",
            }}
          >
            <filter id="paper">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.9 0.25"
                numOctaves="3"
                seed={3}
              />
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 0.55  0 0 0 0 0.48  0 0 0 0 0.38  0 0 0 0.6 0"
              />
            </filter>
            <rect width="100%" height="100%" filter="url(#paper)" />
          </svg>
        </AbsoluteFill>
      )}

      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <svg
          viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
          style={{
            width: logoW,
            height: (logoW * VIEW.h) / VIEW.w,
            overflow: "visible",
            transform: `scale(${settle})`,
          }}
        >
          <defs>
            {/* Logo shape as a mask: the black artwork becomes white (visible). */}
            <filter id="invert" colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values="-1 0 0 0 1  0 -1 0 0 1  0 0 -1 0 1  0 0 0 1 0"
              />
            </filter>
            {/* Optionally cropped, to hide stray pixels at the image edges. */}
            <mask
              id="logoShape"
              maskUnits="userSpaceOnUse"
              x={crop.x}
              y={crop.y}
              width={crop.w}
              height={crop.h}
            >
              <image
                href={src}
                x={0}
                y={0}
                width={size.w}
                height={size.h}
                filter="url(#invert)"
              />
            </mask>

            {/* Organic, slightly wobbly leading edge for the pen. */}
            <filter id="wobble" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.06"
                numOctaves="2"
                seed={8}
              />
              <feDisplacementMap in="SourceGraphic" scale="5" />
            </filter>
            <mask
              id="write"
              maskUnits="userSpaceOnUse"
              x={0}
              y={0}
              width={size.w}
              height={size.h}
            >
              <g filter="url(#wobble)">
                {STROKES.map((s, i) => {
                  const [a, b] = STROKE_TIMES[i];
                  const p = interpolate(frame, [a, b], [0, 1], {
                    ...clamp,
                    easing: Easing.inOut(Easing.sin),
                  });
                  if (p <= 0) return null;
                  return (
                    <path
                      key={i}
                      d={s.d}
                      fill="none"
                      stroke="#fff"
                      strokeWidth={s.w}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={`${s.len} ${s.len}`}
                      strokeDashoffset={s.len * (1 - p)}
                    />
                  );
                })}
              </g>
              <rect
                x={0}
                y={0}
                width={size.w}
                height={size.h}
                fill="#fff"
                opacity={full}
              />
              {/* Dot: scales in about its centre, hidden until it drops. */}
              <rect
                x={DOT.x - DOT.r * 1.5}
                y={DOT.y - DOT.r * 1.5}
                width={DOT.r * 3}
                height={DOT.r * 3}
                fill="#fff"
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  transform: `scale(${dotScale}) rotate(${(1 - dotScale) * -90}deg)`,
                }}
              />
            </mask>
            {/* Until the dot drops, keep it out of the "full" crossfade. */}
            <mask
              id="noDotYet"
              maskUnits="userSpaceOnUse"
              x={0}
              y={0}
              width={size.w}
              height={size.h}
            >
              <rect x={0} y={0} width={size.w} height={size.h} fill="#fff" />
              <rect
                x={DOT.x - DOT.r * 1.5}
                y={DOT.y - DOT.r * 1.5}
                width={DOT.r * 3}
                height={DOT.r * 3}
                fill="#000"
                opacity={frame < DOT_AT ? 1 : 1 - dotScale}
              />
            </mask>

            <linearGradient
              id="sheen"
              gradientUnits="userSpaceOnUse"
              x1={shineX - 60}
              y1={VIEW.y}
              x2={shineX + 60}
              y2={VIEW.y + 60}
            >
              <stop offset="0" stopColor="#c9a24a" stopOpacity={0} />
              <stop offset="0.45" stopColor="#e9c873" stopOpacity={0.95} />
              <stop offset="0.55" stopColor="#fff3c9" stopOpacity={1} />
              <stop offset="1" stopColor="#c9a24a" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Soft ink shadow */}
          <g mask="url(#noDotYet)">
            <g
              mask="url(#write)"
              style={{ filter: "blur(3px)", opacity: 0.18 }}
              transform="translate(2 4)"
            >
              <rect
                x={0}
                y={0}
                width={size.w}
                height={size.h}
                fill={ink}
                mask="url(#logoShape)"
              />
            </g>
          </g>

          {/* The ink */}
          <g mask="url(#noDotYet)">
            <g mask="url(#write)">
              <rect
                x={0}
                y={0}
                width={size.w}
                height={size.h}
                fill={ink}
                mask="url(#logoShape)"
              />
              {frame >= SHINE_AT && (
                <rect
                  x={0}
                  y={0}
                  width={size.w}
                  height={size.h}
                  fill="url(#sheen)"
                  mask="url(#logoShape)"
                />
              )}
            </g>
          </g>

          {/* Ink-drop ripple when the dot lands */}
          {frame >= DOT_AT && (
            <circle
              cx={DOT.x}
              cy={DOT.y}
              r={DOT.r + ripple * 40}
              fill="none"
              stroke={ink}
              strokeWidth={2.2 * (1 - ripple)}
              opacity={(1 - ripple) * 0.6}
            />
          )}

          {/* Gold dust drifting off the sheen */}
          {frame >= SHINE_AT &&
            Array.from({ length: 18 }, (_, i) => {
              const born = SHINE_AT + random(`b${i}`) * 30;
              const age = frame - born;
              if (age < 0 || age > 40) return null;
              const x0 = VIEW.x + 40 + ((born - SHINE_AT) / 30) * (VIEW.w - 80);
              const y0 = VIEW.y + 50 + random(`y${i}`) * (VIEW.h - 100);
              return (
                <circle
                  key={i}
                  cx={x0 + age * (random(`vx${i}`) - 0.3) * 0.8}
                  cy={y0 - age * (0.4 + random(`vy${i}`) * 0.6)}
                  r={0.8 + random(`r${i}`) * 1.4}
                  fill="#e2bf6a"
                  opacity={interpolate(age, [0, 6, 40], [0, 0.9, 0])}
                />
              );
            })}
        </svg>
      </AbsoluteFill>

      {!transparent && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 55%, rgba(60, 40, 20, 0.28) 100%)",
            pointerEvents: "none",
          }}
        />
      )}
      {volume > 0 && <Audio src={staticFile("sfx/calligraphy-reveal.wav")} volume={volume} />}
    </AbsoluteFill>
  );
};
