// Sketch style: cream graph paper in a thin frame, flat outlined drawings in muted
// terracotta / sage / slate with light hatching, and one caption line under a rule.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { loadFont as loadPlex } from "@remotion/google-fonts/IBMPlexSansArabic";
import { loadFont as loadSerif } from "@remotion/google-fonts/NotoSerif";

export const { fontFamily: skSans } = loadPlex("normal", { weights: ["500", "700"], subsets: ["arabic", "latin"] });
export const { fontFamily: skSerif } = loadSerif("normal", { weights: ["700"], subsets: ["latin"] });

export const PAPER = "#ECE5D2";
export const GRID = "#D9CEB3";
export const INK = "#2B2620";
export const MUTED = "#8C8372";
export const TERRA = "#D38E70";
export const TERRA_D = "#A9583F";
export const SAGE = "#A9B48F";
export const SAGE_D = "#5D6B3C";
export const SLATE = "#AFBEC3";
export const SLATE_D = "#6F8790";
export const SAND = "#E4D7BF";
export const STONE = "#BEB5A4";
export const SKIN = "#E9CDB3";
export const HAIR = "#5A4637";

const FRAME = { x: 70, y: 50, w: 1780, h: 980 };
const RULE_Y = 830;

/** Shared SVG defs: hatching and the clip that keeps a shirt's shading on its right side. */
export const Defs: React.FC = () => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <defs>
      <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="9" stroke={INK} strokeWidth="1.6" strokeOpacity="0.2" />
      </pattern>
      <clipPath id="torso-shade" clipPathUnits="userSpaceOnUse">
        <rect x="8" y="-240" width="60" height="150" />
      </clipPath>
    </defs>
  </svg>
);

/** The caption line that follows the voice: each [frame, text] replaces the one before it. */
const Caps: React.FC<{ readonly caps: readonly (readonly [number, string])[] }> = ({ caps }) => {
  const f = useCurrentFrame();
  const cur = [...caps].reverse().find(([a]) => f >= a);
  if (!cur) return null;
  const [a, text] = cur;
  const size = text.length > 44 ? 50 : text.length > 32 ? 56 : 62;
  return (
    <div dir="rtl" style={{ position: "absolute", left: 140, right: 140, top: RULE_Y + 58, height: 150, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: skSans, fontWeight: 700, fontSize: size, lineHeight: 1.3, color: INK, opacity: interpolate(f, [a, a + 5], [0, 1], CLAMP), translate: `0 ${interpolate(f, [a, a + 7], [14, 0], CLAMP)}px` }}>
      {text}
    </div>
  );
};

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** The page: paper, grid above the rule, the frame, the rule, the channel tag and the caption. `d` adds a slow push-in on the drawing. */
export const Page: React.FC<{ readonly caption?: React.ReactNode; readonly caps?: readonly (readonly [number, string])[]; readonly label?: string; readonly brand?: React.ReactNode; readonly d?: number; readonly children: React.ReactNode }> = ({ caption, caps, label, brand, d, children }) => {
  const f = useCurrentFrame();
  const push = d ? interpolate(f, [0, d], [1, 1.035], CLAMP) : 1;
  return (
  <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
    <Defs />
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 34 }, (_, i) => FRAME.x + i * 54).map((x) => (
        <line key={`v${x}`} x1={x} y1={FRAME.y} x2={x} y2={RULE_Y - 20} stroke={GRID} strokeWidth={1.5} />
      ))}
      {Array.from({ length: 15 }, (_, i) => FRAME.y + i * 54).map((y) => (
        <line key={`h${y}`} x1={FRAME.x} y1={y} x2={FRAME.x + FRAME.w} y2={y} stroke={GRID} strokeWidth={1.5} />
      ))}
      <rect x={FRAME.x} y={RULE_Y - 20} width={FRAME.w} height={FRAME.y + FRAME.h - RULE_Y + 20} fill={PAPER} />
    </svg>
    <AbsoluteFill style={{ scale: String(push), transformOrigin: "50% 42%" }}>{children}</AbsoluteFill>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <rect x={FRAME.x} y={FRAME.y} width={FRAME.w} height={FRAME.h} fill="none" stroke={INK} strokeWidth={3} />
      <line x1={300} y1={RULE_Y} x2={1620} y2={RULE_Y} stroke={MUTED} strokeWidth={2} />
    </svg>
    {label ? (
      <div dir="rtl" style={{ position: "absolute", right: 120, top: 84, fontFamily: skSans, fontWeight: 500, fontSize: 30, color: MUTED }}>
        {label}
      </div>
    ) : null}
    {brand ? (
      <div dir="auto" style={{ position: "absolute", left: 0, right: 0, top: RULE_Y + 14, textAlign: "center", fontFamily: skSans, fontWeight: 500, fontSize: 24, color: "#A79E8C" }}>
        {brand}
      </div>
    ) : null}
    {caption ? (
      <div dir="rtl" style={{ position: "absolute", left: 160, right: 160, top: RULE_Y + 62, textAlign: "center", fontFamily: skSans, fontWeight: 700, fontSize: 62, lineHeight: 1.35, color: INK }}>
        {caption}
      </div>
    ) : null}
    {caps ? <Caps caps={caps} /> : null}
  </AbsoluteFill>
  );
};

