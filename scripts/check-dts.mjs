// Post-build check: fails if any published adapter's emitted .d.ts or .d.cts still imports the
// private @tabstack/integrations-core package. Core is bundled into each adapter and never
// published, so a bare import there breaks the adapter's types for every consumer.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const CORE = "@tabstack/integrations-core";
const root = fileURLToPath(new URL("../packages/", import.meta.url));
const offenders = [];
let checked = 0;

for (const pkg of readdirSync(root)) {
  const manifest = join(root, pkg, "package.json");
  if (!existsSync(manifest)) continue;
  if (JSON.parse(readFileSync(manifest, "utf8")).private) continue;
  const dist = join(root, pkg, "dist");
  const files = existsSync(dist)
    ? readdirSync(dist).filter((f) => f.endsWith(".d.ts") || f.endsWith(".d.cts"))
    : [];
  if (files.length === 0) {
    offenders.push(`packages/${pkg}/dist: no .d.ts or .d.cts files (run pnpm build first)`);
    continue;
  }
  for (const f of files) {
    checked++;
    if (readFileSync(join(dist, f), "utf8").includes(CORE)) {
      offenders.push(`packages/${pkg}/dist/${f}: references ${CORE}`);
    }
  }
}

if (offenders.length > 0) {
  console.error(`check-dts: ${offenders.length} problem(s):\n  ${offenders.join("\n  ")}`);
  process.exit(1);
}
console.log(`check-dts: ${checked} declaration files, none reference ${CORE}`);
