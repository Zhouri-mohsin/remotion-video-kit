// Animated pieces of the documentary style. Everything is placed by its centre (cx, cy) and enters on frame `at`.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { arBody, arDisplay } from "../midnight/arabic";
import { Sfx, type SfxName } from "../../shared/sfx";
import { tw } from "../midnight/midnight";
import { Desk, INK, Lines, MARKER, RED, SHEET } from "./kit";

/** The desk with a slow push-in over the beat. Film grain comes from the video-wide overlay. */
export const Scene: React.FC<{ readonly d: number; readonly bg?: string; readonly children: React.ReactNode }> = ({ d, bg, children }) => {
  const f = useCurrentFrame();
  return (
    <Desk bg={bg} grain={false}>
      <AbsoluteFill style={{ scale: String(tw(f, 0, Math.max(d, 1), 1, 1.035, (t) => t)) }}>{children}</AbsoluteFill>
    </Desk>
  );
};

/** Shared entrance: the piece drops onto the desk with a small settle. */
const useDrop = (at: number, from = 1.16, len = 9) => {
  const f = useCurrentFrame();
  return { opacity: tw(f, at, at + 3, 0, 1), scale: tw(f, at, at + len, from, 1), shown: f >= at };
};

/** A torn strip of paper that sizes itself to its text. */
export const Strip: React.FC<{
  readonly at: number;
  readonly cx: number;
  readonly cy: number;
  readonly size?: number;
  readonly rotate?: number;
  readonly color?: string;
  readonly ink?: string;
  readonly strike?: number;
  readonly body?: boolean;
  readonly sfx?: SfxName | null;
  readonly children: React.ReactNode;
}> = ({ at, cx, cy, size = 100, rotate = 0, color = SHEET, ink = INK, strike, body, sfx = "thud", children }) => {
  const f = useCurrentFrame();
  const drop = useDrop(at);
  if (!drop.shown) return null;
  return (
    <>
      {sfx ? <Sfx at={at} name={sfx} volume={sfx === "thud" ? 0.16 : undefined} /> : null}
      <div style={{ position: "absolute", left: cx, top: cy, translate: "-50% -50%", rotate: `${rotate}deg`, scale: String(drop.scale), opacity: drop.opacity, filter: "drop-shadow(0 16px 20px rgba(0,0,0,0.55))" }}>
        <div style={{ position: "absolute", inset: 0, background: color, filter: "url(#torn)" }} />
        <div dir="rtl" style={{ position: "relative", padding: `${size * 0.16}px ${size * 0.55}px ${size * 0.1}px`, textAlign: "center", whiteSpace: "nowrap", fontFamily: body ? arBody : arDisplay, fontWeight: body ? 900 : 400, fontSize: size, lineHeight: 1.25, color: ink }}>
          {children}
          {strike !== undefined ? (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
              <path d="M4 58 Q50 42 96 50" stroke={RED} strokeWidth={11} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={tw(f, strike, strike + 8, 1, 0)} />
            </svg>
          ) : null}
        </div>
      </div>
      {strike !== undefined ? <Sfx at={strike} name="shred" volume={0.16} /> : null}
    </>
  );
};

/** Text sitting straight on the desk. */
export const Say: React.FC<{ readonly at: number; readonly cx: number; readonly cy: number; readonly size?: number; readonly color?: string; readonly children: React.ReactNode }> = ({ at, cx, cy, size = 72, color = "#E4DCCA", children }) => {
  const f = useCurrentFrame();
  return (
    <div dir="rtl" style={{ position: "absolute", left: cx, top: cy, translate: `-50% calc(-50% + ${tw(f, at, at + 9, 22, 0)}px)`, opacity: tw(f, at, at + 6, 0, 1), textAlign: "center", whiteSpace: "nowrap", fontFamily: arDisplay, fontSize: size, lineHeight: 1.25, color, textShadow: "0 6px 16px rgba(0,0,0,0.7)" }}>
      {children}
    </div>
  );
};

