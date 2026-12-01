// Dossier style: an investigator's desk with torn paper, tape, stamps, highlighter and halftone photo cutouts.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { arBody, arDisplay } from "../midnight/arabic";

export const DESK = "#161412";
export const SHEET = "#EFE7D6";
export const INK = "#16120E";
export const RED = "#D81E2C";
export const MARKER = "#F7D23E";

/** The dark desk plus the shared filters: torn edges and film grain. */
export const Desk: React.FC<{ readonly bg?: string; readonly grain?: boolean; readonly children: React.ReactNode }> = ({ bg = DESK, grain = true, children }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
    <svg width="0" height="0" style={{ position: "absolute" }}>
      <filter id="torn" x="-3%" y="-3%" width="106%" height="106%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="4" seed="11" />
        <feDisplacementMap in="SourceGraphic" scale="14" />
      </filter>
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,235,200,0.14), rgba(0,0,0,0.5) 85%)" }} />
    {children}
    {grain ? (
      <AbsoluteFill style={{ opacity: 0.16, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <svg width="100%" height="100%">
          <filter id="film-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#film-grain)" />
        </svg>
      </AbsoluteFill>
    ) : null}
  </AbsoluteFill>
);

/** A torn piece of paper. The tear filter sits on the backing so text inside stays clean. */
export const Sheet: React.FC<{ readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly rotate?: number; readonly color?: string; readonly children?: React.ReactNode }> = ({ x, y, w, h, rotate = 0, color = SHEET, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, rotate: `${rotate}deg`, filter: "drop-shadow(0 18px 22px rgba(0,0,0,0.55))" }}>
    <div style={{ position: "absolute", inset: 0, background: color, filter: "url(#torn)" }} />
    <div style={{ position: "absolute", inset: 0 }}>{children}</div>
  </div>
);

export const Tape: React.FC<{ readonly x: number; readonly y: number; readonly w?: number; readonly rotate?: number }> = ({ x, y, w = 190, rotate = -6 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 54, rotate: `${rotate}deg`, background: "rgba(232,216,170,0.72)", boxShadow: "0 3px 6px rgba(0,0,0,0.3)" }} />
);

export const Stamp: React.FC<{ readonly x: number; readonly y: number; readonly size?: number; readonly rotate?: number; readonly children: React.ReactNode }> = ({ x, y, size = 72, rotate = -8, children }) => (
  <div style={{ position: "absolute", left: x, top: y, rotate: `${rotate}deg`, border: `7px solid ${RED}`, borderRadius: 10, padding: "4px 26px", color: RED, fontFamily: arBody, fontWeight: 900, fontSize: size, lineHeight: 1.25, opacity: 0.88, mixBlendMode: "multiply", whiteSpace: "nowrap" }}>
    {children}
  </div>
);

export const Title: React.FC<{ readonly size: number; readonly color?: string; readonly style?: React.CSSProperties; readonly children: React.ReactNode }> = ({ size, color = INK, style, children }) => (
  <div dir="rtl" style={{ position: "absolute", textAlign: "center", fontFamily: arDisplay, fontSize: size, lineHeight: 1.25, color, ...style }}>
    {children}
  </div>
);

