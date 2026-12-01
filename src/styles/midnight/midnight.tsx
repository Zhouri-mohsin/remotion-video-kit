// "Midnight Gold" documentary style.
// Dark navy night, glowing gold/green/red money, film grain and a vignette.
// Every piece reads the local frame of its beat; positions are in 1920×1080 frame pixels.
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { noise } from "@remotion/effects/noise";
import React from "react";
import { AbsoluteFill, Easing, interpolate, Solid, useCurrentFrame, useVideoConfig } from "remotion";
import { CharTheme, type CharacterProps, type CharThemeT } from "../../shared/Character";
import { Person as FlatPerson } from "./kit";
import { Sfx, type SfxName } from "../../shared/sfx";

export const { fontFamily: display } = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
export const { fontFamily: body } = loadInter("normal", { weights: ["600", "800"], subsets: ["latin"] });

export const M = {
  bg0: "#050816",
  bg1: "#0D1538",
  bg2: "#1A2558",
  far: "#0B122E",
  far2: "#0E1738",
  ground: "#080D22",
  gold: "#FFC94A",
  goldSoft: "#FFE7A8",
  green: "#34E8A0",
  red: "#FF4D5E",
  blue: "#4DD6FF",
  violet: "#9B7BFF",
  pink: "#FF6B9A",
  text: "#F7EEDC",
  dim: "#93A0C6",
  wall: "#2A3A73",
  wallDark: "#1C2756",
  door: "#121A3D",
  panel: "#131C45",
  panelLine: "#2C3B7A",
  ink: "#070B1F",
  toys: ["#FF6B6B", "#4DD6FF", "#FFE066", "#9B7BFF"],
};

export const CHAR: CharThemeT = { ink: "#0A0E22", skin: "#F1D3B8", skinShade: "#D9B596", weight: 0.8 };

/* ------------------------------------------------------------------ timing */

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const springy = Easing.bezier(0.34, 1.56, 0.64, 1);
/** Clamped tween. */
export const tw = (f: number, a: number, b: number, from: number, to: number, e: (t: number) => number = easeOut) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: e });
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const shake = (f: number, at: number, strength = 12, len = 14) =>
  f >= at && f < at + len ? Math.sin(f * 2.7) * strength * (1 - (f - at) / len) : 0;

/* ------------------------------------------------------------------ backgrounds */

