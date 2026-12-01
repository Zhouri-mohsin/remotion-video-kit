// Animated pieces for the sketch style: entrances, study pages, crowds, numbers and small drawn props.
// Drawings are SVG in 1920×1080 page coordinates; everything enters on frame `at`.
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { Heart, INK, MUTED, PAPER, Person, SAGE, SAGE_D, SAND, skSans, skSerif, SLATE, SLATE_D, STONE, TERRA, TERRA_D } from "./kit";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const tw = (f: number, a: number, b: number, from: number, to: number, easing: (t: number) => number = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, b], [from, to], { ...CLAMP, easing });
const backOut = Easing.out(Easing.back(1.8));
const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** The two people in most scenes. */
export const HER = { shirt: TERRA, hair: "long" as const };
export const HIM = { shirt: SLATE, pants: "#5F6B70" };

/** SVG entrance around the point (x, y): pop (scale up), up (rise), drop (fall and bounce), fade. `out` fades it away. */
export const In: React.FC<{ readonly at: number; readonly x?: number; readonly y?: number; readonly kind?: "pop" | "up" | "drop" | "fade"; readonly out?: number; readonly children: React.ReactNode }> = ({ at, x = 960, y = 540, kind = "pop", out, children }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out + 8)) return null;
  const op = Math.min(tw(f, at, at + 5, 0, 1), out !== undefined ? tw(f, out, out + 8, 1, 0) : 1);
  const s = kind === "pop" ? tw(f, at, at + 12, 0.3, 1, backOut) : 1;
  const dy = kind === "up" ? tw(f, at, at + 12, 50, 0) : kind === "drop" ? tw(f, at, at + 20, -420, 0, Easing.bounce) : 0;
  return (
    <g opacity={op} transform={`translate(${x} ${y + dy}) scale(${s}) translate(${-x} ${-y})`}>
      {children}
    </g>
  );
};

