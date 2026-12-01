// All configuration options: https://remotion.dev/docs/config
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// Grain/noise effects draw with WebGL.
Config.setChromiumOpenGlRenderer("angle");