/** Night skyline with a moon, lit windows and drifting gold dust. `lightsOff` 0..1 darkens the city. */
export const CityBg: React.FC<{ readonly moon?: boolean; readonly lightsOff?: number; readonly horizon?: number; readonly seed?: number }> = ({
  moon = true,
  lightsOff = 0,
  horizon = 860,
  seed = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${M.bg0} 0%, ${M.bg1} 55%, ${M.bg2} 100%)` }} />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="mg-moon">
            <stop offset="0" stopColor={M.gold} stopOpacity={0.3} />
            <stop offset="0.45" stopColor={M.gold} stopOpacity={0.09} />
            <stop offset="1" stopColor={M.gold} stopOpacity={0} />
          </radialGradient>
        </defs>
        {moon ? (
          <>
            <circle cx={1540} cy={180} r={540} fill="url(#mg-moon)" />
            <circle cx={1540} cy={180} r={58} fill={M.goldSoft} opacity={0.92} />
          </>
        ) : null}
        {Array.from({ length: 23 }).map((_, i) => {
          const k = i + seed * 50;
          const w = 70 + rnd(k) * 70;
          const h = 150 + rnd(k + 40) * 300;
          const x = i * 88 - 30;
          return (
            <g key={i}>
              <rect x={x} y={horizon - h} width={w} height={h + 4} fill={i % 2 ? M.far : M.far2} />
              {Array.from({ length: 8 }).map((__, j) =>
                rnd(k * 10 + j) > 0.55 ? (
                  <rect
                    key={j}
                    x={x + 12 + (j % 2) * 30}
                    y={horizon - h + 24 + Math.floor(j / 2) * 44}
                    width={12}
                    height={18}
                    fill={M.gold}
                    opacity={0.35 * (rnd(k + j * 3) < lightsOff ? 0 : 1)}
                  />
                ) : null,
              )}
            </g>
          );
        })}
        <rect x={-400} y={horizon} width={2720} height={1080 - horizon + 400} fill={M.ground} />
        {Array.from({ length: 34 }).map((_, i) => (
          <circle
            key={`d${i}`}
            cx={(rnd(i + 3 + seed) * 1920 + f * (0.4 + rnd(i) * 0.8)) % 1920}
            cy={110 + rnd(i + 9) * 680 - Math.sin(f / 40 + i) * 12}
            r={1.5 + rnd(i + 5) * 3}
            fill="#FFD98A"
            opacity={0.22 + rnd(i + 7) * 0.33}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Dark "studio" for diagrams: deep gradient, a soft spotlight and a perspective grid floor. */
export const StudioBg: React.FC<{ readonly glow?: string; readonly grid?: boolean }> = ({ glow = M.violet, grid = true }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${M.bg0} 0%, #0B1232 60%, #111A44 100%)` }} />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="mg-spot">
            <stop offset="0" stopColor={glow} stopOpacity={0.22} />
            <stop offset="1" stopColor={glow} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="mg-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity={1} />
          </linearGradient>
          <mask id="mg-gridmask">
            <rect x={0} y={760} width={1920} height={320} fill="url(#mg-fade)" />
          </mask>
        </defs>
        <ellipse cx={960} cy={470} rx={900} ry={520} fill="url(#mg-spot)" />
        {grid ? (
          <g mask="url(#mg-gridmask)" stroke={M.panelLine} strokeWidth={2} opacity={0.7}>
            {Array.from({ length: 25 }).map((_, i) => (
              <line key={`v${i}`} x1={960 + (i - 12) * 40} y1={760} x2={960 + (i - 12) * 260} y2={1080} />
            ))}
            {Array.from({ length: 7 }).map((_, i) => {
              const y = 760 + Math.pow((i + ((f / 40) % 1)) / 7, 1.8) * 320;
              return <line key={`h${i}`} x1={0} y1={y} x2={1920} y2={y} />;
            })}
          </g>
        ) : null}
        {Array.from({ length: 22 }).map((_, i) => (
          <circle
            key={`p${i}`}
            cx={(rnd(i + 77) * 1920 + f * 0.5 * (0.5 + rnd(i))) % 1920}
            cy={80 + rnd(i + 31) * 640}
            r={1.5 + rnd(i + 5) * 2.5}
            fill="#C9D4FF"
            opacity={0.15 + rnd(i + 2) * 0.25}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Warm interior at night (break room, kitchen, office): wall, window with city lights, floor. */
export const RoomBg: React.FC<{ readonly wall?: string; readonly floor?: string; readonly window?: boolean; readonly lamp?: boolean }> = ({
  wall = "#1D2650",
  floor = "#141A3A",
  window = true,
  lamp = true,
}) => (
  <AbsoluteFill>
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="mg-lamp">
          <stop offset="0" stopColor={M.gold} stopOpacity={0.35} />
          <stop offset="1" stopColor={M.gold} stopOpacity={0} />
        </radialGradient>
        <clipPath id="mg-window">
          <rect x={1180} y={140} width={560} height={420} />
        </clipPath>
      </defs>
      <rect width={1920} height={1080} fill={wall} />
      {window ? (
        <g>
          <rect x={1180} y={140} width={560} height={420} fill="#0A1030" />
          <g clipPath="url(#mg-window)">
            {Array.from({ length: 9 }).map((_, i) => (
              <rect key={i} x={1200 + i * 60} y={560 - 80 - rnd(i) * 220} width={46} height={400} fill={i % 2 ? M.far : M.far2} />
            ))}
            {Array.from({ length: 30 }).map((_, i) =>
              rnd(i + 9) > 0.5 ? <rect key={`w${i}`} x={1208 + (i % 9) * 60} y={330 + Math.floor(i / 9) * 50} width={10} height={14} fill={M.gold} opacity={0.5} /> : null,
            )}
          </g>
          <rect x={1180} y={140} width={560} height={420} fill="none" stroke="#2C3B7A" strokeWidth={14} />
          <path d="M1460 140 V560 M1180 350 H1740" stroke="#2C3B7A" strokeWidth={10} />
        </g>
      ) : null}
      {lamp ? <ellipse cx={420} cy={300} rx={520} ry={420} fill="url(#mg-lamp)" /> : null}
      <rect y={820} width={1920} height={260} fill={floor} />
      <rect y={816} width={1920} height={8} fill="#2C3B7A" />
    </svg>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ overlays (once, over the whole video) */

export const Grain: React.FC<{ readonly amount?: number; readonly opacity?: number }> = ({ amount = 0.9, opacity = 0.14 }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <Solid
      width={width}
      height={height}
      color="#808080"
      effects={[noise({ amount, seed: f % 24 })]}
      style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity, pointerEvents: "none" }}
    />
  );
};

export const Vignette: React.FC<{ readonly strength?: number }> = ({ strength = 0.7 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)`, pointerEvents: "none" }} />
);

/* ------------------------------------------------------------------ camera */

/** Slow push-in over the beat, with optional pan and impact shake. Background parallax is handled by `bg`. */
export const Cam: React.FC<{
  readonly d: number;
  readonly children: React.ReactNode;
  readonly bg?: React.ReactNode;
  readonly amount?: number;
  readonly origin?: string;
  readonly pan?: number;
  readonly shakeAt?: number[];
}> = ({ d, children, bg, amount = 0.05, origin = "50% 50%", pan = 0, shakeAt = [] }) => {
  const f = useCurrentFrame();
  const s = 1 + tw(f, 0, d, 0, amount, (t) => t);
  const px = tw(f, 0, d, 0, pan, Easing.inOut(Easing.quad));
  const sh = shakeAt.reduce((acc, a) => acc + shake(f, a), 0);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {bg ? <AbsoluteFill style={{ scale: String(1.04 + (s - 1) * 0.4), translate: `${px * 0.35}px 0px`, transformOrigin: origin }}>{bg}</AbsoluteFill> : null}
      <AbsoluteFill style={{ scale: String(s), translate: `${px + sh}px ${sh * 0.5}px`, transformOrigin: origin }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ entrances */

type InKind = "pop" | "rise" | "slam" | "drop" | "fade" | "left" | "right";

/**
 * Brings children in at frame `at`. The wrapper is absolutely positioned by `style`
 * (give it left/top or inset); `origin` is where it scales from.
 */
export const In: React.FC<{
  readonly at?: number;
  readonly kind?: InKind;
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
  readonly origin?: string;
  readonly sfx?: SfxName | false;
  readonly out?: number;
}> = ({ at = 0, kind = "pop", children, style, origin = "50% 50%", sfx, out }) => {
  const f = useCurrentFrame();
  const vis = f >= at - (kind === "slam" ? 6 : 0);
  const scale =
    kind === "pop"
      ? tw(f, at, at + 14, 0.4, 1, springy)
      : kind === "slam"
        ? interpolate(f, [at - 6, at, at + 4, at + 9], [2.4, 0.94, 1.03, 1], clamp)
        : 1;
  const opacity = (kind === "fade" || kind === "rise" || kind === "left" || kind === "right" ? tw(f, at, at + 12, 0, 1) : tw(f, at, at + 4, 0, 1)) * (out !== undefined ? tw(f, out, out + 8, 1, 0) : 1);
  const ty = kind === "rise" ? tw(f, at, at + 16, 50, 0) : kind === "drop" ? tw(f, at, at + 16, -500, 0, Easing.bezier(0.5, 1.6, 0.7, 1)) : 0;
  const tx = kind === "left" ? tw(f, at, at + 18, -500, 0) : kind === "right" ? tw(f, at, at + 18, 500, 0) : 0;
  const sound = sfx === undefined ? (kind === "slam" ? "thud" : kind === "pop" && at >= 8 ? "pop" : kind === "left" || kind === "right" ? "whoosh" : false) : sfx;
  return (
    <>
      <div style={{ position: "absolute", opacity: vis ? opacity : 0, scale: String(scale), translate: `${tx}px ${ty}px`, transformOrigin: origin, ...style }}>{children}</div>
      {sound && at >= 0 ? <Sfx at={kind === "slam" ? at - 1 : at} name={sound} volume={sound === "whoosh" ? 0.2 : undefined} /> : null}
    </>
  );
};

/** Number that counts up between two frames. */
export const Count: React.FC<{ readonly at: number; readonly dur?: number; readonly from?: number; readonly to: number; readonly fmt?: (n: number) => string }> = ({
  at,
  dur = 24,
  from = 0,
  to,
  fmt = (n) => Math.round(n).toLocaleString("en-US"),
}) => {
  const f = useCurrentFrame();
  return <>{fmt(tw(f, at, at + dur, from, to, Easing.out(Easing.cubic)))}</>;
};

/* ------------------------------------------------------------------ text */

export const Title: React.FC<{ readonly children: React.ReactNode; readonly size?: number; readonly color?: string; readonly glow?: string; readonly style?: React.CSSProperties }> = ({
  children,
  size = 110,
  color = M.text,
  glow,
  style,
}) => (
  <div
    style={{
      fontFamily: display,
      fontSize: size,
      lineHeight: 1.02,
      color,
      letterSpacing: 1,
      textShadow: glow ? `0 0 24px ${glow}, 0 0 60px ${glow}` : "0 10px 30px rgba(0,0,0,0.6)",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Label: React.FC<{ readonly children: React.ReactNode; readonly size?: number; readonly color?: string; readonly style?: React.CSSProperties }> = ({
  children,
  size = 30,
  color = M.dim,
  style,
}) => <div style={{ fontFamily: body, fontWeight: 800, fontSize: size, letterSpacing: size * 0.18, color, textTransform: "uppercase", ...style }}>{children}</div>;

/** Gold (or coloured) pill tag. */
export const Tag: React.FC<{ readonly children: React.ReactNode; readonly color?: string; readonly text?: string; readonly size?: number; readonly glow?: boolean; readonly style?: React.CSSProperties }> = ({
  children,
  color = M.gold,
  text = M.ink,
  size = 50,
  glow = false,
  style,
}) => (
  <div
    style={{
      display: "inline-block",
      background: color,
      color: text,
      fontFamily: display,
      fontSize: size,
      lineHeight: 1,
      padding: `${size * 0.26}px ${size * 0.5}px`,
      borderRadius: 14,
      letterSpacing: 1,
      whiteSpace: "nowrap",
      boxShadow: glow ? `0 0 30px ${color}88, 0 18px 30px rgba(0,0,0,0.5)` : "0 18px 30px rgba(0,0,0,0.5)",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Red stamp that slams in, slightly rotated. */
export const Stamp: React.FC<{ readonly at: number; readonly children: React.ReactNode; readonly color?: string; readonly size?: number; readonly rotate?: number; readonly style?: React.CSSProperties }> = ({
  at,
  children,
  color = M.red,
  size = 90,
  rotate = -8,
  style,
}) => (
  <In at={at} kind="slam" style={{ ...style }}>
    <div
      style={{
        fontFamily: display,
        fontSize: size,
        color,
        border: `8px solid ${color}`,
        borderRadius: 14,
        padding: "4px 30px",
        rotate: `${rotate}deg`,
        textShadow: `0 0 20px ${color}`,
        boxShadow: `0 0 30px ${color}66, inset 0 0 30px ${color}44`,
        background: "rgba(7,11,31,0.55)",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  </In>
);

/* ------------------------------------------------------------------ glowing blocks */

/** A glowing filled block (equity, debt, a slice of money). Grows from `grow` edge at `at`. */
export const Block: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly color: string;
  readonly at?: number;
  readonly grow?: "bottom" | "top" | "left" | "none";
  readonly children?: React.ReactNode;
  readonly textColor?: string;
  readonly radius?: number;
  readonly style?: React.CSSProperties;
}> = ({ x, y, w, h, color, at = 0, grow = "bottom", children, textColor = "#FFFFFF", radius = 10, style }) => {
  const f = useCurrentFrame();
  const g = grow === "none" ? (f >= at ? 1 : 0) : tw(f, at, at + 16, 0, 1, springy);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        background: `linear-gradient(180deg, ${color} 0%, ${color}D0 100%)`,
        color,
        borderRadius: radius,
        boxShadow: `0 0 26px ${color}AA, 0 0 70px ${color}55`,
        scale: grow === "left" ? `${g} 1` : grow === "none" ? String(g) : `1 ${g}`,
        transformOrigin: grow === "top" ? "50% 0%" : grow === "left" ? "0% 50%" : "50% 100%",
        ...style,
      }}
    >
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: textColor, fontFamily: display, lineHeight: 1.05, textAlign: "center" }}>
        {children}
      </div>
    </div>
  );
};

/** Dark glass panel with a thin glowing edge, for boards and cards. */
export const Panel: React.FC<{ readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly edge?: string; readonly children?: React.ReactNode; readonly style?: React.CSSProperties }> = ({
  x,
  y,
  w,
  h,
  edge = M.panelLine,
  children,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      background: "linear-gradient(180deg, rgba(25,35,85,0.92), rgba(12,18,48,0.92))",
      border: `3px solid ${edge}`,
      borderRadius: 22,
      boxShadow: `0 0 30px ${edge}44, 0 30px 60px rgba(0,0,0,0.5)`,
      ...style,
    }}
  >
    {children}
  </div>
);

/* ------------------------------------------------------------------ money */

export const Coin: React.FC<{ readonly x: number; readonly y: number; readonly r?: number; readonly spin?: number }> = ({ x, y, r = 34, spin = 0 }) => {
  const f = useCurrentFrame();
  const sx = Math.abs(Math.cos((f + spin * 9) / 9)) * 0.7 + 0.3;
  return (
    <svg viewBox={`${-r - 4} ${-r - 4} ${2 * r + 8} ${2 * r + 8}`} style={{ position: "absolute", left: x - r - 4, top: y - r - 4, width: 2 * r + 8, overflow: "visible", filter: `drop-shadow(0 0 10px ${M.gold})` }}>
      <g transform={spin ? `scale(${sx} 1)` : undefined}>
        <circle r={r} fill={M.gold} />
        <circle r={r * 0.78} fill="none" stroke="#C9952A" strokeWidth={r * 0.08} />
        <text y={r * 0.36} textAnchor="middle" fontFamily={display} fontSize={r * 1.05} fill="#8A5E12">
          $
        </text>
      </g>
    </svg>
  );
};

/** A green banknote. */
export const Bill: React.FC<{ readonly x: number; readonly y: number; readonly w?: number; readonly rotate?: number; readonly opacity?: number }> = ({ x, y, w = 110, rotate = 0, opacity = 1 }) => (
  <svg viewBox="0 0 110 56" style={{ position: "absolute", left: x - w / 2, top: y - (w * 56) / 220, width: w, rotate: `${rotate}deg`, opacity, overflow: "visible", filter: `drop-shadow(0 0 8px ${M.green}88)` }}>
    <rect x={1} y={1} width={108} height={54} rx={6} fill="#2FBF85" stroke="#16805A" strokeWidth={3} />
    <circle cx={55} cy={28} r={15} fill="#5FE3AE" stroke="#16805A" strokeWidth={3} />
    <text x={55} y={36} textAnchor="middle" fontFamily={display} fontSize={22} fill="#0E5C40">
      $
    </text>
  </svg>
);

/** Stream of bills flying from (x1,y1) to (x2,y2) between frames a and b. */
export const MoneyFlow: React.FC<{ readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number; readonly a: number; readonly b?: number; readonly n?: number; readonly arc?: number; readonly coins?: boolean; readonly w?: number }> = ({
  x1,
  y1,
  x2,
  y2,
  a,
  b = 100000,
  n = 7,
  arc = 120,
  coins = false,
  w = 80,
}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const period = 34;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const t0 = a + (i * period) / n;
        const local = f - t0;
        if (local < 0) return null;
        const cycle = Math.floor(local / period);
        if (t0 + cycle * period > b) return null;
        const t = (local % period) / period;
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t - Math.sin(t * Math.PI) * arc;
        const op = Math.min(1, t * 6, (1 - t) * 6);
        return coins ? (
          <div key={i} style={{ position: "absolute", left: 0, top: 0, opacity: op }}>
            <Coin x={x} y={y} r={w / 3} spin={i} />
          </div>
        ) : (
          <Bill key={i} x={x} y={y} w={w} rotate={(rnd(i) - 0.5) * 50 + t * 90} opacity={op} />
        );
      })}
    </>
  );
};

/** A stack of bills that grows to `level` (0..1) of `h`. */
export const CashStack: React.FC<{ readonly x: number; readonly y: number; readonly w?: number; readonly h: number; readonly level: number }> = ({ x, y, w = 160, h, level }) => {
  const n = Math.max(0, Math.round((h / 16) * level));
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "visible", filter: `drop-shadow(0 0 14px ${M.green}55)` }}>
      {Array.from({ length: n }).map((_, i) => (
        <rect key={i} x={(rnd(i) - 0.5) * 8} y={h - (i + 1) * 16} width={w} height={14} rx={3} fill={i % 2 ? "#2FBF85" : "#38D193"} stroke="#16805A" strokeWidth={2} />
      ))}
    </svg>
  );
};

/** Glass tank whose liquid sits at `level` (0..1). */
export const Tank: React.FC<{ readonly x: number; readonly y: number; readonly w?: number; readonly h?: number; readonly level: number; readonly color: string; readonly label?: string; readonly value?: React.ReactNode }> = ({
  x,
  y,
  w = 360,
  h = 460,
  level,
  color,
  label,
  value,
}) => {
  const f = useCurrentFrame();
  const top = h - 20 - (h - 40) * level;
  const wave = `M10 ${top} ${Array.from({ length: 9 })
    .map((_, i) => `Q ${10 + (i + 0.5) * ((w - 20) / 9)} ${top + Math.sin(f / 6 + i) * 6} ${10 + (i + 1) * ((w - 20) / 9)} ${top}`)
    .join(" ")} V ${h - 10} H 10 Z`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {level > 0.005 ? <path d={wave} fill={color} opacity={0.9} style={{ filter: `drop-shadow(0 0 20px ${color})` }} /> : null}
        <rect x={6} y={6} width={w - 12} height={h - 12} rx={26} fill="rgba(160,190,255,0.06)" stroke="#A9B8EE" strokeOpacity={0.6} strokeWidth={6} />
        <rect x={24} y={30} width={14} height={h - 80} rx={7} fill="#FFFFFF" opacity={0.12} />
      </svg>
      {label ? <Label style={{ position: "absolute", left: -60, right: -60, top: h + 18, textAlign: "center" }}>{label}</Label> : null}
      {value !== undefined ? <Title size={76} style={{ position: "absolute", left: -60, right: -60, top: -100, textAlign: "center" }}>{value}</Title> : null}
    </div>
  );
};

/* ------------------------------------------------------------------ arrows & lines */

/** Glowing arrow drawn on between frames a and b along a straight or curved path. */
export const Arrow: React.FC<{ readonly d: string; readonly a: number; readonly b?: number; readonly color?: string; readonly width?: number; readonly head?: boolean }> = ({
  d,
  a,
  b,
  color = M.gold,
  width = 10,
  head = true,
}) => {
  const f = useCurrentFrame();
  const p = tw(f, a, b ?? a + 16, 0, 1, Easing.inOut(Easing.quad));
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible", filter: `drop-shadow(0 0 10px ${color})` }}>
      <defs>
        <marker id={`ah-${color.slice(1)}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={color} />
        </marker>
      </defs>
      <path
        d={d}
        stroke={color}
        strokeWidth={width}
        fill="none"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
        markerEnd={head && p > 0.98 ? `url(#ah-${color.slice(1)})` : undefined}
        opacity={p > 0 ? 1 : 0}
      />
    </svg>
  );
};

