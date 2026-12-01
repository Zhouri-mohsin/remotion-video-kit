// Arabic add-on for the Midnight style: Arabic display/body fonts, RTL text, and small props.
// Arabic text is right-to-left and must never get letter-spacing (it breaks the joined letters).
import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { loadFont as loadLalezar } from "@remotion/google-fonts/Lalezar";
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import type { CharacterProps } from "../../shared/Character";
import { In, M, rnd, springy, tw } from "./midnight";

export const { fontFamily: arDisplay } = loadLalezar("normal", { weights: ["400"], subsets: ["arabic", "latin"] });
export const { fontFamily: arBody } = loadCairo("normal", { weights: ["700", "900"], subsets: ["arabic", "latin"] });

/* ------------------------------------------------------------------ cast (fictional) */

/** "You": the viewer stand-in, calm young man in a navy jacket. */
export const YOU: CharacterProps = { hair: "side", hairColor: "#2B2521", outfit: "jacket", suit: "#24336B", tie: "#FFC94A", pants: "#121A3D", beard: true };
/** "Them": the friend / person being chased. */
export const THEM: CharacterProps = { hair: "bob", hairColor: "#5A3A28", outfit: "tee", suit: "#8C4B7A", tie: "#8C4B7A", pants: "#2A2350" };
export const CROWD = (i: number): CharacterProps => ({
  hair: (["crew", "bob", "messy", "slick", "side", "bob"] as const)[i % 6],
  hairColor: ["#2B2521", "#6B4A33", "#3A3633", "#9A6B3E", "#1E1A18", "#4A2E22"][i % 6],
  outfit: (["tee", "cardigan", "jacket", "tee", "suit", "cardigan"] as const)[i % 6],
  suit: ["#3F6FB5", "#B5543F", "#4F8C6A", "#7A5BB5", "#2B3550", "#B58A3F"][i % 6],
  tie: "#FFC94A",
  pants: "#1A2142",
  seed: i,
});

/* ------------------------------------------------------------------ text */

export const AT: React.FC<{ readonly children: React.ReactNode; readonly size?: number; readonly color?: string; readonly glow?: string; readonly style?: React.CSSProperties }> = ({
  children,
  size = 110,
  color = M.text,
  glow,
  style,
}) => (
  <div
    dir="rtl"
    style={{
      fontFamily: arDisplay,
      fontSize: size,
      lineHeight: 1.35,
      color,
      textShadow: glow ? `0 0 24px ${glow}, 0 0 60px ${glow}` : "0 10px 30px rgba(0,0,0,0.6)",
      ...style,
    }}
  >
    {children}
  </div>
);

export const AL: React.FC<{ readonly children: React.ReactNode; readonly size?: number; readonly color?: string; readonly style?: React.CSSProperties }> = ({ children, size = 34, color = M.dim, style }) => (
  <div dir="rtl" style={{ fontFamily: arBody, fontWeight: 900, fontSize: size, lineHeight: 1.4, color, ...style }}>
    {children}
  </div>
);

