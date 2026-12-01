// Calligraphy reveal demo with the built-in neutral artwork. Pass `art` to reveal your own logo.
import React from "react";
import { CalligraphyReveal } from "../styles/calligraphy/CalligraphyReveal";

export const CalligraphyDemo: React.FC<{ readonly transparent?: boolean }> = ({ transparent }) => <CalligraphyReveal transparent={transparent} />;