/** Line chart path that draws on (points in frame pixels). */
export const Line: React.FC<{ readonly pts: [number, number][]; readonly a: number; readonly b: number; readonly color: string; readonly width?: number; readonly dash?: boolean }> = ({
  pts,
  a,
  b,
  color,
  width = 9,
  dash = false,
}) => {
  const f = useCurrentFrame();
  const p = tw(f, a, b, 0, 1, Easing.inOut(Easing.quad));
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible", filter: `drop-shadow(0 0 12px ${color})` }}>
      <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={dash ? "0.012 0.012" : 1} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />
    </svg>
  );
};

/* ------------------------------------------------------------------ people */

/** The flat cartoon cast, recoloured for the night look. */
export const Person: React.FC<CharacterProps & { readonly x: number; readonly feetY: number; readonly w?: number; readonly glow?: boolean }> = ({ glow = false, ...p }) => (
  <CharTheme.Provider value={CHAR}>
    <div style={{ position: "absolute", inset: 0, filter: glow ? `drop-shadow(0 0 18px ${M.gold}66)` : "drop-shadow(0 22px 26px rgba(0,0,0,0.5))" }}>
      <FlatPerson {...p} />
    </div>
  </CharTheme.Provider>
);

/** People walking in from the side (dx px) starting at frame `at`. */
export const WalkIn: React.FC<{ readonly at: number; readonly dx?: number; readonly dur?: number; readonly children: (walking: boolean) => React.ReactNode }> = ({ at, dx = -700, dur = 34, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", inset: 0, translate: `${tw(f, at, at + dur, dx, 0, Easing.out(Easing.quad))}px 0px` }}>{children(f >= at && f < at + dur - 4)}</div>;
};