/** HTML entrance (for text blocks). */
export const HIn: React.FC<{ readonly at: number; readonly out?: number; readonly children: React.ReactNode }> = ({ at, out, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const op = Math.min(tw(f, at, at + 6, 0, 1), out !== undefined ? tw(f, out, out + 8, 1, 0) : 1);
  return <div style={{ position: "absolute", inset: 0, opacity: op, translate: `0 ${tw(f, at, at + 10, 26, 0)}px` }}>{children}</div>;
};

/** A path that draws itself from `at` over `len` frames. */
export const DrawOn: React.FC<{ readonly at: number; readonly len?: number; readonly d: string; readonly color?: string; readonly width?: number; readonly fill?: string; readonly dash?: boolean }> = ({ at, len = 14, d, color = INK, width = 3.5, fill = "none" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <path d={d} fill={fill} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={tw(f, at, at + len, 1, 0)} />;
};

/** Big serif figure with a label, optionally counting up. */
export const Num: React.FC<{ readonly at: number; readonly x: number; readonly y: number; readonly size?: number; readonly label?: string; readonly count?: number; readonly prefix?: string; readonly color?: string; readonly children?: React.ReactNode }> = ({ at, x, y, size = 170, label, count, prefix = "", color = SAGE_D, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const n = count !== undefined ? Math.round(tw(f, at, at + 26, 0, count)).toLocaleString("en-US") : null;
  return (
    <div style={{ position: "absolute", left: x - 400, width: 800, top: y - size * 0.62, textAlign: "center", opacity: tw(f, at, at + 5, 0, 1), scale: String(tw(f, at, at + 12, 0.6, 1, backOut)) }}>
      <div style={{ fontFamily: skSerif, fontWeight: 700, fontSize: size, lineHeight: 1, color }}>
        {prefix}
        {n ?? children}
      </div>
      {label ? (
        <div dir="rtl" style={{ fontFamily: skSans, fontWeight: 700, fontSize: Math.max(34, size * 0.24), color: MUTED, marginTop: 10 }}>
          {label}
        </div>
      ) : null}
    </div>
  );
};

/** Arabic text drawn in the SVG. */
export const T: React.FC<{ readonly x: number; readonly y: number; readonly size?: number; readonly color?: string; readonly weight?: number; readonly anchor?: "start" | "middle" | "end"; readonly children: React.ReactNode }> = ({ x, y, size = 40, color = INK, weight = 700, anchor = "middle", children }) => (
  <text x={x} y={y} textAnchor={anchor} direction="rtl" fontFamily={skSans} fontWeight={weight} fontSize={size} fill={color}>
    {children}
  </text>
);

/** A recreated journal page: real journal, title, authors and year, with grey body lines. */
export const StudySheet: React.FC<{ readonly at: number; readonly x: number; readonly y: number; readonly rotate?: number; readonly journal: string; readonly title: string[]; readonly authors: string; readonly year: number; readonly mark?: number }> = ({ at, x, y, rotate = -3, journal, title, authors, year, mark }) => {
  const f = useCurrentFrame();
  const longest = Math.max(...title.map((t) => t.length));
  const size = Math.min(58, Math.floor(820 / longest));
  const lh = size * 1.12;
  const top = -170;
  const authorsY = top + title.length * lh + 22;
  return (
    <In at={at} x={x} y={y} kind="up">
      <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
        <rect x={-250} y={-330} width={520} height={680} fill={INK} opacity={0.12} />
        <rect x={-262} y={-342} width={520} height={680} fill="#F7F1E2" stroke={INK} strokeWidth={3} />
        <rect x={150} y={-342} width={108} height={680} fill="url(#hatch)" />
        <text x={-220} y={-280} fontFamily={skSans} fontWeight={700} fontSize={18} fill={MUTED} letterSpacing={1.5}>
          {journal.toUpperCase()}
        </text>
        <text x={-220} y={-254} fontFamily={skSans} fontWeight={700} fontSize={18} fill={MUTED} letterSpacing={1.5}>
          {year}
        </text>
        <line x1={-220} y1={-234} x2={210} y2={-234} stroke={INK} strokeWidth={2} />
        {title.map((t, i) => (
          <g key={i}>
            {mark !== undefined ? (
              <rect x={-224} y={top + i * lh - size * 0.36} width={tw(f, mark + i * 4, mark + i * 4 + 8, 0, t.length * size * 0.52)} height={size * 0.38} fill={TERRA} opacity={0.5} />
            ) : null}
            <text x={-220} y={top + i * lh} fontFamily={skSerif} fontWeight={700} fontSize={size} fill={INK}>
              {t}
            </text>
          </g>
        ))}
        <text x={-220} y={authorsY} fontFamily={skSans} fontWeight={500} fontSize={Math.min(22, Math.floor(860 / authors.length))} fill={INK}>
          {authors}
        </text>
        {Array.from({ length: Math.max(3, Math.floor((300 - authorsY) / 30)) }, (_, i) => (
          <rect key={i} x={-220} y={authorsY + 34 + i * 30} width={i % 4 === 3 ? 260 : 410} height={11} rx={5} fill={STONE} opacity={0.7} />
        ))}
      </g>
    </In>
  );
};

/** A grid of small people popping in one after another. */
export const Crowd: React.FC<{ readonly at: number; readonly x: number; readonly y: number; readonly count: number; readonly cols: number; readonly s?: number; readonly gx?: number; readonly gy?: number; readonly women?: boolean; readonly every?: number }> = ({ at, x, y, count, cols, s = 0.3, gx = 52, gy = 104, women, every = 0.6 }) => {
  const colors = [TERRA, SAND, SLATE, SAGE, "#D9B79A"];
  const rows = Math.ceil(count / cols);
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const px = x - ((cols - 1) * gx) / 2 + c * gx;
        const py = y - (rows - 1 - r) * gy;
        return (
          <In key={i} at={at + Math.round(i * every)} x={px} y={py} kind="pop">
            <Person x={px} y={py} s={s} shirt={colors[(i * 7) % 5]} hair={women || i % 2 ? "long" : "short"} />
          </In>
        );
      })}
    </>
  );
};

/** A paper tile with a drawn icon (children, centred on (x, y - 30)) and a label under it. */
export const Tile: React.FC<{ readonly at: number; readonly x: number; readonly y: number; readonly w?: number; readonly h?: number; readonly n?: number; readonly label: string; readonly sub?: string; readonly children?: React.ReactNode }> = ({ at, x, y, w = 420, h = 440, n, label, sub, children }) => (
  <In at={at} x={x} y={y} kind="pop">
    <rect x={x - w / 2 + 10} y={y - h / 2 + 12} width={w} height={h} rx={22} fill={INK} opacity={0.1} />
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={22} fill="#F7F1E2" {...line} />
    {children}
    <T x={x} y={y + h / 2 - (sub ? 92 : 50)} size={label.length > 14 ? 36 : 44}>
      {label}
    </T>
    {sub ? (
      <T x={x} y={y + h / 2 - 42} size={30} color={MUTED} weight={500}>
        {sub}
      </T>
    ) : null}
    {n !== undefined ? <Badge x={x + w / 2 - 34} y={y - h / 2 + 34} n={n} /> : null}
  </In>
);

