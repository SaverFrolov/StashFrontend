import { writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
const g = (c) => { try { return execSync(c, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return ""; } };
const info = {
  version: process.env.npm_package_version || "0.1.4",
  hash: process.env.EAS_BUILD_GIT_COMMIT ? process.env.EAS_BUILD_GIT_COMMIT.slice(0, 7) : (g("git rev-parse --short HEAD") || "dev"),
  branch: g("git rev-parse --abbrev-ref HEAD") || "desktop-build-update",
  buildId: process.env.EAS_BUILD_ID || "local",
  date: new Date().toISOString(),
  dirty: g("git status --porcelain") !== "",
  bundle: process.env.EAS_BUILD_ID ? "release" : "dev",
};
writeFileSync(new URL("../src/buildInfo.ts", import.meta.url), `export const BUILD_INFO = ${JSON.stringify(info, null, 2)} as const;\n`);
console.log("[build-info]", info.hash, info.bundle, info.date);
