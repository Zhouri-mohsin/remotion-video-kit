// Midnight style demo: night city, animated characters, gold titles, counters and money flow.
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Cam, CityBg, Count, Grain, In, Label, M, MoneyFlow, Person, StudioBg, Tag, Title, Vignette } from "../styles/midnight/midnight";

export const MIDNIGHT_DEMO_FRAMES = 300;

export const MidnightDemo: React.FC = () => (
  <AbsoluteFill style={{ background: M.bg0 }}>
    <Sequence durationInFrames={150}>
      <Cam d={150} bg={<CityBg moon />}>
        <In at={8} kind="rise" style={{ left: 0, right: 0, top: 160, textAlign: "center" }}>
          <Title size={150}>THE BIG STORY</Title>
        </In>
        <In at={30} kind="fade" style={{ left: 0, right: 0, top: 360, textAlign: "center" }}>
          <Label size={44}>A documentary template for Remotion</Label>
        </In>
        <In at={50} kind="left" style={{ inset: 0 }}>
          <Person x={640} feetY={1000} w={260} suit="#24336B" tie={M.gold} mood="smug" talking />
        </In>
        <In at={60} kind="right" style={{ inset: 0 }}>
          <Person x={1280} feetY={1000} w={260} outfit="cardigan" suit="#8C4B7A" hair="bob" mood="worried" flip />
        </In>
      </Cam>
    </Sequence>
    <Sequence from={150} durationInFrames={150}>
      <Cam d={150} bg={<StudioBg />} shakeAt={[70]}>
        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <MoneyFlow x1={420} y1={640} x2={1500} y2={640} a={10} b={90} n={10} arc={-220} coins />
        </svg>
        <In at={20} kind="pop" style={{ left: 0, right: 0, top: 220, textAlign: "center" }}>
          <Title size={210} color={M.gold} glow={M.gold}>
            $<Count at={20} dur={50} to={2400000000} />
          </Title>
        </In>
        <In at={70} kind="slam" style={{ left: 760, top: 800 }}>
          <Tag color={M.red}>MISSING</Tag>
        </In>
      </Cam>
    </Sequence>
    <Grain />
    <Vignette />
  </AbsoluteFill>
);