export const Badge: React.FC<{ readonly x: number; readonly y: number; readonly n: number | string; readonly r?: number }> = ({ x, y, n, r = 26 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={PAPER} stroke={TERRA_D} strokeWidth={3} />
    <text x={x} y={y + r * 0.4} textAnchor="middle" fontFamily={skSerif} fontWeight={700} fontSize={r * 1.15} fill={TERRA_D}>
      {n}
    </text>
  </g>
);

/** Speech bubble that pops in. */
export const Say: React.FC<{ readonly at: number; readonly x: number; readonly y: number; readonly tx: number; readonly ty?: number; readonly text: string; readonly size?: number; readonly fill?: string; readonly color?: string; readonly out?: number; readonly crossed?: number }> = ({ at, x, y, tx, ty, text, size = 46, fill = "#F8F3E6", color = INK, out, crossed }) => {
  const w = Math.max(170, text.length * size * 0.5 + 90);
  const h = size * 2.1;
  const bx = tx < x ? x - w / 5 : x + w / 5;
  const by = y + h / 2 - 4;
  const px = bx + Math.sign(tx - bx) * Math.min(Math.abs(tx - bx), 44);
  const py = by + Math.min(56, Math.max(30, (ty ?? by + 60) - by));
  return (
    <In at={at} x={x} y={y + h / 2} out={out}>
      <g {...line}>
        <path d={`M ${bx - 26} ${by} L ${px} ${py} L ${bx + 26} ${by} Z`} fill={fill} />
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2.4} fill={fill} />
        <rect x={bx - 24} y={by - 3} width={48} height={10} fill={fill} stroke="none" />
      </g>
      <T x={x} y={y + size * 0.36} size={size} color={color}>
        {text}
      </T>
      {crossed !== undefined ? (
        <>
          <DrawOn at={crossed} len={8} d={`M ${x - w / 2 + 20} ${y - h / 2 + 10} L ${x + w / 2 - 20} ${y + h / 2 - 10}`} color={TERRA_D} width={9} />
          <DrawOn at={crossed + 4} len={8} d={`M ${x + w / 2 - 20} ${y - h / 2 + 10} L ${x - w / 2 + 20} ${y + h / 2 - 10}`} color={TERRA_D} width={9} />
        </>
      ) : null}
    </In>
  );
};

/** Thought cloud with a word or sign inside. */
export const Thought: React.FC<{ readonly at: number; readonly x: number; readonly y: number; readonly tx: number; readonly ty: number; readonly text: string; readonly size?: number; readonly dashed?: boolean }> = ({ at, x, y, tx, ty, text, size = 64, dashed }) => (
  <In at={at} x={x} y={y}>
    <g {...line} fill="#F8F3E6" strokeDasharray={dashed ? "10 9" : undefined}>
      <circle cx={tx + (x - tx) * 0.25} cy={ty + (y - ty) * 0.25} r={9} />
      <circle cx={tx + (x - tx) * 0.5} cy={ty + (y - ty) * 0.5} r={15} />
      <path d={`M ${x - 110} ${y + 20} a 50 50 0 0 1 40 -80 a 60 60 0 0 1 100 -10 a 50 50 0 0 1 80 50 a 45 45 0 0 1 -20 85 l -170 0 a 45 45 0 0 1 -30 -45 Z`} />
    </g>
    <T x={x + 5} y={y + 10 + size * 0.3} size={size} color={dashed ? MUTED : INK}>
      {text}
    </T>
  </In>
);

