import React, { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";
import { C, STROKE } from "./theme";

export type Mood = "neutral" | "worried" | "shocked" | "smile" | "smug" | "intense";

export type CharacterProps = {
  readonly suit?: string;
  readonly pants?: string;
  readonly tie?: string;
  readonly outfit?: "suit" | "cardigan" | "tee" | "jacket" | "scrubs";
  readonly hair?: "side" | "bald" | "slick" | "messy" | "crew" | "bob";
  readonly hairColor?: string;
  readonly glasses?: boolean;
  readonly hat?: "none" | "fedora" | "cap";
  readonly mustache?: boolean;
  readonly beard?: boolean;
  readonly holding?: "none" | "folder" | "mug" | "box";
  /** Arms swing forward and hands meet in front of the chest. */
  readonly clapping?: boolean;
  readonly mood?: Mood;
  readonly talking?: boolean;
  readonly walking?: boolean;
  readonly sweat?: boolean;
  /** "head" crops to the head only, for expression sheets and close-ups. */
  readonly crop?: "full" | "head";
  /** Shifts blink / idle timing so a crowd doesn't move in sync. */
  readonly seed?: number;
  readonly flip?: boolean;
  readonly style?: React.CSSProperties;
};

const LINE = {
  stroke: C.ink,
  strokeWidth: STROKE,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};

/** Restyles every character below it: outline colour, skin tones and outline weight. */
export type CharThemeT = { readonly ink: string; readonly skin: string; readonly skinShade: string; readonly weight: number };
export const CharTheme = createContext<CharThemeT>({ ink: C.ink, skin: C.skin, skinShade: C.skinShade, weight: 1 });

const HAIR: Record<NonNullable<CharacterProps["hair"]>, string[]> = {
  side: ["M32 92 A68 68 0 0 1 168 92 Q162 62 124 56 Q76 52 54 70 Q40 80 32 92 Z"],
  // Fringe of hair around the ears only.
  bald: [
    "M35 66 Q24 90 36 114 Q46 102 46 86 Q44 72 35 66 Z",
    "M165 66 Q176 90 164 114 Q154 102 154 86 Q156 72 165 66 Z",
  ],
  // Combed straight back with a widow's peak.
  slick: ["M32 90 A68 68 0 0 1 168 90 Q160 58 130 50 Q112 46 100 60 Q88 46 70 50 Q40 58 32 90 Z"],
  messy: [
    "M30 94 Q22 50 56 34 Q60 16 84 24 Q96 6 114 22 Q136 12 144 32 Q174 42 170 94 Q160 66 140 62 Q130 50 116 60 Q100 46 86 60 Q70 50 60 66 Q40 70 30 94 Z",
  ],
  // Chin-length bob framing the face.
  bob: ["M26 128 Q14 40 100 22 Q186 40 174 128 Q170 100 160 80 Q132 60 100 64 Q70 60 42 80 Q30 100 26 128 Z"],
  // Short and slightly receding.
  crew: ["M33 90 A68 68 0 0 1 167 90 Q162 66 142 58 Q120 52 104 62 Q94 48 76 54 Q48 60 33 90 Z"],
};

// Big-headed, small-bodied flat cartoon figure. ViewBox is 220 x 420,
// feet touch the bottom edge so scenes can place it by its baseline.
export const Character: React.FC<CharacterProps> = ({
  suit = C.navy,
  pants = C.ink,
  tie = C.red,
  outfit = "suit",
  hair = "side",
  hairColor = C.hair,
  glasses = false,
  hat = "none",
  mustache = false,
  beard = false,
  holding = "none",
  clapping = false,
  mood = "neutral",
  talking = false,
  walking = false,
  sweat = false,
  crop = "full",
  seed = 0,
  flip = false,
  style,
}) => {
  const T = useContext(CharTheme);
  const line = { ...LINE, stroke: T.ink, strokeWidth: STROKE * T.weight };
  const frame = useCurrentFrame() + seed * 37;

  // Blink for 4 frames every ~3 seconds (not on frame 0, so stills show open eyes).
  const blinking = frame % 95 >= 91;
  // Gentle breathing bob.
  const breathe = Math.sin(frame / 14) * 1.5;
  // Walk cycle.
  const step = walking ? Math.sin(frame / 3.2) : 0;
  const walkBob = walking ? Math.abs(Math.sin(frame / 3.2)) * -6 : 0;
  // Mouth flap while talking.
  const mouthOpen = talking ? Math.max(0, Math.sin(frame / 2.2)) * 10 : 0;

  const eyeRy = blinking ? 1.2 : mood === "shocked" ? 10 : mood === "smug" ? 5 : 8;
  const eyeRx = mood === "shocked" ? 7.5 : 6;
  // Brow tilt: positive raises the inner ends (worry), negative lowers them (anger/focus).
  const browLift = { neutral: 0, worried: 8, shocked: 14, smile: 0, smug: 0, intense: -9 }[mood];
  const browY = 72 - (mood === "shocked" ? 8 : mood === "smile" ? 4 : 0);
  const cloth = suit;
  const rightArm = `rotate(${step * 12} 148 175)`;
  // Clap: hands swing between slightly apart and touching, ~3 claps per second.
  const clap = 24 + (Math.sin(frame * 0.65) + 1) * 4;

  const viewBox = crop === "head" ? "16 -48 168 206" : "-10 -40 220 420";

  return (
    <svg viewBox={viewBox} style={{ overflow: "visible", scale: flip ? "-1 1" : undefined, ...style }}>
      <g transform={`translate(0 ${walkBob})`}>
        {crop === "full" ? (
          <>
            {/* Legs */}
            <g transform={`rotate(${step * 14} 80 285)`}>
              <rect x={64} y={280} width={32} height={78} fill={pants} {...line} />
              <ellipse cx={74} cy={362} rx={24} ry={10} fill={T.ink} />
            </g>
            <g transform={`rotate(${-step * 14} 120 285)`}>
              <rect x={104} y={280} width={32} height={78} fill={pants} {...line} />
              <ellipse cx={126} cy={362} rx={24} ry={10} fill={T.ink} />
            </g>
          </>
        ) : null}

        <g transform={`translate(0 ${breathe})`}>
          {crop === "full" ? (
            <>
              {/* Arms */}
              {clapping ? null : (
              <>
              <g transform={`rotate(${-step * 12} 52 175)`}>
                <rect x={38} y={170} width={22} height={100} rx={10} fill={cloth} {...line} />
                <circle cx={49} cy={276} r={12} fill={T.skin} {...line} />
              </g>
              <g transform={rightArm}>
                <rect x={140} y={170} width={22} height={100} rx={10} fill={cloth} {...line} />
                <circle cx={151} cy={276} r={12} fill={T.skin} {...line} />
              </g>
              </>
              )}

              {/* Torso */}
              <path
                d="M54 178 Q54 160 72 158 L128 158 Q146 160 146 178 L150 292 L50 292 Z"
                fill={cloth}
                {...line}
              />
              {outfit === "suit" || outfit === "cardigan" ? (
                <>
                  <path d="M84 159 L100 204 L116 159 Z" fill="#F4F0E6" {...line} strokeWidth={3} />
                  <path d="M95 168 L105 168 L107 214 L100 224 L93 214 Z" fill={tie} {...line} strokeWidth={3} />
                </>
              ) : null}
              {outfit === "tee" ? (
                <path d="M82 159 Q100 178 118 159" fill="none" {...line} strokeWidth={3} />
              ) : outfit === "scrubs" ? (
                <>
                  <path d="M84 159 L100 190 L116 159" fill="none" {...line} strokeWidth={3} />
                  <rect x={112} y={206} width={22} height={18} rx={3} fill="none" stroke={T.ink} strokeWidth={2.5} opacity={0.6} />
                </>
              ) : outfit === "jacket" ? (
                <>
                  {/* Leather jacket over a dark tee: wide lapels and a zip line */}
                  <path d="M80 159 Q100 176 120 159 L118 292 L82 292 Z" fill={tie} {...line} strokeWidth={3} />
                  <path d="M80 160 L66 200 L82 214 M120 160 L134 200 L118 214" fill="none" {...line} strokeWidth={3} />
                  <path d="M60 236 L80 236 M120 236 L140 236" stroke="#5A5A5A" strokeWidth={3} />
                </>
              ) : null}
              {outfit === "suit" ? (
                <>
                  <path d="M80 160 L96 214 M120 160 L104 214" {...line} strokeWidth={3} fill="none" />
                  <circle cx={100} cy={250} r={3.5} fill={T.ink} />
                </>
              ) : outfit === "cardigan" ? (
                <>
                  {/* Cardigan: open front, button row, ribbed hem */}
                  <path d="M84 160 L97 226 L98 292 M116 160 L103 226 L102 292" {...line} strokeWidth={3} fill="none" />
                  <circle cx={93} cy={240} r={3.5} fill={T.ink} />
                  <circle cx={93} cy={262} r={3.5} fill={T.ink} />
                  <path d="M52 280 L148 280" stroke={T.ink} strokeWidth={2.5} opacity={0.5} />
                </>
              ) : null}

              {/* Clapping arms sit in front of the torso */}
              {clapping ? (
                <>
                  <g transform={`rotate(${-clap} 49 175)`}>
                    <rect x={38} y={170} width={22} height={100} rx={10} fill={cloth} {...line} />
                    <circle cx={49} cy={276} r={12} fill={T.skin} {...line} />
                  </g>
                  <g transform={`rotate(${clap} 151 175)`}>
                    <rect x={140} y={170} width={22} height={100} rx={10} fill={cloth} {...line} />
                    <circle cx={151} cy={276} r={12} fill={T.skin} {...line} />
                  </g>
                </>
              ) : null}

              {/* Cardboard box carried with both hands */}
              {holding === "box" ? (
                <g>
                  <path d="M70 214 Q66 180 84 176 Q92 196 88 214 Z" fill={C.green} {...line} strokeWidth={3} />
                  <rect x={98} y={190} width={34} height={30} fill="#F4F0E6" {...line} strokeWidth={3} transform="rotate(8 115 205)" />
                  <rect x={42} y={212} width={116} height={80} fill="#C49A63" {...line} />
                  <path d="M42 212 L58 198 L142 198 L158 212" fill="#A8804E" {...line} strokeWidth={3} />
                  <rect x={86} y={236} width={28} height={12} rx={3} fill="#8A6A3E" />
                  <circle cx={47} cy={258} r={12} fill={T.skin} {...line} />
                  <circle cx={153} cy={258} r={12} fill={T.skin} {...line} />
                </g>
              ) : null}

              {/* Held prop, drawn in front of the torso with the hand on top */}
              {holding === "folder" || holding === "mug" ? (
                <g transform={rightArm}>
                  {holding === "folder" ? (
                    <g transform="rotate(-10 150 260)">
                      <rect x={118} y={222} width={62} height={78} rx={3} fill="#D9B66A" {...line} />
                      <path d="M118 236 L180 236" stroke={T.ink} strokeWidth={3} />
                      <rect x={132} y={252} width={34} height={14} fill={C.red} opacity={0.85} />
                    </g>
                  ) : (
                    <g>
                      <rect x={148} y={256} width={34} height={40} rx={4} fill="#F4F0E6" {...line} />
                      <path d="M182 266 q14 0 14 12 q0 12 -14 12" fill="none" {...line} strokeWidth={4} />
                      <rect x={148} y={268} width={34} height={8} fill={C.red} />
                      <path d="M158 248 q-6 -10 2 -18 M170 248 q-6 -10 2 -18" fill="none" stroke={T.ink} strokeWidth={3} opacity={0.4} />
                    </g>
                  )}
                  <circle cx={151} cy={276} r={12} fill={T.skin} {...line} />
                </g>
              ) : null}
            </>
          ) : null}

          {/* Ears + head */}
          <circle cx={33} cy={100} r={11} fill={T.skin} {...line} />
          <circle cx={167} cy={100} r={11} fill={T.skin} {...line} />
          <circle cx={100} cy={92} r={68} fill={T.skin} {...line} />
          {/* Soft cheek shade for depth */}
          <path d="M44 120 Q100 168 156 120 Q130 156 100 158 Q66 156 44 120 Z" fill={T.skinShade} opacity={0.6} />

          {/* Hair (hidden under hats) */}
          {hat === "none"
            ? HAIR[hair].map((d) => <path key={d} d={d} fill={hairColor} {...line} />)
            : null}
          {hat === "none" && hair === "bald" ? (
            <path d="M68 42 Q84 32 102 31" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.55} fill="none" />
          ) : null}
          {hat === "none" && hair === "slick" ? (
            <path d="M74 40 Q100 30 128 40 M80 52 Q100 44 122 52" stroke="#FFFFFF" strokeWidth={3} opacity={0.25} fill="none" />
          ) : null}

          {/* Eyes */}
          {mood === "smile" && !blinking ? (
            <>
              <path d="M70 101 Q78 89 86 101" {...line} strokeWidth={5} fill="none" />
              <path d="M114 101 Q122 89 130 101" {...line} strokeWidth={5} fill="none" />
            </>
          ) : (
            <>
              <ellipse cx={78} cy={98} rx={eyeRx} ry={eyeRy} fill={T.ink} />
              <ellipse cx={122} cy={98} rx={eyeRx} ry={eyeRy} fill={T.ink} />
              {mood === "smug" ? (
                <path d="M68 93 L88 93 M112 93 L132 93" {...line} strokeWidth={4} />
              ) : null}
            </>
          )}

          {/* Glasses */}
          {glasses ? (
            <g fill="#FFFFFF" fillOpacity={0.22} stroke={T.ink} strokeWidth={4}>
              <circle cx={78} cy={98} r={17} />
              <circle cx={122} cy={98} r={17} />
              <path d="M95 97 Q100 92 105 97 M61 95 L40 92 M139 95 L160 92" fill="none" />
            </g>
          ) : null}

          {/* Brows */}
          {mood === "smug" ? (
            <>
              <path d="M62 68 Q76 56 90 64" {...line} strokeWidth={4.5} fill="none" />
              <path d="M136 74 L110 72" {...line} strokeWidth={4.5} fill="none" />
            </>
          ) : (
            <>
              <path d={`M64 ${browY} L90 ${browY - browLift}`} {...line} strokeWidth={4.5} fill="none" />
              <path d={`M136 ${browY} L110 ${browY - browLift}`} {...line} strokeWidth={4.5} fill="none" />
            </>
          )}

          {/* Beard (drawn before the mouth so the mouth stays visible) */}
          {beard ? (
            <path d="M36 112 Q44 172 100 180 Q156 172 164 112 Q150 150 100 152 Q50 150 36 112 Z" fill={hairColor} {...line} strokeWidth={4} />
          ) : null}

          {/* Mustache */}
          {mustache ? (
            <path d="M82 120 Q100 110 118 120 Q100 128 82 120 Z" fill={hairColor} {...line} strokeWidth={3} />
          ) : null}

          {/* Mouth */}
          {mood === "shocked" ? (
            <ellipse cx={100} cy={138} rx={9} ry={12 + mouthOpen * 0.3} fill={T.ink} />
          ) : mouthOpen > 1 ? (
            <ellipse cx={100} cy={134} rx={10} ry={mouthOpen / 2 + 2} fill={T.ink} />
          ) : mood === "worried" ? (
            <path d="M88 138 Q100 130 112 138" {...line} strokeWidth={4} fill="none" />
          ) : mood === "smile" ? (
            <path d="M80 126 Q100 152 120 126 Z" fill={T.ink} {...line} strokeWidth={4} />
          ) : mood === "smug" ? (
            <path d="M86 134 Q104 140 118 125" {...line} strokeWidth={4} fill="none" />
          ) : mood === "intense" ? (
            <path d="M89 135 L111 135" {...line} strokeWidth={4} fill="none" />
          ) : (
            <path d="M89 132 Q100 137 111 132" {...line} strokeWidth={4} fill="none" />
          )}

          {/* Hats */}
          {hat === "fedora" ? (
            <g>
              <path d="M50 42 L58 -8 Q100 -24 142 -8 L150 42 Z" fill={C.hair} {...line} />
              <rect x={52} y={22} width={96} height={14} fill="#4A3F36" />
              <ellipse cx={100} cy={44} rx={88} ry={15} fill={C.hair} {...line} />
            </g>
          ) : null}
          {hat === "cap" ? (
            <g>
              <path d="M30 70 Q30 14 100 12 Q168 14 172 64 Q110 50 30 70 Z" fill={C.olive} {...line} />
              <path d="M96 56 Q150 44 188 64 Q150 78 98 66 Z" fill="#4C513A" {...line} />
            </g>
          ) : null}

          {/* Sweat drops */}
          {sweat ? (
            <g>
              <path
                d={`M176 ${44 + (frame % 30)} q8 14 0 20 q-8 -6 0 -20 Z`}
                fill="#BFE0EA"
                {...line}
                strokeWidth={3}
              />
              <path d="M26 54 q7 12 0 17 q-7 -5 0 -17 Z" fill="#BFE0EA" {...line} strokeWidth={3} />
            </g>
          ) : null}
        </g>
      </g>
    </svg>
  );
};