/** Highlighter that wipes across the word from the right (Arabic reading direction). */
export const Marker: React.FC<{ readonly at: number; readonly color?: string; readonly children: React.ReactNode }> = ({ at, color = MARKER, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ padding: "0 16px", backgroundImage: `linear-gradient(${color}, ${color})`, backgroundRepeat: "no-repeat", backgroundPosition: "right center", backgroundSize: `${tw(f, at, at + 9, 0, 100)}% 100%` }}>
      {children}
    </span>
  );
};

/** A real photo printed on newsprint, taped down, slowly drifting. */
export const Print: React.FC<{
  readonly src: string;
  readonly at: number;
  readonly cx: number;
  readonly cy: number;
  readonly w: number;
  readonly h: number;
  readonly rotate?: number;
  readonly focus?: string;
  readonly flip?: boolean;
  readonly tint?: string;
  readonly tape?: boolean;
  readonly sfx?: SfxName | null;
}> = ({ src, at, cx, cy, w, h, rotate = 0, focus = "center", flip, tint, tape = true, sfx = "camera" }) => {
  const f = useCurrentFrame();
  const drop = useDrop(at);
  if (!drop.shown) return null;
  return (
    <>
      {sfx ? <Sfx at={at} name={sfx} volume={sfx === "camera" ? 0.1 : undefined} /> : null}
      <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, rotate: `${rotate}deg`, scale: String(drop.scale), opacity: drop.opacity, filter: "drop-shadow(0 18px 22px rgba(0,0,0,0.55))" }}>
        <div style={{ position: "absolute", inset: 0, background: "#F7F2E6", filter: "url(#torn)" }} />
        <div style={{ position: "absolute", inset: 20, overflow: "hidden", background: INK }}>
          <Img src={/^(https?:|data:)/.test(src) ? src : staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: focus, filter: "grayscale(1) contrast(1.22)", transform: `${flip ? "scaleX(-1) " : ""}scale(${tw(f, at, at + 300, 1.02, 1.09, (t) => t)})` }} />
          {tint ? <div style={{ position: "absolute", inset: 0, background: tint, mixBlendMode: "multiply" }} /> : null}
          <div style={{ position: "absolute", inset: 0, opacity: 0.28, mixBlendMode: "multiply", backgroundImage: "radial-gradient(circle, #000 1.3px, transparent 1.7px)", backgroundSize: "5px 5px" }} />
        </div>
        {tape ? <div style={{ position: "absolute", left: "50%", top: -24, width: 180, height: 50, translate: "-50% 0", rotate: "-4deg", background: "rgba(232,216,170,0.72)", boxShadow: "0 3px 6px rgba(0,0,0,0.3)" }} /> : null}
      </div>
    </>
  );
};

/** A rubber stamp that slams down. */
export const Slam: React.FC<{ readonly at: number; readonly cx: number; readonly cy: number; readonly size?: number; readonly rotate?: number; readonly color?: string; readonly sfx?: SfxName | null; readonly children: React.ReactNode }> = ({ at, cx, cy, size = 80, rotate = -7, color = RED, sfx = "gavel", children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <>
      {sfx ? <Sfx at={at} name={sfx} volume={0.22} /> : null}
      <div dir="auto" style={{ position: "absolute", left: cx, top: cy, translate: "-50% -50%", rotate: `${rotate}deg`, scale: String(tw(f, at, at + 5, 2, 1)), opacity: tw(f, at, at + 2, 0, 0.95), border: `${Math.max(5, size * 0.09)}px solid ${color}`, borderRadius: 10, padding: `${size * 0.04}px ${size * 0.34}px`, color, fontFamily: arBody, fontWeight: 900, fontSize: size, lineHeight: 1.25, whiteSpace: "nowrap", background: "rgba(239,231,214,0.08)" }}>
        {children}
      </div>
    </>
  );
};