/** A phone with messages popping in at their own frames. */
export const Phone: React.FC<{ readonly at: number; readonly x: number; readonly y: number; readonly rotate?: number; readonly s?: number; readonly msgs: readonly { readonly at: number; readonly text: string; readonly mine?: boolean }[]; readonly badge?: number }> = ({ at, x, y, rotate = -5, s = 1, msgs, badge }) => {
  const f = useCurrentFrame();
  return (
    <In at={at} x={x} y={y} kind="up">
      <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} strokeLinejoin="round">
        <rect x={-180} y={-345} width={360} height={690} rx={48} fill="#80918F" stroke={INK} strokeWidth={4} />
        <rect x={-158} y={-318} width={316} height={636} rx={32} fill="#F6F1E4" stroke={INK} strokeWidth={3} />
        <rect x={-46} y={-306} width={92} height={18} rx={9} fill={INK} />
        {msgs.map((m, i) => {
          if (f < m.at) return null;
          const w = Math.min(280, m.text.length * 17 + 50);
          const my = -262 + i * 80;
          const sc = tw(f, m.at, m.at + 9, 0.4, 1, backOut);
          const cx = m.mine ? 130 - w / 2 : -130 + w / 2;
          return (
            <g key={i} transform={`translate(${cx} ${my + 32}) scale(${sc}) translate(${-cx} ${-my - 32})`}>
              <rect x={cx - w / 2} y={my} width={w} height={64} rx={26} fill={m.mine ? SAGE : "#FFFFFF"} stroke={INK} strokeWidth={2.5} />
              <text x={cx} y={my + 43} textAnchor="middle" direction="rtl" fontFamily={skSans} fontWeight={700} fontSize={30} fill={INK}>
                {m.text}
              </text>
            </g>
          );
        })}
        {badge !== undefined && f >= badge ? (
          <g transform={`translate(168 -330) scale(${tw(f, badge, badge + 10, 0.3, 1, backOut)})`}>
            <circle r={50} fill={TERRA_D} stroke={INK} strokeWidth={3.5} />
            <text y={14} textAnchor="middle" fontFamily={skSerif} fontWeight={700} fontSize={38} fill="#FFF6EA">
              99+
            </text>
          </g>
        ) : null}
      </g>
    </In>
  );
};

/** Hearts drifting upwards, a new one every `every` frames from `at`. */
export const HeartRain: React.FC<{ readonly at: number; readonly spots: readonly (readonly [number, number, number])[]; readonly every?: number }> = ({ at, spots, every = 5 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {spots.map(([x, y, s], i) => {
        const a = at + i * every;
        if (f < a) return null;
        const drift = (f - a) * 0.5;
        return <Heart key={i} x={x} y={y - drift} s={s * tw(f, a, a + 10, 0.3, 1, backOut)} rotate={((i * 37) % 30) - 15} fill={i % 2 ? TERRA : "#E2A58B"} />;
      })}
    </>
  );
};

/** Wooden puppet cross with strings to the given points; it sways gently. */
export const Puppet: React.FC<{ readonly x: number; readonly y: number; readonly to: readonly (readonly [number, number])[]; readonly sway?: number }> = ({ x, y, to, sway = 4 }) => {
  const f = useCurrentFrame();
  const r = Math.sin(f / 14) * sway;
  const rad = (r * Math.PI) / 180;
  const ends = [-150, -60, 60, 150].map((dx) => [x + dx * Math.cos(rad), y + dx * Math.sin(rad)] as const);
  return (
    <g>
      {to.map(([tx, ty], i) => {
        const [ex, ey] = ends[Math.min(ends.length - 1, Math.round((i / Math.max(1, to.length - 1)) * (ends.length - 1)))];
        return <line key={i} x1={ex} y1={ey} x2={tx} y2={ty} stroke={MUTED} strokeWidth={2.5} />;
      })}
      <g transform={`rotate(${r} ${x} ${y})`} {...line}>
        <rect x={x - 170} y={y - 14} width={340} height={28} rx={8} fill="#B98A62" />
        <rect x={x - 14} y={y - 90} width={28} height={180} rx={8} fill="#A9784F" />
        <rect x={x - 170} y={y - 14} width={340} height={28} rx={8} fill="url(#hatch)" stroke="none" />
      </g>
    </g>
  );
};

/** Heavy stone with a word on it. */
export const Stone: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly label: string }> = ({ x, y, s = 1, label }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -110 40 C -130 -20 -90 -80 -20 -86 C 60 -94 120 -50 116 10 C 112 60 60 78 -10 76 C -70 74 -100 66 -110 40 Z" fill="#9C9486" {...line} strokeWidth={3 / s} />
    <path d="M 30 -70 C 90 -60 110 -20 104 20 L 60 40 Z" fill="url(#hatch)" />
    <T x={0} y={14} size={52} color="#F7F1E2">
      {label}
    </T>
  </g>
);

/** Fishing hook hanging from the top, a heart as bait. */
export const Hook: React.FC<{ readonly x: number; readonly y: number }> = ({ x, y }) => (
  <g>
    <line x1={x} y1={52} x2={x} y2={y - 60} stroke={MUTED} strokeWidth={3} />
    <path d={`M ${x} ${y - 60} L ${x} ${y + 40} A 46 46 0 0 1 ${x - 92} ${y + 40} L ${x - 92} ${y + 10} L ${x - 76} ${y + 28}`} fill="none" stroke="#6B6B6B" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    <Heart x={x - 44} y={y + 70} s={0.9} />
  </g>
);