/** Full-frame drawing layer in 1920×1080 coordinates. */
export const Draw: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {children}
  </svg>
);

const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/**
 * A faceless figure, feet at (x, y), about 300·s tall.
 * arm: angle in degrees for the right arm (0 = down, -90 = pointing right, -160 = raised).
 */
export const Person: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly s?: number;
  readonly shirt?: string;
  readonly pants?: string;
  readonly hair?: "short" | "long";
  readonly back?: boolean;
  readonly headDown?: number;
  readonly arm?: number;
  readonly leftArm?: number;
  readonly flip?: boolean;
  readonly opacity?: number;
  readonly tear?: boolean;
  /** Arms folded across the chest (overrides arm / leftArm). */
  readonly cross?: boolean;
}> = ({ x, y, s = 1, shirt = SAND, pants = "#6E6659", hair = "short", back, headDown = 0, arm = 0, leftArm = 0, flip, opacity = 1, tear, cross }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={opacity} {...line}>
    <ellipse cx={0} cy={2} rx={70} ry={11} fill={INK} opacity={0.12} stroke="none" />
    {hair === "long" ? <path d={`M ${-35} ${-270 + headDown} A 35 35 0 0 1 35 ${-270 + headDown} L 40 ${-200 + headDown} Q 0 ${-190 + headDown} -40 ${-200 + headDown} Z`} fill={HAIR} /> : null}
    <rect x={-31} y={-112} width={27} height={112} rx={9} fill={pants} />
    <rect x={4} y={-112} width={27} height={112} rx={9} fill={pants} />
    {cross ? (
      <>
        <rect x={-57} y={-222} width={21} height={74} rx={10} fill={shirt} />
        <rect x={36} y={-222} width={21} height={74} rx={10} fill={shirt} />
      </>
    ) : (
      <>
    <g transform={`rotate(${leftArm} -46 -214)`}>
      <rect x={-57} y={-222} width={21} height={118} rx={10} fill={shirt} />
      <circle cx={-46} cy={-100} r={10} fill={SKIN} />
    </g>
    <g transform={`rotate(${arm} 46 -214)`}>
      <rect x={36} y={-222} width={21} height={118} rx={10} fill={shirt} />
      <circle cx={46} cy={-100} r={10} fill={SKIN} />
    </g>
      </>
    )}
    <rect x={-43} y={-230} width={86} height={132} rx={20} fill={shirt} />
    <rect x={-43} y={-230} width={86} height={132} rx={20} fill="url(#hatch)" clipPath="url(#torso-shade)" stroke="none" />
    {cross ? (
      <>
        <rect x={-54} y={-176} width={106} height={22} rx={11} fill={shirt} />
        <rect x={-50} y={-156} width={100} height={21} rx={10} fill={shirt} />
        <circle cx={46} cy={-165} r={9} fill={SKIN} />
        <circle cx={-44} cy={-146} r={9} fill={SKIN} />
      </>
    ) : null}
    <g transform={`translate(0 ${headDown}) rotate(${headDown * 0.6} 0 -244)`}>
      <rect x={-9} y={-246} width={18} height={20} fill={SKIN} />
      <circle cx={0} cy={-272} r={31} fill={back ? HAIR : SKIN} />
      {back ? null : <path d="M -31 -270 A 31 31 0 0 1 31 -270 C 17 -284 -17 -284 -31 -270 Z" fill={HAIR} />}
      {tear ? <path d="M 14 -262 q 10 18 0 26 q -10 -8 0 -26 Z" fill={SLATE_D} strokeWidth={2} /> : null}
    </g>
  </g>
);

