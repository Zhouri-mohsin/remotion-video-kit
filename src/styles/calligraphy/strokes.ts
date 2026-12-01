// Artwork for the calligraphy reveal. To use your own logo, trace the centre-line of each stroke in
// drawing order (in the logo image's pixel space) and pass an `Art` object to <CalligraphyReveal art={...} />.
// Each stroke is used as a thick, animated mask that "writes" that part of the logo.
export type Stroke = { d: string; w: number; len: number };
export type Box = { x: number; y: number; w: number; h: number };
export type Art = {
  /** Image URL of the artwork: black ink on a white or transparent background. */
  readonly src: string;
  /** Pixel size of that image. */
  readonly size: { w: number; h: number };
  /** Region of the image to frame on screen. */
  readonly view: Box;
  /** Optional crop for the artwork mask (to hide stray pixels at the image edges). Defaults to the whole image. */
  readonly crop?: Box;
  /** Stroke centre-lines, in drawing order. */
  readonly strokes: Stroke[];
  /** A dot/diamond revealed last with a drop and ripple (centre + half-diagonal). */
  readonly dot: { x: number; y: number; r: number };
  /** [start, end] frame per stroke. Defaults to spreading the strokes over frames 12–100 by length. */
  readonly times?: [number, number][];
};

type P = [number, number];

/** Smooth path through points (Catmull-Rom converted to cubic Béziers). */
export const smooth = (pts: P[]): string => {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
};

/** Rough path length (polyline), enough for dash animation with some slack. */
const length = (pts: P[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0) * 1.08;

/** Build a stroke from centre-line points and a mask width (a bit wider than the inked line). */
export const stroke = (pts: P[], w: number): Stroke => ({ d: smooth(pts), w, len: length(pts) });

/** Spread strokes over [from, to] frames in proportion to their length, slightly overlapping. */
export const autoTimes = (strokes: Stroke[], from = 12, to = 100): [number, number][] => {
  const total = strokes.reduce((s, k) => s + k.len, 0);
  let t = from;
  return strokes.map((k) => {
    const d = ((to - from) * k.len) / total;
    const span: [number, number] = [Math.round(Math.max(from, t - 4)), Math.round(t + d)];
    t += d;
    return span;
  });
};

/* ------------------------------------------------------------------ demo artwork */

const DEMO_STROKES: Stroke[] = [
  // A looped flourish.
  stroke([[150, 300], [190, 240], [250, 225], [300, 260], [300, 320], [260, 360], [220, 345], [215, 300], [260, 270], [330, 265], [380, 300]], 36),
  // Rising tail.
  stroke([[380, 300], [410, 340], [440, 330], [460, 280], [480, 250]], 30),
  // Underline swash.
  stroke([[140, 410], [250, 422], [380, 406], [500, 380]], 26),
];
const DEMO_DOT = { x: 505, y: 318, r: 18 };

const demoSvg = () => {
  const paths = DEMO_STROKES.map((s) => `<path d="${s.d}" fill="none" stroke="#000" stroke-width="${s.w * 0.45}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  const { x, y, r } = DEMO_DOT;
  const dot = `<polygon points="${x},${y - r} ${x + r},${y} ${x},${y + r} ${x - r},${y}" fill="#000"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="634" height="630"><rect width="634" height="630" fill="#fff"/>${paths}${dot}</svg>`;
};

/** Neutral demo artwork drawn from its own strokes. Replace with your logo. */
export const DEMO_ART: Art = {
  src: `data:image/svg+xml;utf8,${encodeURIComponent(demoSvg())}`,
  size: { w: 634, h: 630 },
  view: { x: 100, y: 180, w: 440, h: 270 },
  strokes: DEMO_STROKES,
  dot: DEMO_DOT,
};