/** A small plant whose stem grows with p (0–1); a heart blooms at the end. */
export const Plant: React.FC<{ readonly x: number; readonly y: number; readonly p: number }> = ({ x, y, p }) => {
  const h = 40 + p * 260;
  return (
    <g>
      <path d={`M ${x} ${y - 70} C ${x - 20} ${y - 70 - h * 0.4} ${x + 20} ${y - 70 - h * 0.7} ${x} ${y - 70 - h}`} fill="none" stroke={SAGE_D} strokeWidth={7} strokeLinecap="round" />
      {p > 0.3 ? <path d={`M ${x} ${y - 70 - h * 0.45} q -60 -20 -80 -60 q 60 0 80 60 Z`} fill={SAGE} {...line} /> : null}
      {p > 0.55 ? <path d={`M ${x} ${y - 70 - h * 0.65} q 60 -20 80 -60 q -60 0 -80 60 Z`} fill={SAGE} {...line} /> : null}
      {p > 0.85 ? <Heart x={x} y={y - 90 - h} s={0.5 + (p - 0.85) * 2} /> : null}
      <path d={`M ${x - 80} ${y - 80} L ${x + 80} ${y - 80} L ${x + 62} ${y} L ${x - 62} ${y} Z`} fill={TERRA} {...line} />
      <rect x={x - 90} y={y - 96} width={180} height={24} rx={6} fill="#C27A5D" {...line} />
    </g>
  );
};

/** A sine line drawn up to p, with a heart riding at its tip. Peaks are "heaven", troughs "hell". */
export const Wave: React.FC<{ readonly x0: number; readonly x1: number; readonly y: number; readonly amp: number; readonly n: number; readonly p: number; readonly rider?: boolean }> = ({ x0, x1, y, amp, n, p, rider = true }) => {
  const pts: string[] = [];
  const steps = 160;
  const yAt = (t: number) => y - amp * Math.sin(t * Math.PI * 2 * n);
  for (let i = 0; i <= steps * p; i++) {
    const t = i / steps;
    pts.push(`${(x0 + (x1 - x0) * t).toFixed(1)},${yAt(t).toFixed(1)}`);
  }
  const tx = x0 + (x1 - x0) * p;
  return (
    <g>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={MUTED} strokeWidth={2} strokeDasharray="8 10" />
      {pts.length > 1 ? <polyline points={pts.join(" ")} fill="none" stroke={TERRA_D} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /> : null}
      {rider && p > 0 ? <Heart x={tx} y={yAt(p) - 4} s={0.42} /> : null}
    </g>
  );
};

export const Sun: React.FC<{ readonly x: number; readonly y: number; readonly s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...line}>
    {Array.from({ length: 8 }, (_, i) => (
      <line key={i} x1={0} y1={-46} x2={0} y2={-64} transform={`rotate(${i * 45})`} stroke="#C9A24A" strokeWidth={5} />
    ))}
    <circle r={36} fill="#E9C46A" />
  </g>
);

export const Storm: React.FC<{ readonly x: number; readonly y: number; readonly s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...line}>
    <path d="M -10 20 L -26 54 L -6 50 L -18 84" fill="none" stroke="#C9A24A" strokeWidth={5} />
    <path d="M -70 20 a 30 30 0 0 1 10 -50 a 40 40 0 0 1 70 -14 a 34 34 0 0 1 56 30 a 26 26 0 0 1 -6 34 Z" fill="#8B8E8E" />
  </g>
);

/** Balance scale tilted by `tilt` degrees (positive = right side down). */
export const Scale: React.FC<{ readonly x: number; readonly y: number; readonly tilt: number; readonly s?: number }> = ({ x, y, tilt, s = 1 }) => {
  const r = (tilt * Math.PI) / 180;
  const end = (d: number) => [x + d * Math.cos(r) * s, y + d * Math.sin(r) * s] as const;
  const pan = ([px, py]: readonly [number, number], big: boolean) => (
    <g {...line}>
      <line x1={px} y1={py} x2={px - 50 * s} y2={py + 90 * s} />
      <line x1={px} y1={py} x2={px + 50 * s} y2={py + 90 * s} />
      <path d={`M ${px - 70 * s} ${py + 90 * s} Q ${px} ${py + 130 * s} ${px + 70 * s} ${py + 90 * s} Z`} fill={big ? SLATE : TERRA} />
      {big ? <rect x={px - 34 * s} y={py + 40 * s} width={68 * s} height={50 * s} rx={8} fill={SLATE_D} /> : <Heart x={px} y={py + 74 * s} s={0.32 * s} />}
    </g>
  );
  return (
    <g>
      <path d={`M ${x - 70 * s} ${y + 260 * s} L ${x + 70 * s} ${y + 260 * s} L ${x} ${y + 220 * s} Z`} fill={SAND} {...line} />
      <rect x={x - 8 * s} y={y} width={16 * s} height={225 * s} fill="#B98A62" {...line} />
      <line x1={end(-190)[0]} y1={end(-190)[1]} x2={end(190)[0]} y2={end(190)[1]} stroke={INK} strokeWidth={10 * s} strokeLinecap="round" />
      <circle cx={x} cy={y} r={14 * s} fill={TERRA_D} {...line} />
      {pan(end(-190), false)}
      {pan(end(190), true)}
    </g>
  );
};