/** A study laid on the desk: real journal, title, authors and year. Body text is placeholder bars, never invented wording. */
export const Study: React.FC<{
  readonly at: number;
  readonly cx: number;
  readonly cy: number;
  readonly journal: string;
  readonly title: string;
  readonly authors: string;
  readonly year: string;
  readonly yearAt: number;
  readonly markAt: number;
  readonly titleSize?: number;
  readonly rotate?: number;
}> = ({ at, cx, cy, journal, title, authors, year, yearAt, markAt, titleSize = 54, rotate = -2.5 }) => {
  const f = useCurrentFrame();
  const drop = useDrop(at, 1.1, 10);
  if (!drop.shown) return null;
  const W = 780;
  const H = 900;
  return (
    <>
      <Sfx at={at} name="whoosh" volume={0.18} />
      <div style={{ position: "absolute", left: cx - W / 2, top: cy - H / 2, width: W, height: H, rotate: `${rotate}deg`, scale: String(drop.scale), opacity: drop.opacity, filter: "drop-shadow(0 18px 22px rgba(0,0,0,0.55))" }}>
        <div style={{ position: "absolute", inset: 0, background: SHEET, filter: "url(#torn)" }} />
        <div style={{ position: "absolute", left: 60, right: 60, top: 56, fontFamily: "Georgia, serif", color: INK }}>
          <div style={{ fontSize: 26, letterSpacing: 1 }}>{journal}</div>
          <div style={{ height: 5, background: INK, margin: "14px 0 28px" }} />
          <div style={{ fontSize: titleSize, lineHeight: 1.14, fontWeight: 700 }}>{title}</div>
          <div style={{ fontSize: 28, marginTop: 22, fontStyle: "italic" }}>{authors}</div>
        </div>
        <Lines x={60} y={490} w={660} count={15} marked={5} markP={tw(f, markAt, markAt + 12, 0, 1)} />
        <Slam at={yearAt} cx={560} cy={790} size={84} rotate={-9} sfx="gavel">
          {year}
        </Slam>
      </div>
    </>
  );
};

/** Big torn block holding a number. */
export const NumberBlock: React.FC<{ readonly at: number; readonly cx: number; readonly cy: number; readonly w: number; readonly h: number; readonly size: number; readonly color?: string; readonly rotate?: number; readonly children: React.ReactNode }> = ({ at, cx, cy, w, h, size, color = RED, rotate = -2, children }) => {
  const drop = useDrop(at);
  if (!drop.shown) return null;
  return (
    <>
      <Sfx at={at} name="thud" volume={0.22} />
      <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, rotate: `${rotate}deg`, scale: String(drop.scale), opacity: drop.opacity, filter: "drop-shadow(0 18px 22px rgba(0,0,0,0.55))" }}>
        <div style={{ position: "absolute", inset: 0, background: color, filter: "url(#torn)" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: arBody, fontWeight: 900, fontSize: size, lineHeight: 1, color: "#FFFFFF" }}>{children}</div>
      </div>
    </>
  );
};

/** Seconds counted up on a block, for the silences in points 2 and 3. */
export const Counter: React.FC<{ readonly at: number; readonly to: number; readonly every?: number; readonly cx: number; readonly cy: number; readonly w: number; readonly h: number; readonly size: number }> = ({ at, to, every = 11, cx, cy, w, h, size }) => {
  const f = useCurrentFrame();
  const n = Math.min(to, Math.max(1, 1 + Math.floor((f - at) / every)));
  return (
    <>
      {Array.from({ length: to - 1 }, (_, i) => (
        <Sfx key={i} at={at + every * (i + 1)} name="pop" volume={0.12} />
      ))}
      <NumberBlock at={at} cx={cx} cy={cy} w={w} h={h} size={size}>
        {n}
      </NumberBlock>
    </>
  );
};
