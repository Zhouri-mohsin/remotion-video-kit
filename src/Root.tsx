import React from "react";
import { Composition, Folder } from "remotion";
import { CalligraphyDemo } from "./demos/CalligraphyDemo";
import { DOSSIER_DEMO_FRAMES, DossierDemo } from "./demos/DossierDemo";
import { MIDNIGHT_DEMO_FRAMES, MidnightDemo } from "./demos/MidnightDemo";
import { SKETCH_DEMO_FRAMES, SketchDemo } from "./demos/SketchDemo";
import { CALLIGRAPHY_FRAMES } from "./styles/calligraphy/CalligraphyReveal";

const HD = { fps: 30, width: 1920, height: 1080 } as const;

export const RemotionRoot: React.FC = () => (
  <Folder name="Demos">
    <Composition id="Sketch" component={SketchDemo} durationInFrames={SKETCH_DEMO_FRAMES} {...HD} />
    <Composition id="Midnight" component={MidnightDemo} durationInFrames={MIDNIGHT_DEMO_FRAMES} {...HD} />
    <Composition id="Dossier" component={DossierDemo} durationInFrames={DOSSIER_DEMO_FRAMES} {...HD} />
    <Composition id="Calligraphy" component={CalligraphyDemo} durationInFrames={CALLIGRAPHY_FRAMES} {...HD} />
    <Composition id="CalligraphyVertical" component={CalligraphyDemo} durationInFrames={CALLIGRAPHY_FRAMES} fps={30} width={1080} height={1920} />
  </Folder>
);