/** Chain of links from (x1, y) to (x2, y), drawn link by link up to p. */
export const Chain: React.FC<{ readonly x1: number; readonly x2: number; readonly y: number; readonly p?: number; readonly size?: number }> = ({ x1, x2, y, p = 1, size = 34 }) => {
  const n = Math.floor(Math.abs(x2 - x1) / (size * 1.25));
  const shown = Math.round(n * p);
  return (
    <g fill="none" strokeLinecap="round">
      {Array.from({ length: shown }, (_, i) => {
        const cx = x1 + ((x2 - x1) * (i + 0.5)) / n;
        return i % 2 ? (
          <rect key={i} x={cx - size * 0.75} y={y - 6} width={size * 1.5} height={12} rx={6} stroke="#6B6B6B" strokeWidth={7} />
        ) : (
          <ellipse key={i} cx={cx} cy={y} rx={size * 0.8} ry={size * 0.5} stroke="#7D7D7D" strokeWidth={8} />
        );
      })}
    </g>
  );
};

/** Old gas lamp; `glow` 0–1 sets the flame. */
export const Lamp: React.FC<{ readonly x: number; readonly y: number; readonly glow: number; readonly s?: number }> = ({ x, y, glow, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...line}>
    <circle cx={0} cy={-40} r={150} fill="#F1C76B" opacity={0.28 * glow} stroke="none" />
    <path d="M -40 -200 L 40 -200 L 26 -230 L -26 -230 Z" fill="#5E5A52" />
    <line x1={0} y1={-260} x2={0} y2={-230} />
    <circle cx={0} cy={-268} r={10} fill="none" />
    <path d="M -60 -200 L 60 -200 L 44 80 L -44 80 Z" fill="#F4EBD3" />
    <path d="M -60 -200 L 60 -200 L 44 80 L -44 80 Z" fill="url(#hatch)" stroke="none" opacity={0.6} />
    <ellipse cx={0} cy={-40} rx={18 + 6 * glow} ry={40 + 12 * glow} fill="#E8A13E" opacity={0.25 + 0.75 * glow} stroke="none" />
    <ellipse cx={0} cy={-30} rx={8} ry={20} fill="#FFF1C2" opacity={glow} stroke="none" />
    <rect x={-60} y={80} width={120} height={36} rx={6} fill="#5E5A52" />
    <rect x={-14} y={116} width={28} height={140} fill="#5E5A52" />
  </g>
);

/** Notebook with lines written up to p, and a pen at the current line. */
export const Notebook: React.FC<{ readonly x: number; readonly y: number; readonly p: number }> = ({ x, y, p }) => {
  const lines = 7;
  const done = p * lines;
  const cur = Math.min(lines - 1, Math.floor(done));
  const penX = x + 150 - 300 * Math.min(1, done - cur);
  return (
    <g>
      <rect x={x - 200 + 10} y={y - 250 + 12} width={400} height={500} rx={14} fill={INK} opacity={0.1} />
      <rect x={x - 200} y={y - 250} width={400} height={500} rx={14} fill="#F7F1E2" {...line} />
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={x - 150 + i * 60} cy={y - 250} r={12} fill={PAPER} {...line} />
      ))}
      {Array.from({ length: lines }, (_, i) => {
        const w = 300 * Math.max(0, Math.min(1, done - i));
        return <g key={i}>
          <line x1={x - 160} y1={y - 160 + i * 56} x2={x + 160} y2={y - 160 + i * 56} stroke={GRIDLINE} strokeWidth={2} />
          {w > 0 ? <path d={`M ${x + 150} ${y - 172 + i * 56} q -${w / 6} -10 -${w / 3} 0 t -${w / 3} 0 t -${w / 3} 0`} fill="none" stroke={SLATE_D} strokeWidth={4} strokeLinecap="round" /> : null}
        </g>;
      })}
      <g transform={`translate(${penX} ${y - 176 + cur * 56}) rotate(35)`} {...line}>
        <rect x={-10} y={-140} width={20} height={130} rx={6} fill={TERRA_D} />
        <path d="M -10 -10 L 10 -10 L 0 14 Z" fill={SAND} />
      </g>
    </g>
  );
};
const GRIDLINE = "#D9CEB3";

