// Building blocks for the Midnight style: backgrounds, pop-in text, tags,
// charts, bars and simple flat props. Every piece reads the local frame of its beat.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Character, type CharacterProps } from "../../shared/Character";
import { Sfx, type SfxName } from "../../shared/sfx";

export { Sfx };
import { C, sans, serif } from "../../shared/theme";
import { line, slam, tw } from "../../shared/common";

export { line, slam, tw };

/* ---------------------------------------------------------------- backgrounds */

export const PaperBg: React.FC = () => <AbsoluteFill style={{ backgroundColor: C.paper }} />;

/** Warm interior wall with floor and a soft window light beam. */
export const RoomBg: React.FC<{ readonly wall?: string; readonly floor?: string; readonly floorY?: number }> = ({
  wall = C.wall,
  floor = C.floor,
  floorY = 800,
}) => (
  <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <rect width={1920} height={1080} fill={wall} />
    <polygon points="140,0 520,0 1180,1080 700,1080" fill="#FFFFFF" opacity={0.2} />
    <rect y={floorY} width={1920} height={1080 - floorY} fill={floor} />
    <rect y={floorY - 14} width={1920} height={16} fill={C.woodDark} />
  </svg>
);

/** Outdoor: pale sky, distant skyline, ground. */
export const OutdoorBg: React.FC<{ readonly ground?: string; readonly skyline?: boolean }> = ({
  ground = "#C9B48C",
  skyline = false,
}) => (
  <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <rect width={1920} height={1080} fill={C.sky} />
    <ellipse cx={360} cy={170} rx={110} ry={34} fill="#FFFFFF" />
    <ellipse cx={1500} cy={130} rx={140} ry={38} fill="#FFFFFF" />
    {skyline
      ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
          <rect key={i} x={i * 165} y={520 - ((i * 97) % 220)} width={150} height={400} fill="#B9C7CC" />
        ))
      : null}
    <rect y={760} width={1920} height={320} fill={ground} />
  </svg>
);

/** Night city. `lightsOff` 0–1 switches windows off left to right. */
export const NightCityBg: React.FC<{ readonly lightsOff?: number }> = ({ lightsOff = 0 }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <rect width={1920} height={1080} fill="#1F2A44" />
    <circle cx={1650} cy={170} r={70} fill="#F4EEDF" />
    {Array.from({ length: 12 }, (_, i) => {
      const x = i * 165;
      const h = 380 + ((i * 113) % 260);
      const off = i / 12 < lightsOff;
      return (
        <g key={i}>
          <rect x={x} y={1080 - h} width={150} height={h} fill="#2E3A57" stroke="#141B2E" strokeWidth={4} />
          {Array.from({ length: Math.floor(h / 70) }, (_, r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={x + 18 + c * 44}
                y={1080 - h + 24 + r * 70}
                width={26}
                height={34}
                fill={off ? "#253049" : (r + c + i) % 3 === 0 ? "#3A4766" : "#F6D77A"}
              />
            )),
          )}
        </g>
      );
    })}
  </svg>
);

/* ---------------------------------------------------------------- people */

/** A character standing with feet at (x, feetY), `w` pixels wide. */
export const Person: React.FC<CharacterProps & { readonly x: number; readonly feetY: number; readonly w?: number; readonly dark?: boolean }> = ({
  x,
  feetY,
  w = 300,
  dark = false,
  ...look
}) => (
  <Character
    {...look}
    style={{
      position: "absolute",
      left: x - w / 2,
      top: feetY - (w * 420) / 220,
      width: w,
      filter: dark ? "brightness(0)" : undefined,
      ...look.style,
    }}
  />
);

/* ---------------------------------------------------------------- motion */

/** Slow camera push used by every beat. */
export const Push: React.FC<{ readonly d: number; readonly children: React.ReactNode; readonly amount?: number; readonly origin?: string }> = ({
  d,
  children,
  amount = 0.045,
  origin = "50% 45%",
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ scale: String(tw(frame, 0, d, 1, 1 + amount, (t) => t)), transformOrigin: origin }}>
      {children}
    </AbsoluteFill>
  );
};