export const ATag: React.FC<{ readonly children: React.ReactNode; readonly color?: string; readonly text?: string; readonly size?: number; readonly glow?: boolean; readonly style?: React.CSSProperties }> = ({
  children,
  color = M.gold,
  text = M.ink,
  size = 50,
  glow = false,
  style,
}) => (
  <div
    dir="rtl"
    style={{
      display: "inline-block",
      background: color,
      color: text,
      fontFamily: arDisplay,
      fontSize: size,
      lineHeight: 1.25,
      padding: `${size * 0.14}px ${size * 0.5}px ${size * 0.06}px`,
      borderRadius: 16,
      whiteSpace: "nowrap",
      boxShadow: glow ? `0 0 30px ${color}88, 0 18px 30px rgba(0,0,0,0.5)` : "0 18px 30px rgba(0,0,0,0.5)",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Arabic stamp that slams in. */
export const AStamp: React.FC<{ readonly at: number; readonly children: React.ReactNode; readonly color?: string; readonly size?: number; readonly rotate?: number; readonly style?: React.CSSProperties }> = ({
  at,
  children,
  color = M.red,
  size = 90,
  rotate = -6,
  style,
}) => (
  <In at={at} kind="slam" style={style}>
    <div
      dir="rtl"
      style={{
        fontFamily: arDisplay,
        fontSize: size,
        lineHeight: 1.3,
        color,
        border: `8px solid ${color}`,
        borderRadius: 16,
        padding: "0px 34px",
        rotate: `${rotate}deg`,
        textShadow: `0 0 20px ${color}`,
        boxShadow: `0 0 30px ${color}66, inset 0 0 30px ${color}44`,
        background: "rgba(7,11,31,0.6)",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  </In>
);

/** Full-width centred row at `top`. */
export const Row: React.FC<{ readonly top: number; readonly children: React.ReactNode; readonly gap?: number; readonly style?: React.CSSProperties }> = ({ top, children, gap = 30, style }) => (
  <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", alignItems: "center", gap, ...style }}>
    {children}
  </div>
);

/** Inline entrance for items inside a Row (pop / rise at frame `at`). */
export const Pop: React.FC<{ readonly at: number; readonly children: React.ReactNode; readonly rise?: boolean; readonly out?: number }> = ({ at, children, rise = false, out }) => {
  const f = useCurrentFrame();
  const o = tw(f, at, at + (rise ? 12 : 5), 0, 1) * (out === undefined ? 1 : tw(f, out, out + 8, 1, 0));
  return (
    <div style={{ opacity: o, scale: rise ? "1" : String(tw(f, at, at + 14, 0.4, 1, springy)), translate: rise ? `0px ${tw(f, at, at + 16, 40, 0)}px` : undefined }}>{children}</div>
  );
};

/** Heading line spoken at the start of each reason: words light up as they're said. */
export const Heading: React.FC<{ readonly text: string; readonly at: number; readonly size?: number; readonly top?: number; readonly color?: string }> = ({ text, at, size = 120, top = 380, color = M.text }) => {
  const f = useCurrentFrame();
  return (
    <div dir="rtl" style={{ position: "absolute", left: 120, right: 120, top, textAlign: "center", opacity: tw(f, at, at + 10, 0, 1), translate: `0px ${tw(f, at, at + 18, 40, 0)}px` }}>
      <AT size={size} color={color} glow={`${M.gold}33`}>
        {text}
      </AT>
    </div>
  );
};

/* ------------------------------------------------------------------ props */

/** Smartphone; children render on the screen (a column, newest at the bottom). `buzz` = frame it vibrates. */
export const Phone: React.FC<{ readonly x: number; readonly y: number; readonly w?: number; readonly dark?: number; readonly buzz?: number; readonly children?: React.ReactNode }> = ({
  x,
  y,
  w = 380,
  dark = 0,
  buzz,
  children,
}) => {
  const f = useCurrentFrame();
  const h = w * 2;
  const b = buzz !== undefined && f >= buzz && f < buzz + 20 ? Math.sin(f * 3.1) * 9 * (1 - (f - buzz) / 20) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, translate: `${b}px 0px`, rotate: `${b * 0.3}deg` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: w * 0.13, background: "#0A0F26", border: `6px solid #3A4A8A`, boxShadow: `0 0 50px ${M.blue}33, 0 40px 60px rgba(0,0,0,0.6)` }} />
      <div
        style={{
          position: "absolute",
          inset: 18,
          top: 70,
          bottom: 40,
          borderRadius: w * 0.07,
          background: "linear-gradient(180deg, #121B45, #0B1233)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          gap: 14,
          padding: 18,
        }}
      >
        {children}
        <div style={{ position: "absolute", inset: 0, background: "#02040C", opacity: dark }} />
      </div>
      <div style={{ position: "absolute", left: w / 2 - 50, top: 28, width: 100, height: 18, borderRadius: 9, background: "#1B2450" }} />
    </div>
  );
};

/** Chat bubble. Mine = gold on the right (RTL: the start side), theirs = green on the left. */
export const Bubble: React.FC<{ readonly text: string; readonly at: number; readonly mine?: boolean; readonly size?: number; readonly fade?: number }> = ({ text, at, mine = true, size = 30, fade = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const c = mine ? M.gold : M.green;
  return (
    <div
      dir="rtl"
      style={{
        alignSelf: mine ? "flex-start" : "flex-end",
        maxWidth: "88%",
        background: c,
        color: M.ink,
        fontFamily: arBody,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.35,
        padding: "8px 20px",
        borderRadius: 22,
        borderBottomRightRadius: mine ? 4 : 22,
        borderBottomLeftRadius: mine ? 22 : 4,
        boxShadow: `0 0 20px ${c}66`,
        opacity: tw(f, at, at + 5, 0, fade),
        scale: String(tw(f, at, at + 12, 0.5, 1, springy)),
        transformOrigin: mine ? "100% 100%" : "0% 100%",
      }}
    >
      {text}
    </div>
  );
};

/** Glowing gold bar (SVG). */
export const GoldBar: React.FC<{ readonly x: number; readonly y: number; readonly w?: number }> = ({ x, y, w = 360 }) => {
  const f = useCurrentFrame();
  const shine = ((f * 6) % 700) - 200;
  return (
    <svg viewBox="0 0 360 180" style={{ position: "absolute", left: x, top: y, width: w, overflow: "visible", filter: `drop-shadow(0 0 30px ${M.gold}AA)` }}>
      <defs>
        <clipPath id="fb-bar">
          <path d="M60 20 H300 L350 160 H10 Z" />
        </clipPath>
      </defs>
      <path d="M60 20 H300 L350 160 H10 Z" fill={M.gold} stroke="#C9952A" strokeWidth={8} strokeLinejoin="round" />
      <path d="M80 40 H280 L315 140 H45 Z" fill="#FFD978" />
      <rect x={shine} y={-20} width={50} height={220} fill="#FFFFFF" opacity={0.35} transform="skewX(-20)" clipPath="url(#fb-bar)" />
    </svg>
  );
};

/** Glass of water with a gentle wave. */
export const WaterGlass: React.FC<{ readonly x: number; readonly y: number; readonly w?: number; readonly dim?: number }> = ({ x, y, w = 200, dim = 0 }) => {
  const f = useCurrentFrame();
  const top = 90 + Math.sin(f / 8) * 4;
  return (
    <svg viewBox="0 0 200 300" style={{ position: "absolute", left: x, top: y, width: w, overflow: "visible", opacity: 1 - dim * 0.6, filter: `saturate(${1 - dim})` }}>
      <path d={`M28 ${top} Q100 ${top - 10} 172 ${top} L160 280 H40 Z`} fill={M.blue} opacity={0.55} />
      <path d="M20 20 L40 285 H160 L180 20" fill="rgba(160,200,255,0.08)" stroke="#A9C8EE" strokeWidth={7} strokeLinejoin="round" />
    </svg>
  );
};

/** Big glowing question mark (Arabic ؟). */
export const QMark: React.FC<{ readonly x: number; readonly y: number; readonly size?: number; readonly at?: number; readonly color?: string }> = ({ x, y, size = 300, at = 0, color = M.gold }) => {
  const f = useCurrentFrame();
  const bob = Math.sin((f - at) / 14) * 10;
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2 + bob,
        width: size,
        height: size,
        fontFamily: arDisplay,
        fontSize: size,
        lineHeight: 1,
        textAlign: "center",
        color,
        textShadow: `0 0 30px ${color}, 0 0 80px ${color}88`,
        opacity: tw(f, at, at + 8, 0, 1),
        scale: String(tw(f, at, at + 16, 0.3, 1, springy)),
      }}
    >
      ؟
    </div>
  );
};