/** Horizontal bar with a label; width goes from `from` to `to` between frames a and b. */
export const Bar: React.FC<{ readonly x: number; readonly y: number; readonly label: string; readonly w: number; readonly color?: string }> = ({ x, y, label, w, color = SAGE }) => (
  <g>
    <T x={x} y={y - 22} size={36} anchor="start">
      {label}
    </T>
    <rect x={x - 640} y={y} width={640} height={58} rx={10} fill="none" stroke={MUTED} strokeWidth={2} strokeDasharray="8 8" />
    <rect x={x - w} y={y} width={w} height={58} rx={10} fill={color} {...line} />
  </g>
);

export const Shield: React.FC<{ readonly x: number; readonly y: number; readonly s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...line} strokeWidth={4 / s}>
    <path d="M 0 -110 L 90 -76 C 92 10 60 72 0 110 C -60 72 -92 10 -90 -76 Z" fill={SAGE} />
    <path d="M 0 -110 L 90 -76 C 92 10 60 72 0 110 Z" fill="url(#hatch)" stroke="none" />
    <path d="M -38 0 L -8 30 L 44 -30" fill="none" stroke="#F7F1E2" strokeWidth={14 / s} />
  </g>
);

export const Clock: React.FC<{ readonly x: number; readonly y: number; readonly r?: number; readonly turn: number }> = ({ x, y, r = 80, turn }) => (
  <g {...line}>
    <circle cx={x} cy={y} r={r} fill="#F7F1E2" strokeWidth={5} />
    {Array.from({ length: 12 }, (_, i) => (
      <line key={i} x1={x} y1={y - r + 10} x2={x} y2={y - r + 20} transform={`rotate(${i * 30} ${x} ${y})`} />
    ))}
    <line x1={x} y1={y} x2={x} y2={y - r * 0.5} transform={`rotate(${turn / 12} ${x} ${y})`} strokeWidth={6} />
    <line x1={x} y1={y} x2={x} y2={y - r * 0.75} transform={`rotate(${turn} ${x} ${y})`} stroke={TERRA_D} strokeWidth={4} />
    <circle cx={x} cy={y} r={6} fill={INK} />
  </g>
);

export const Crown: React.FC<{ readonly x: number; readonly y: number; readonly s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...line} strokeWidth={4 / s}>
    <path d="M -80 40 L -90 -40 L -40 0 L 0 -60 L 40 0 L 90 -40 L 80 40 Z" fill="#E9C46A" />
    <rect x={-80} y={40} width={160} height={26} rx={6} fill="#C9A24A" />
    <circle cx={0} cy={-64} r={10} fill={TERRA} />
  </g>
);

/** A meter with a low level and a down arrow (weak self-esteem, low satisfaction). */
export const LowMeter: React.FC<{ readonly x: number; readonly y: number; readonly level?: number; readonly s?: number }> = ({ x, y, level = 0.25, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...line} strokeWidth={4 / s}>
    <rect x={-34} y={-90} width={68} height={180} rx={34} fill="#F7F1E2" />
    <rect x={-34} y={90 - 180 * level} width={68} height={180 * level} rx={20} fill={TERRA} />
    <path d="M 70 -50 L 70 50 M 46 26 L 70 54 L 94 26" fill="none" stroke={TERRA_D} strokeWidth={8 / s} />
  </g>
);

