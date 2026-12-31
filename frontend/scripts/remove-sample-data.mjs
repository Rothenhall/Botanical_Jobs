// Takes the sample data out of the project for good, once every call is live.
//   npm run sample-data:remove
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { operationsOf, readContract } from "./contract.mjs";

const waiting = operationsOf(readContract()).filter((o) => o.status !== "live");
if (waiting.length && !process.argv.includes("--force")) {
  console.error(`Nothing was removed. ${waiting.length} calls are not live yet:\n${waiting.map((o) => `- ${o.id} (${o.status})`).join("\n")}`);
  process.exit(1);
}

// 1. Lines marked @sample-data
const clean = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { clean(path); continue; }
    if (!/\.tsx?$/.test(entry.name)) continue;
    const lines = readFileSync(path, "utf8").split("\n"), kept = lines.filter((l) => !l.includes("// @sample-data"));
    if (kept.length < lines.length) { writeFileSync(path, kept.join("\n")); console.log(`Took ${lines.length - kept.length} line out of ${path}`); }
  }
};
clean("src"); clean("tests");

// 2. Files that only serve the sample data
for (const path of ["mocks", "public/_sample", "public/mockServiceWorker.js", ".env.demo", ".env.development", ".env.production", "scripts/sample-data.mjs", "scripts/check-build.mjs", "scripts/remove-sample-data.mjs", "tests/screens", "playwright.config.ts"]) rmSync(path, { recursive: true, force: true });

// 3. Commands and the mock library
const file = JSON.parse(readFileSync("package.json", "utf8"));
Object.assign(file.scripts, { dev: "next dev", build: "next build" });
delete file.scripts["build:demo"]; delete file.scripts["test:screens"]; delete file.scripts["sample-data:remove"];
writeFileSync("package.json", `${JSON.stringify(file, null, 2)}\n`);
execFileSync("npm", ["uninstall", "msw", "@playwright/test", "@axe-core/playwright"], { stdio: "inherit", shell: process.platform === "win32" });
console.log("Sample data removed. Run `npm run check` with API_BASE_URL set, then `npm run build`.");