/** Balance scale. `tilt` in degrees: positive = right pan goes down. Pan contents get the pan centre and the y they stand on. */
export const Scale: React.FC<{ readonly x: number; readonly y: number; readonly tilt: number; readonly left?: (x: number, feetY: number) => React.ReactNode; readonly right?: (x: number, feetY: number) => React.ReactNode }> = ({ x, y, tilt, left, right }) => {
  const arm = 380;
  const rad = (tilt * Math.PI) / 180;
  const lx = x - arm * Math.cos(rad);
  const ly = y - arm * Math.sin(rad);
  const rx = x + arm * Math.cos(rad);
  const ry = y + arm * Math.sin(rad);
  const pan = (px: number, py: number, content: ((x: number, feetY: number) => React.ReactNode) | undefined, k: string) => (
    <React.Fragment key={k}>
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={`M${px} ${py} L${px - 120} ${py + 170} M${px} ${py} L${px + 120} ${py + 170}`} stroke={M.goldSoft} strokeWidth={4} opacity={0.7} />
        <path d={`M${px - 150} ${py + 170} Q${px} ${py + 240} ${px + 150} ${py + 170} Z`} fill={M.gold} style={{ filter: `drop-shadow(0 0 16px ${M.gold})` }} />
      </svg>
      {content?.(px, py + 185)}
    </React.Fragment>
  );
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible", filter: `drop-shadow(0 0 14px ${M.gold}88)` }}>
        <path d={`M${x} ${y} V${y + 420} M${x - 120} ${y + 430} H${x + 120}`} stroke={M.gold} strokeWidth={16} strokeLinecap="round" />
        <path d={`M${lx} ${ly} L${rx} ${ry}`} stroke={M.gold} strokeWidth={14} strokeLinecap="round" />
        <circle cx={x} cy={y} r={22} fill={M.goldSoft} />
      </svg>
      {pan(lx, ly, left, "l")}
      {pan(rx, ry, right, "r")}
    </>
  );
};

/** Soft gold thought/memory bubble with Arabic text, floating. */
export const Memory: React.FC<{ readonly x: number; readonly y: number; readonly at: number; readonly text: string; readonly seed?: number }> = ({ x, y, at, text, seed = 0 }) => {
  const f = useCurrentFrame();
  const fl = Math.sin((f + seed * 20) / 18) * 10;
  return (
    <div
      dir="rtl"
      style={{
        position: "absolute",
        left: x,
        top: y + fl,
        translate: "-50% -50%",
        padding: "14px 40px 6px",
        borderRadius: 60,
        background: "radial-gradient(ellipse at 50% 40%, rgba(255,201,74,0.35), rgba(255,201,74,0.08))",
        border: `3px solid ${M.gold}`,
        boxShadow: `0 0 40px ${M.gold}66`,
        fontFamily: arDisplay,
        fontSize: 64,
        color: M.goldSoft,
        whiteSpace: "nowrap",
        opacity: tw(f, at, at + 10, 0, 1),
        scale: String(tw(f, at, at + 16, 0.5, 1, springy)),
      }}
    >
      {text}
    </div>
  );
};

