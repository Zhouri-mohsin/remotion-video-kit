// Sketch style demo: graph paper, flat drawings, a study card, a counting number and a caption.
import React from "react";
import { Sequence } from "remotion";
import { Draw, Heart, Page, Person, SAGE_D, TERRA_D } from "../styles/sketch/kit";
import { Crowd, In, Num, Say, StampText, StudySheet } from "../styles/sketch/parts";

export const SKETCH_DEMO_FRAMES = 300;

export const SketchDemo: React.FC = () => (
  <>
    <Sequence durationInFrames={150}>
      <Page caption="فكرة بسيطة تغيّر طريقة تفكيرك" label="١ / ٢" brand="your-channel" d={150}>
        <Draw>
          <In at={6} x={720} y={560}>
            <Person x={720} y={720} s={1.3} shirt={SAGE_D} arm={-120} />
          </In>
          <In at={16} x={1200} y={560}>
            <Person x={1200} y={720} s={1.3} shirt={TERRA_D} hair="long" flip />
          </In>
          <Say at={34} x={760} y={290} tx={560} ty={170} text="مرحبا" />
          <In at={60} x={960} y={330} kind="drop">
            <Heart x={0} y={0} s={1.4} />
          </In>
        </Draw>
      </Page>
    </Sequence>
    <Sequence from={150} durationInFrames={150}>
      <Page caption="الأرقام تحكي القصة" label="٢ / ٢" brand="your-channel" d={150}>
        <Draw>
          <StudySheet at={4} x={560} y={460} journal="Journal of Examples" title={["A short study title", "on two lines"]} authors="Doe & Roe" year={2024} mark={40} />
          <Crowd at={20} x={1340} y={420} count={15} cols={5} />
          <StampText at={90} x={560} y={760}>PROVEN</StampText>
        </Draw>
        <Num at={50} x={1340} y={640} count={73} prefix="%" label="من الناس" size={150} />
      </Page>
    </Sequence>
  </>
);
