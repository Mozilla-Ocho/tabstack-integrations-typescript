import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  // The private core package is bundled in. Everything else stays external: @tabstack/sdk and zod
  // are direct dependencies, and @earendil-works/pi-coding-agent and typebox are peers supplied by Pi.
  noExternal: ["@tabstack/integrations-core"],
});
