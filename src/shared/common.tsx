import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Sfx } from "./sfx";
import { C, STROKE, sans, serif } from "./theme";

export const line = {
  stroke: C.ink,
  strokeWidth: STROKE,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};

/** Clamped tween between two frames. Default easing is a soft ease-out. */
export const tw = (
  frame: number,
  start: number,
  end: number,
  from: number,
  to: number,
  easing: (t: number) => number = Easing.bezier(0.16, 1, 0.3, 1),
) =>
  interpolate(frame, [start, end], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Scale for an object that slams down at `at`: big → overshoot → settle. */
export const slam = (frame: number, at: number) =>
  interpolate(frame, [at - 6, at, at + 4, at + 9], [2.4, 0.94, 1.03, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** Decaying screen shake that starts at `at`. */
export const shake = (frame: number, at: number, strength = 10, length = 12) =>
  frame >= at && frame < at + length ? Math.sin(frame * 2.9) * strength * (1 - (frame - at) / length) : 0;

/** Red rubber-stamp text that slams in. */
export const Stamp: React.FC<{
  readonly frame: number;
  readonly at: number;
  readonly children: React.ReactNode;
  readonly rotate?: number;
  readonly size?: number;
  readonly style?: React.CSSProperties;
}> = ({ frame, at, children, rotate = -8, size = 110, style }) => (
  <>
  <Sfx at={at - 1} name="thud" />
  <div
    style={{
      position: "absolute",
      opacity: frame >= at - 6 ? 0.92 : 0,
      scale: String(slam(frame, at)),
      rotate: `${rotate}deg`,
      fontFamily: serif,
      fontSize: size,
      lineHeight: 1,
      color: C.red,
      border: `${size * 0.08}px solid ${C.red}`,
      borderRadius: size * 0.12,
      padding: `${size * 0.12}px ${size * 0.28}px`,
      mixBlendMode: "multiply",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
  </>
);

/** Plain paper background for BOARD shots. */
export const Paper: React.FC<{ readonly children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: C.paper }}>{children}</AbsoluteFill>
);

/** Small hand-lettered label, used on boards. */
export const Label: React.FC<{ readonly children: React.ReactNode; readonly style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <div style={{ position: "absolute", fontFamily: sans, fontSize: 30, letterSpacing: 5, color: C.ink, ...style }}>
    {children}
  </div>
);

/** Glass-tower lobby used by the banner and collapse shots. */
export const Lobby: React.FC = () => (
  <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <rect width={1920} height={1080} fill={C.sky} />
    {/* Window wall grid: bright sky glass */}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <rect key={i} x={i * 240} y={0} width={240} height={720} fill={i % 2 ? "#CDEAF0" : C.sky} stroke="#9FB3B8" strokeWidth={5} />
    ))}
    <path d="M0 240 H1920 M0 480 H1920" stroke="#9FB3B8" strokeWidth={5} />
    {/* Daylight streaks */}
    <polygon points="200,0 420,0 900,720 620,720" fill="#FFFFFF" opacity={0.35} />
    <polygon points="1300,0 1420,0 1700,720 1540,720" fill="#FFFFFF" opacity={0.3} />
    {/* Floor */}
    <rect y={720} width={1920} height={360} fill="#EDE6D8" />
    <rect y={712} width={1920} height={16} fill={C.stoneShade} {...line} strokeWidth={3} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <path key={i} d={`M${i * 320} 728 L${i * 320 - 240} 1080`} stroke="#DCD3C3" strokeWidth={3} />
    ))}
    {/* Elevator */}
    <rect x={1560} y={380} width={260} height={340} fill="#B9C0C4" {...line} />
    <path d="M1690 380 V720" {...line} />
    <rect x={1640} y={340} width={100} height={30} fill="#3B3F44" {...line} strokeWidth={3} />
  </svg>
);

/** The real lobby banner wording, with "ENERGY" circled in red ink when `circleAt` is reached. */
export const Banner: React.FC<{
  readonly frame: number;
  readonly unrollAt: number;
  readonly circleAt?: number;
  readonly secondLineAt?: number;
  readonly style?: React.CSSProperties;
}> = ({ frame, unrollAt, circleAt = 1e7, secondLineAt = 1e7, style }) => (
  <div
    style={{
      position: "absolute",
      left: 230,
      top: 90,
      width: 1460,
      transformOrigin: "50% 0%",
      scale: `1 ${tw(frame, unrollAt, unrollAt + 22, 0, 1)}`,
      ...style,
    }}
  >
    {/* Ropes */}
    <div style={{ position: "absolute", left: 60, top: -120, width: 6, height: 120, background: C.ink }} />
    <div style={{ position: "absolute", right: 60, top: -120, width: 6, height: 120, background: C.ink }} />
    <div
      style={{
        background: "#F4EEDF",
        border: `6px solid ${C.ink}`,
        boxShadow: `inset 0 0 0 14px #F4EEDF, inset 0 0 0 20px ${C.red}`,
        padding: "48px 40px",
        textAlign: "center",
        fontFamily: serif,
        color: C.ink,
      }}
    >
      <div style={{ fontFamily: sans, fontSize: 30, letterSpacing: 10, color: "#6B6258" }}>FROM</div>
      <div style={{ fontSize: 66, lineHeight: 1.15 }}>
        THE WORLD&apos;S LEADING{" "}
        <span style={{ position: "relative", display: "inline-block" }}>
          ENERGY
          <svg
            viewBox="0 0 100 50"
            preserveAspectRatio="none"
            style={{ position: "absolute", left: "-14%", top: "-22%", width: "128%", height: "150%", overflow: "visible" }}
          >
            <ellipse
              cx={50}
              cy={25}
              rx={48}
              ry={23}
              fill="none"
              stroke={C.red}
              strokeWidth={2.6}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={tw(frame, circleAt, circleAt + 14, 1, 0)}
            />
          </svg>
        </span>{" "}
        COMPANY
      </div>
      <div
        style={{
          marginTop: 18,
          opacity: tw(frame, secondLineAt, secondLineAt + 8, 0, 1),
          translate: `0px ${tw(frame, secondLineAt, secondLineAt + 12, 30, 0)}px`,
        }}
      >
        <div style={{ fontFamily: sans, fontSize: 30, letterSpacing: 10, color: "#6B6258" }}>TO</div>
        <div style={{ fontSize: 76, lineHeight: 1.1, color: C.red }}>THE WORLD&apos;S LEADING COMPANY!</div>
      </div>
    </div>
  </div>
);

/**
 * Overlay over the whole video. The reference channel is perfectly flat (no vignette,
 * no grain), so this is now only a very faint edge falloff to stop white walls from glaring.
 */
export const Finish: React.FC = () => (
  <AbsoluteFill
    style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 70%, rgba(0,0,0,0.06) 100%)" }}
  />
);
