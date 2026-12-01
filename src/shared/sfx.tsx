// Synthesized sound effects (no samples, no licensing). Regenerate with: python3 scripts/sfx.py
import { Audio } from "@remotion/media";
import React from "react";
import { Sequence, staticFile } from "remotion";

export type SfxName = "thud" | "pop" | "whoosh" | "cash" | "typewriter" | "gavel" | "camera" | "crash" | "shred";

/** Default level of each effect, tuned to sit under the narration. */
const LEVEL: Record<SfxName, number> = {
  thud: 0.3,
  pop: 0.14,
  whoosh: 0.32,
  cash: 0.27,
  typewriter: 0.28,
  gavel: 0.38,
  camera: 0.2,
  crash: 0.24,
  shred: 0.22,
};

/** Turn every effect up or down at once. */
export const SFX_MASTER = 1;

/** Plays a sound effect at local frame `at`. */
export const Sfx: React.FC<{ readonly at: number; readonly name: SfxName; readonly volume?: number }> = ({ at, name, volume }) =>
  at < 0 || !Number.isFinite(at) ? null : (
    <Sequence name={`sfx ${name}`} from={Math.round(at)} layout="none">
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={(volume ?? LEVEL[name]) * SFX_MASTER} />
    </Sequence>
  );
