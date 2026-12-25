import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  // tsup wipes dist on every build, so regenerate the distributable
  // stylesheet after each (re)build, including watch mode.
  onSuccess: "node scripts/build-css.mjs",
  splitting: false,
  sourcemap: true,
  treeshake: true,
  external: ["react", "react-dom", "motion", "motion/react"],
});