export const Dice: React.FC<{ readonly x: number; readonly y: number; readonly s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-12)`} {...line} strokeWidth={4 / s}>
    <rect x={-60} y={-60} width={120} height={120} rx={22} fill="#F7F1E2" />
    {[[-28, -28], [28, 28], [0, 0], [28, -28], [-28, 28]].map(([a, b], i) => (
      <circle key={i} cx={a} cy={b} r={11} fill={INK} />
    ))}
  </g>
);

/** Zigzag heartbeat line (anxiety). */
export const Pulse: React.FC<{ readonly x: number; readonly y: number; readonly s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -120 0 L -60 0 L -40 -50 L -10 60 L 20 -80 L 46 40 L 64 0 L 120 0" fill="none" stroke={TERRA_D} strokeWidth={8 / s} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

export const Bell: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly ring?: number }> = ({ x, y, s = 1, ring = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ring}) scale(${s})`} {...line} strokeWidth={4 / s}>
    <path d="M -70 50 C -60 30 -60 -20 -50 -40 C -40 -70 40 -70 50 -40 C 60 -20 60 30 70 50 Z" fill="#E9C46A" />
    <circle cx={0} cy={66} r={16} fill="#C9A24A" />
    <circle cx={0} cy={-74} r={10} fill="#C9A24A" />
  </g>
);

export const Mask: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly fill?: string; readonly rotate?: number }> = ({ x, y, s = 1, fill = "#4B4740", rotate = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} {...line} strokeWidth={4 / s}>
    <path d="M -80 -70 C -40 -90 40 -90 80 -70 C 86 10 50 90 0 96 C -50 90 -86 10 -80 -70 Z" fill={fill} />
    <path d="M -50 -20 q 20 -16 40 0 q -20 12 -40 0 Z M 10 -20 q 20 -16 40 0 q -20 12 -40 0 Z" fill={PAPER} />
    <path d="M -30 46 q 30 -14 60 0" fill="none" stroke={PAPER} strokeWidth={6 / s} />
  </g>
);

/** Calendar of `cols`×`rows` days; marked days get a red cross once f passes their frame. */
export const Calendar: React.FC<{ readonly x: number; readonly y: number; readonly cols: number; readonly rows: number; readonly marks: readonly (readonly [number, number])[]; readonly cell?: number }> = ({ x, y, cols, rows, marks, cell = 70 }) => {
  const f = useCurrentFrame();
  const w = cols * cell;
  const h = rows * cell;
  return (
    <g>
      <rect x={x - w / 2 + 8} y={y - h / 2 - 50 + 10} width={w} height={h + 50} rx={12} fill={INK} opacity={0.1} />
      <rect x={x - w / 2} y={y - h / 2 - 50} width={w} height={h + 50} rx={12} fill="#F7F1E2" {...line} />
      <rect x={x - w / 2} y={y - h / 2 - 50} width={w} height={50} rx={12} fill={TERRA} {...line} />
      {Array.from({ length: cols * rows }, (_, i) => {
        const cx = x - w / 2 + (i % cols) * cell + cell / 2;
        const cy = y - h / 2 + Math.floor(i / cols) * cell + cell / 2;
        const m = marks.find(([d]) => d === i);
        return (
          <g key={i}>
            <rect x={cx - cell / 2} y={cy - cell / 2} width={cell} height={cell} fill="none" stroke={GRIDLINE} strokeWidth={2} />
            {m && f >= m[1] ? (
              <g transform={`translate(${cx} ${cy}) scale(${tw(f, m[1], m[1] + 8, 0.2, 1, backOut)})`}>
                <path d="M -18 -18 L 18 18 M 18 -18 L -18 18" stroke={TERRA_D} strokeWidth={7} strokeLinecap="round" />
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/** Check mark that draws itself. */
export const Check: React.FC<{ readonly at: number; readonly x: number; readonly y: number; readonly s?: number }> = ({ at, x, y, s = 1 }) => (
  <DrawOn at={at} len={8} d={`M ${x - 22 * s} ${y} L ${x - 6 * s} ${y + 18 * s} L ${x + 26 * s} ${y - 22 * s}`} color={SAGE_D} width={9 * s} />
);

/** Rubber stamp text, slammed in. */
export const StampText: React.FC<{ readonly at: number; readonly x: number; readonly y: number; readonly size?: number; readonly rotate?: number; readonly color?: string; readonly children: string }> = ({ at, x, y, size = 80, rotate = -8, color = TERRA_D, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const w = children.length * size * 0.55 + size;
  const h = size * 1.6;
  return (
    <g opacity={tw(f, at, at + 3, 0, 0.92)} transform={`translate(${x} ${y}) rotate(${rotate}) scale(${tw(f, at, at + 8, 1.8, 1)})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="none" stroke={color} strokeWidth={8} />
      <rect x={-w / 2 + 12} y={-h / 2 + 12} width={w - 24} height={h - 24} rx={8} fill="none" stroke={color} strokeWidth={3} />
      <T x={0} y={size * 0.36} size={size} color={color}>
        {children}
      </T>
    </g>
  );
};
