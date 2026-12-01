import { loadFont as loadSerif } from "@remotion/google-fonts/DMSerifDisplay";
import { loadFont as loadSans } from "@remotion/google-fonts/Roboto";

export const { fontFamily: serif } = loadSerif("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

export const { fontFamily: sans } = loadSans("normal", {
  weights: ["500"],
  subsets: ["latin"],
});

// Bright, flat "Capital Case-style" palette, sampled from their frames:
// warm beige rooms, light greys, pale sky, light cool skin, near-black suits,
// and clean saturated accents. No gradients or texture on top.
export const C = {
  ink: "#1C1C1C",
  skin: "#F4E3D0",
  skinShade: "#EBD5BE",
  hair: "#232323",
  paper: "#F4EEE2",
  wall: "#E2CDA6",
  wallDark: "#D3BB91",
  floor: "#9C7F5E",
  wood: "#9A7552",
  woodDark: "#7A5A3E",
  stone: "#ECEAE6",
  stoneShade: "#D2CFCA",
  sky: "#D6F0F5",
  red: "#C9362C",
  green: "#2E9E5B",
  navy: "#283445",
  brown: "#8A6240",
  grey: "#6A6D72",
  olive: "#5F6B3E",
};

export const STROKE = 3.5;