/** Highlighter stroke behind a word. */
export const Mark: React.FC<{ readonly color?: string; readonly children: React.ReactNode }> = ({ color = MARKER, children }) => (
  <span style={{ background: color, padding: "0 16px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{children}</span>
);

/** Rows of small word-shaped bars standing in for body text, so no invented wording ever appears on a document. */
export const Lines: React.FC<{ readonly x: number; readonly y: number; readonly w: number; readonly count: number; readonly gap?: number; readonly marked?: number; readonly markP?: number; readonly color?: string }> = ({ x, y, w, count, gap = 24, marked, markP = 1, color = "#8F8674" }) => (
  <svg width={w} height={count * gap} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
    {Array.from({ length: count }, (_, row) => {
      const end = row === count - 1 ? w * 0.55 : w;
      const words: { readonly x: number; readonly len: number }[] = [];
      for (let at = 0, i = 0; at < end - 14; i++) {
        const len = 22 + ((row * 17 + i * 29) % 46);
        words.push({ x: at, len: Math.min(len, end - at) });
        at += len + 9;
      }
      return (
        <g key={row}>
          {marked === row ? <rect x={-8} y={row * gap - 8} width={(end + 16) * markP} height={23} fill={MARKER} /> : null}
          {words.map((word) => (
            <rect key={word.x} x={word.x} y={row * gap} width={word.len} height={7} fill={marked === row ? INK : color} />
          ))}
        </g>
      );
    })}
  </svg>
);

const HEAD = "C94 150 98 120 120 90 C150 48 200 30 245 34 C310 40 350 90 350 160 C350 220 330 260 312 290 C306 310 306 340 312 360 C360 382 392 430 398 500 Z";
const CALM = `M30 500 C40 430 100 392 176 368 L176 322 C156 328 132 326 120 312 C110 300 112 286 106 278 C98 274 98 266 102 260 C96 254 94 248 100 242 C92 236 78 226 72 214 C70 208 88 190 96 176 ${HEAD}`;
const SHOUT = `M30 500 C40 430 100 392 176 368 L176 345 C150 345 120 340 108 322 C100 308 104 298 98 290 L156 266 L86 248 C84 242 88 238 92 232 C84 226 72 220 66 208 C64 202 88 190 96 176 ${HEAD}`;

/** A newsprint cutout of a person in profile: halftone dots fading down the figure, with a white scissor border. Faces left unless flipped. */
export const Cutout: React.FC<{ readonly x: number; readonly y: number; readonly h: number; readonly tint?: string; readonly dots?: string; readonly id: string; readonly rotate?: number; readonly shout?: boolean; readonly flip?: boolean }> = ({ x, y, h, tint = "#25211C", dots = "#CFC6B4", id, rotate = 0, shout, flip }) => {
  const shape = shout ? SHOUT : CALM;
  return (
    <svg viewBox="0 0 400 500" width={(h * 400) / 500} height={h} style={{ position: "absolute", left: x, top: y, rotate: `${rotate}deg`, transform: flip ? "scaleX(-1)" : undefined, overflow: "visible", filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.6))" }}>
      <defs>
        <pattern id={`${id}-dots`} width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="5.5" cy="5.5" r="3.6" fill={dots} />
        </pattern>
        <linearGradient id={`${id}-fade`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.75" stopColor="#000" />
        </linearGradient>
        <mask id={`${id}-mask`}>
          <rect width="400" height="500" fill={`url(#${id}-fade)`} />
        </mask>
        <clipPath id={`${id}-clip`}>
          <path d={shape} />
        </clipPath>
      </defs>
      <path d={shape} fill="#F7F2E6" stroke="#F7F2E6" strokeWidth={16} strokeLinejoin="round" />
      <g clipPath={`url(#${id}-clip)`}>
        <rect width="400" height="500" fill={tint} />
        <rect width="400" height="500" fill={`url(#${id}-dots)`} mask={`url(#${id}-mask)`} />
      </g>
    </svg>
  );
};

/** A real photo printed on newsprint: black and white, high contrast, halftone dots, a torn white border. */
export const PhotoPrint: React.FC<{ readonly src: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly rotate?: number; readonly focus?: string; readonly flip?: boolean; readonly tint?: string }> = ({ src, x, y, w, h, rotate = 0, focus = "center", flip, tint }) => (
  <Sheet x={x} y={y} w={w} h={h} rotate={rotate} color="#F7F2E6">
    <div style={{ position: "absolute", inset: 20, overflow: "hidden", background: INK }}>
      <Img src={/^(https?:|data:)/.test(src) ? src : staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: focus, filter: "grayscale(1) contrast(1.25)", transform: flip ? "scaleX(-1)" : undefined }} />
      {tint ? <div style={{ position: "absolute", inset: 0, background: tint, mixBlendMode: "multiply" }} /> : null}
      <div style={{ position: "absolute", inset: 0, opacity: 0.3, mixBlendMode: "multiply", backgroundImage: "radial-gradient(circle, #000 1.3px, transparent 1.7px)", backgroundSize: "5px 5px" }} />
    </div>
  </Sheet>
);
