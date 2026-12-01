// Dossier style demo: torn paper strips, taped photo prints, a study card, a counter and a stamp.
import React from "react";
import { Sequence } from "remotion";
import { Counter, Marker, Print, Scene, Slam, Strip, Study } from "../styles/dossier/motion";

export const DOSSIER_DEMO_FRAMES = 300;

export const DossierDemo: React.FC = () => (
  <>
    <Sequence durationInFrames={150}>
      <Scene d={150}>
        <Print src="demo/handshake.jpg" at={4} cx={560} cy={470} w={620} h={420} rotate={-4} />
        <Print src="demo/contract.jpg" at={22} cx={1340} cy={430} w={560} h={380} rotate={3} />
        <Strip at={46} cx={960} cy={820} size={96}>
          الصفقة <Marker at={70}>السرية</Marker>
        </Strip>
        <Slam at={100} cx={1420} cy={760} rotate={-10}>CLASSIFIED</Slam>
      </Scene>
    </Sequence>
    <Sequence from={150} durationInFrames={150}>
      <Scene d={150}>
        <Study at={4} cx={640} cy={520} journal="Journal of Examples" title="A study title goes here" authors="Doe, Roe & Poe" year="2024" yearAt={30} markAt={50} />
        <Print src="demo/money.jpg" at={20} cx={1380} cy={380} w={520} h={360} rotate={4} />
        <Counter at={40} to={87} every={1} cx={1380} cy={790} w={420} h={200} size={150} />
      </Scene>
    </Sequence>
  </>
);