/** Pops its children in at local frame `at` (scale overshoot). */
export const Pop: React.FC<{
  readonly at?: number;
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
  readonly hard?: boolean;
  /** Sound when it appears. Defaults: thud for hard slams, soft pop otherwise (none right at a cut). */
  readonly sfx?: SfxName | false;
}> = ({ at = 0, children, style, hard = false, sfx }) => {
  const frame = useCurrentFrame();
  const s = hard
    ? slam(frame, at)
    : interpolate(frame, [at, at + 7, at + 12], [0.6, 1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sound = sfx === undefined ? (hard ? "thud" : at >= 8 ? "pop" : false) : sfx;
  return (
    <>
      <div
        style={{
          position: "absolute",
          opacity: frame >= at - (hard ? 6 : 0) ? 1 : 0,
          scale: String(s),
          textAlign: style?.right !== undefined ? "center" : undefined,
          ...style,
        }}
      >
        {children}
      </div>
      {sound ? <Sfx at={hard ? at - 1 : at} name={sound} /> : null}
    </>
  );
};

/** Fades + slides children up at `at`. */
export const Rise: React.FC<{ readonly at?: number; readonly children: React.ReactNode; readonly style?: React.CSSProperties }> = ({
  at = 0,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        opacity: tw(frame, at, at + 10, 0, 1),
        translate: `0px ${tw(frame, at, at + 14, 40, 0)}px`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/* ---------------------------------------------------------------- text */

export const Big: React.FC<{ readonly children: React.ReactNode; readonly size?: number; readonly color?: string; readonly style?: React.CSSProperties }> = ({
  children,
  size = 110,
  color = C.ink,
  style,
}) => <div style={{ fontFamily: serif, fontSize: size, lineHeight: 1.05, color, textAlign: "center", whiteSpace: "nowrap", ...style }}>{children}</div>;

export const Caps: React.FC<{ readonly children: React.ReactNode; readonly size?: number; readonly color?: string; readonly style?: React.CSSProperties }> = ({
  children,
  size = 34,
  color = C.ink,
  style,
}) => <div style={{ fontFamily: sans, fontSize: size, letterSpacing: size * 0.16, color, whiteSpace: "nowrap", ...style }}>{children}</div>;

/** Black label with cream text, like a newspaper strap. */
export const Tag: React.FC<{ readonly children: React.ReactNode; readonly color?: string; readonly size?: number }> = ({
  children,
  color = C.ink,
  size = 34,
}) => (
  <div style={{ display: "inline-block", fontFamily: sans, fontSize: size, letterSpacing: 5, color: "#F4EEDF", background: color, padding: "8px 22px", whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Red rubber stamp (static; wrap in <Pop hard> to slam it in). */
export const StampText: React.FC<{ readonly children: React.ReactNode; readonly size?: number; readonly rotate?: number; readonly color?: string }> = ({
  children,
  size = 100,
  rotate = -8,
  color = C.red,
}) => (
  <div
    style={{
      fontFamily: serif,
      fontSize: size,
      lineHeight: 1,
      color,
      border: `${size * 0.08}px solid ${color}`,
      borderRadius: size * 0.12,
      padding: `${size * 0.12}px ${size * 0.28}px`,
      rotate: `${rotate}deg`,
      whiteSpace: "nowrap",
      mixBlendMode: "multiply",
    }}
  >
    {children}
  </div>
);

/** Cream card with a border, used for documents, quotes, headlines. */
export const Card: React.FC<{ readonly children: React.ReactNode; readonly width?: number; readonly style?: React.CSSProperties }> = ({
  children,
  width = 900,
  style,
}) => (
  <div
    style={{
      width,
      background: "#FBF7EE",
      border: `5px solid ${C.ink}`,
      boxShadow: "14px 16px 0 rgba(28,28,28,0.18)",
      padding: "36px 44px",
      fontFamily: serif,
      color: C.ink,
      ...style,
    }}
  >
    {children}
  </div>
);

/* ---------------------------------------------------------------- charts */

/** Line chart whose stroke draws on between `from` and `to` (local frames). */
export const DrawLine: React.FC<{
  readonly d: string;
  readonly from: number;
  readonly to: number;
  readonly color?: string;
  readonly width?: number;
}> = ({ d, from, to, color = C.green, width = 10 }) => {
  const frame = useCurrentFrame();
  return (
    <path
      d={d}
      stroke={color}
      strokeWidth={width}
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={tw(frame, from, to, 1, 0, Easing.inOut(Easing.quad))}
    />
  );
};

/** Paper chart frame with axes. Children are drawn in the same 1920×1080 space. */
export const ChartFrame: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly title?: string;
  readonly children?: React.ReactNode;
}> = ({ x, y, w, h, title, children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <rect x={x} y={y} width={w} height={h} fill="#FBF7EE" {...line} />
    <path d={`M${x + 60} ${y + h - 50} H${x + w - 40} M${x + 60} ${y + h - 50} V${y + 50}`} stroke={C.ink} strokeWidth={4} fill="none" />
    {title ? (
      <text x={x + 80} y={y + 60} fontFamily={sans} fontSize={30} letterSpacing={5} fill={C.ink}>
        {title}
      </text>
    ) : null}
    {children}
  </svg>
);

/** Vertical bar that grows from the baseline. */
export const GrowBar: React.FC<{
  readonly x: number;
  readonly base: number;
  readonly w: number;
  readonly h: number;
  readonly at: number;
  readonly color: string;
  readonly label?: string;
  readonly value?: string;
}> = ({ x, base, w, h, at, color, label, value }) => {
  const frame = useCurrentFrame();
  const k = tw(frame, at, at + 22, 0, 1, Easing.out(Easing.cubic));
  return (
    <>
      <div style={{ position: "absolute", left: x, top: base - h * k, width: w, height: h * k, background: color, border: `4px solid ${C.ink}`, boxSizing: "border-box" }} />
      {value ? (
        <div style={{ position: "absolute", left: x - 60, width: w + 120, top: base - h * k - 80, textAlign: "center", fontFamily: serif, fontSize: 60, color: C.ink, opacity: k }}>
          {value}
        </div>
      ) : null}
      {label ? (
        <div style={{ position: "absolute", left: x - 100, width: w + 200, top: base + 18, textAlign: "center", fontFamily: sans, fontSize: 28, letterSpacing: 3, color: C.ink, opacity: k }}>
          {label}
        </div>
      ) : null}
    </>
  );
};

/* ---------------------------------------------------------------- props (SVG, own 0..W coordinate box) */

type P = { readonly x: number; readonly y: number; readonly s?: number; readonly children?: React.ReactNode };

/** Positions an SVG prop drawn in its own local box. */
export const Prop: React.FC<P & { readonly w: number; readonly h: number }> = ({ x, y, s = 1, w, h, children }) => (
  <svg viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: x, top: y, width: w * s, height: h * s, overflow: "visible" }}>
    {children}
  </svg>
);

export const Coin: React.FC<{ readonly cx: number; readonly cy: number; readonly r?: number }> = ({ cx, cy, r = 22 }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#E8C25A" stroke={C.ink} strokeWidth={4} />
    <text x={cx} y={cy + r * 0.38} textAnchor="middle" fontFamily={serif} fontSize={r * 1.1} fill="#8A6A1E">
      $
    </text>
  </g>
);

/** Glass jar with a coin fill level 0–1 (can exceed 1 to overflow). */
export const Jar: React.FC<P & { readonly level: number; readonly label?: string; readonly locked?: boolean }> = ({
  x,
  y,
  s = 1,
  level,
  label,
  locked = false,
}) => {
  const fill = Math.min(level, 1);
  return (
    <Prop x={x} y={y} s={s} w={240} h={320}>
      <rect x={30} y={10} width={180} height={30} rx={8} fill="#9C958C" {...line} strokeWidth={4} />
      <path d="M36 40 H204 V290 Q204 308 186 308 H54 Q36 308 36 290 Z" fill="#E4F2F3" fillOpacity={0.7} {...line} strokeWidth={4} />
      <rect x={44} y={300 - 250 * fill} width={152} height={250 * fill} fill="#E8C25A" />
      {level > 1
        ? [0, 1, 2, 3, 4].map((i) => <Coin key={i} cx={60 + i * 34} cy={30 - (i % 2) * 22 - (level - 1) * 40} r={20} />)
        : null}
      <path d="M36 40 H204 V290 Q204 308 186 308 H54 Q36 308 36 290 Z" fill="none" {...line} strokeWidth={4} />
      {label ? (
        <text x={120} y={200} textAnchor="middle" fontFamily={sans} fontSize={30} letterSpacing={3} fill={C.ink}>
          {label}
        </text>
      ) : null}
      {locked ? (
        <g>
          <path d="M96 40 V18 Q120 -10 144 18 V40" fill="none" stroke={C.ink} strokeWidth={8} />
          <rect x={84} y={34} width={72} height={58} rx={8} fill="#D4A43A" {...line} strokeWidth={4} />
        </g>
      ) : null}
    </Prop>
  );
};

/** Paper contract / document with lines and an optional heading. */
export const Doc: React.FC<P & { readonly title?: string; readonly rotate?: number; readonly w?: number; readonly h?: number }> = ({
  x,
  y,
  s = 1,
  title,
  rotate = 0,
  w = 260,
  h = 340,
}) => (
  <div style={{ position: "absolute", left: x, top: y, rotate: `${rotate}deg`, scale: String(s), transformOrigin: "0 0" }}>
    <div style={{ width: w, height: h, background: "#FBF7EE", border: `4px solid ${C.ink}`, padding: 22, boxSizing: "border-box" }}>
      {title ? <div style={{ fontFamily: serif, fontSize: 34, color: C.ink, textAlign: "center", marginBottom: 14, lineHeight: 1.05 }}>{title}</div> : null}
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} style={{ height: 6, background: "#B9B2A5", margin: "14px 0", width: `${88 - ((i * 17) % 30)}%` }} />
      ))}
    </div>
  </div>
);

export const Building: React.FC<P & { readonly label?: string; readonly flame?: boolean }> = ({ x, y, s = 1, label, flame }) => (
  <Prop x={x} y={y} s={s} w={420} h={420}>
    <polygon points="20,140 210,40 400,140" fill={C.stone} {...line} />
    <rect x={40} y={140} width={340} height={250} fill={C.stone} {...line} />
    {[80, 160, 240, 320].map((cx) => (
      <rect key={cx} x={cx - 14} y={170} width={28} height={190} fill={C.stoneShade} {...line} strokeWidth={3} />
    ))}
    <rect x={20} y={388} width={380} height={26} fill={C.stoneShade} {...line} />
    {label ? (
      <text x={210} y={126} textAnchor="middle" fontFamily={serif} fontSize={34} fill={C.ink}>
        {label}
      </text>
    ) : null}
    {flame ? <path d="M210 40 C170 -10 205 -40 200 -80 C240 -40 260 -10 210 40 Z" fill="#F08A24" {...line} strokeWidth={4} /> : null}
  </Prop>
);

export const Pipe: React.FC<P> = ({ x, y, s = 1 }) => (
  <Prop x={x} y={y} s={s} w={300} h={160}>
    <rect x={10} y={50} width={280} height={60} fill="#9AA3A8" {...line} />
    {[60, 150, 240].map((cx) => (
      <rect key={cx} x={cx - 14} y={38} width={28} height={84} rx={4} fill="#7E878C" {...line} strokeWidth={4} />
    ))}
  </Prop>
);

export const Flame: React.FC<P> = ({ x, y, s = 1 }) => (
  <Prop x={x} y={y} s={s} w={160} h={200}>
    <path d="M80 190 C10 170 20 90 70 40 C70 90 100 90 95 10 C160 60 170 160 80 190 Z" fill="#F08A24" {...line} />
    <path d="M80 182 C50 170 52 130 78 104 C82 130 100 136 96 120 C120 146 112 176 80 182 Z" fill="#FBD24E" stroke="none" />
  </Prop>
);

export const DollarSign: React.FC<P> = ({ x, y, s = 1 }) => (
  <Prop x={x} y={y} s={s} w={200} h={200}>
    <circle cx={100} cy={100} r={90} fill="#8FD18A" {...line} />
    <text x={100} y={140} textAnchor="middle" fontFamily={serif} fontSize={120} fill={C.ink}>
      $
    </text>
  </Prop>
);

export const Arrow: React.FC<P & { readonly len?: number }> = ({ x, y, s = 1, len = 140 }) => (
  <Prop x={x} y={y} s={s} w={len} h={60}>
    <path d={`M6 30 H${len - 30} M${len - 46} 10 L${len - 10} 30 L${len - 46} 50`} {...line} strokeWidth={8} fill="none" />
  </Prop>
);

/** Old desktop computer; children render on the screen (HTML). */
export const Computer: React.FC<{ readonly x: number; readonly y: number; readonly children?: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 760 }}>
    <div style={{ background: "#D8D2C2", border: `6px solid ${C.ink}`, borderRadius: 22, padding: 34 }}>
      <div style={{ height: 420, background: "#13324A", border: `5px solid ${C.ink}`, borderRadius: 10, overflow: "hidden", position: "relative" }}>
        {children}
      </div>
    </div>
    <div style={{ width: 200, height: 70, margin: "0 auto", background: "#C4BDAA", borderLeft: `6px solid ${C.ink}`, borderRight: `6px solid ${C.ink}` }} />
    <div style={{ width: 420, height: 30, margin: "0 auto", background: "#C4BDAA", border: `6px solid ${C.ink}`, borderRadius: 8 }} />
  </div>
);

export const Desk: React.FC<{ readonly y?: number; readonly x?: number; readonly w?: number }> = ({ y = 690, x = 120, w = 1680 }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <rect x={x} y={y} width={w} height={56} fill={C.wood} {...line} />
    <rect x={x + 40} y={y + 54} width={w - 80} height={1080 - y} fill={C.woodDark} {...line} />
  </svg>
);

/** Capitol-style dome (generic government building). */
export const Dome: React.FC<P> = ({ x, y, s = 1 }) => (
  <Prop x={x} y={y} s={s} w={520} h={420}>
    <rect x={250} y={10} width={20} height={60} fill={C.stone} {...line} strokeWidth={3} />
    <path d="M130 200 Q130 60 260 60 Q390 60 390 200 Z" fill={C.stone} {...line} />
    <rect x={150} y={200} width={220} height={40} fill={C.stoneShade} {...line} />
    <rect x={20} y={240} width={480} height={160} fill={C.stone} {...line} />
    {[70, 140, 210, 280, 350, 420].map((cx) => (
      <rect key={cx} x={cx} y={262} width={24} height={120} fill={C.stoneShade} {...line} strokeWidth={3} />
    ))}
  </Prop>
);
