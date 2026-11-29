import { writeFileSync } from "node:fs";
const info = {
  version: "0.1.0",
  hash: (process.env.EAS_BUILD_GIT_COMMIT || "").slice(0, 7) || "dev",
  branch: process.env.EAS_BUILD_GIT_REF || "local",
  date: new Date().toISOString(),
  dirty: false,
  bundle: process.env.EAS_BUILD ? "release" : "dev",
  buildId: (process.env.EAS_BUILD_ID || "local").slice(0, 8),
};
writeFileSync(new URL("../src/buildInfo.ts", import.meta.url), `export const BUILD_INFO = ${JSON.stringify(info, null, 2)} as const;\n`);
console.log("build-info", info.hash, info.buildId);