/** Small grey everyday-detail chip that drifts (used for "always present"). */
export const Chip: React.FC<{ readonly x: number; readonly y: number; readonly at: number; readonly text: string; readonly i: number; readonly out?: number }> = ({ x, y, at, text, i, out }) => {
  const f = useCurrentFrame();
  const dx = Math.sin((f + i * 37) / 25) * 14;
  return (
    <div
      dir="rtl"
      style={{
        position: "absolute",
        left: x + dx,
        top: y,
        translate: "-50% -50%",
        padding: "6px 26px 2px",
        borderRadius: 14,
        background: "rgba(147,160,198,0.16)",
        border: "2px solid rgba(147,160,198,0.4)",
        fontFamily: arBody,
        fontWeight: 700,
        fontSize: 36,
        color: M.dim,
        rotate: `${(rnd(i) - 0.5) * 10}deg`,
        opacity: tw(f, at, at + 8, 0, 0.9) * (out === undefined ? 1 : tw(f, out, out + 14, 1, 0)),
      }}
    >
      {text}
    </div>
  );
};

/** Book cover (title + author), for cited books. */
export const Book: React.FC<{ readonly x: number; readonly y: number; readonly title: string; readonly author: string; readonly color?: string }> = ({ x, y, title, author, color = M.red }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 340, height: 480, rotate: "-4deg" }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: "8px 18px 18px 8px", background: `linear-gradient(135deg, ${color}, ${color}AA)`, boxShadow: `0 0 40px ${color}55, 0 30px 50px rgba(0,0,0,0.6)` }} />
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 26, background: "rgba(0,0,0,0.25)", borderRadius: "8px 0 0 8px" }} />
    <AT size={92} color={M.text} style={{ position: "absolute", left: 30, right: 10, top: 110, textAlign: "center" }}>
      {title}
    </AT>
    <AL size={28} color={M.goldSoft} style={{ position: "absolute", left: 30, right: 10, bottom: 50, textAlign: "center" }}>
      {author}
    </AL>
  </div>
);

/** Profile card for the study: a silhouette and a verdict line. */
export const Profile: React.FC<{ readonly x: number; readonly y: number; readonly at: number; readonly verdict: string; readonly color: string; readonly hi?: number }> = ({ x, y, at, verdict, color, hi = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 360,
        height: 470,
        borderRadius: 26,
        background: "linear-gradient(180deg, rgba(25,35,85,0.95), rgba(12,18,48,0.95))",
        border: `4px solid ${hi ? color : M.panelLine}`,
        boxShadow: hi ? `0 0 ${50 * hi}px ${color}AA` : "0 30px 50px rgba(0,0,0,0.5)",
        opacity: tw(f, at, at + 8, 0, 1),
        translate: `0px ${tw(f, at, at + 16, 60, 0)}px`,
        scale: String(1 + hi * 0.08),
      }}
    >
      <svg viewBox="0 0 360 300" style={{ position: "absolute", left: 0, top: 20, width: 360 }}>
        <circle cx={180} cy={110} r={66} fill="#3A4A8A" />
        <path d="M70 290 Q70 190 180 190 Q290 190 290 290 Z" fill="#3A4A8A" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center" }}>
        <AT size={verdict === "؟" ? 120 : 54} color={color} style={{ lineHeight: 1 }}>
          {verdict}
        </AT>
      </div>
    </div>
  );
};

/** Bell icon that rings at `at`. */
export const BellIcon: React.FC<{ readonly x: number; readonly y: number; readonly at: number; readonly size?: number }> = ({ x, y, at, size = 200 }) => {
  const f = useCurrentFrame();
  const ring = f >= at && f < at + 30 ? Math.sin((f - at) * 1.2) * 18 * (1 - (f - at) / 30) : 0;
  return (
    <svg viewBox="0 0 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, rotate: `${ring}deg`, transformOrigin: "50% 10%", filter: `drop-shadow(0 0 20px ${M.gold})` }}>
      <path d="M50 10 C30 10 24 28 24 44 V62 L14 76 H86 L76 62 V44 C76 28 70 10 50 10 Z" fill={M.gold} />
      <circle cx={50} cy={84} r={9} fill={M.gold} />
    </svg>
  );
};

/** Slow ease for camera moves. */
export const ease = Easing.inOut(Easing.cubic);