export const heartPath = "M0 34 C -70 -6 -52 -66 0 -36 C 52 -66 70 -6 0 34 Z";

export const Heart: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly rotate?: number; readonly fill?: string; readonly opacity?: number }> = ({ x, y, s = 1, rotate = 0, fill = TERRA, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} opacity={opacity}>
    <path d={heartPath} fill={fill} {...line} strokeWidth={3 / s} />
    <path d="M -22 -30 Q -36 -22 -34 -8" fill="none" stroke="#FFF6EA" strokeWidth={5 / s} strokeLinecap="round" opacity={0.6} />
  </g>
);

/** Speech bubble centred at (x, y); the tail points to (tx, ty). */
export const Bubble: React.FC<{ readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly tx: number; readonly ty: number; readonly fill?: string; readonly size?: number; readonly color?: string; readonly children: React.ReactNode }> = ({ x, y, w, h, tx, ty, fill = "#F8F3E6", size = 52, color = INK, children }) => {
  const bx = tx < x ? x - w / 5 : x + w / 5;
  const by = y + h / 2 - 4;
  // A short, wide tail pointing down and leaning towards (tx, ty).
  const px = bx + Math.sign(tx - bx) * Math.min(Math.abs(tx - bx), 44);
  const py = by + Math.min(56, Math.max(30, ty - by));
  return (
    <g {...line}>
      <path d={`M ${bx - 26} ${by} L ${px} ${py} L ${bx + 26} ${by} Z`} fill={fill} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2.4} fill={fill} />
      <rect x={bx - 24} y={by - 3} width={48} height={10} fill={fill} stroke="none" />
      <text x={x} y={y + size * 0.36} textAnchor="middle" direction="rtl" fontFamily={skSans} fontWeight={700} fontSize={size} fill={color} stroke="none">
        {children}
      </text>
    </g>
  );
};

/** A small numbered circle, like a textbook figure callout. */
export const Callout: React.FC<{ readonly x: number; readonly y: number; readonly n: number; readonly r?: number }> = ({ x, y, n, r = 24 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={PAPER} stroke={TERRA_D} strokeWidth={3} />
    <text x={x} y={y + r * 0.4} textAnchor="middle" fontFamily={skSerif} fontWeight={700} fontSize={r * 1.15} fill={TERRA_D}>
      {n}
    </text>
  </g>
);

/** A thin curved arrow from (x1, y1) to (x2, y2), bowing by `bend`. */
export const Arrow: React.FC<{ readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number; readonly bend?: number; readonly color?: string }> = ({ x1, y1, x2, y2, bend = -60, color = MUTED }) => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + bend;
  const a = Math.atan2(y2 - my, x2 - mx);
  const h = (d: number) => `${x2 - 22 * Math.cos(a + d)} ${y2 - 22 * Math.sin(a + d)}`;
  return (
    <g fill="none" stroke={color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`} />
      <path d={`M ${h(0.45)} L ${x2} ${y2} L ${h(-0.45)}`} />
    </g>
  );
};

/** Big serif figure with a small label under it. */
export const BigNumber: React.FC<{ readonly x: number; readonly y: number; readonly size?: number; readonly label?: string; readonly color?: string; readonly children: React.ReactNode }> = ({ x, y, size = 170, label, color = SAGE_D, children }) => (
  <div style={{ position: "absolute", left: x - 400, width: 800, top: y - size * 0.62, textAlign: "center" }}>
    <div style={{ fontFamily: skSerif, fontWeight: 700, fontSize: size, lineHeight: 1, color }}>{children}</div>
    {label ? (
      <div dir="rtl" style={{ fontFamily: skSans, fontWeight: 500, fontSize: size * 0.26, color: MUTED, marginTop: 8 }}>
        {label}
      </div>
    ) : null}
  </div>
);

export const Hatch: React.FC<{ readonly d: string }> = ({ d }) => <path d={d} fill="url(#hatch)" stroke="none" />;
