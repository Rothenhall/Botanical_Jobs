// Fails if sample data is inside the finished build. Run after `npm run build`.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const marker = "BOTANICAL_SAMPLE_DATA"; // written into frontend/mocks/start.ts
const found = [];
let looked = 0;
function look(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { if (!["cache", "dev"].includes(entry.name)) look(path); }
    else if (/\.(js|mjs|html|rsc|json|map)$/.test(entry.name)) { looked++; if (readFileSync(path, "utf8").includes(marker)) found.push(path); }
  }
}
if (!existsSync(".next/BUILD_ID")) { console.error("No build found. Run `npm run build` first."); process.exit(1); }
look(".next");
if (existsSync("public/mockServiceWorker.js")) found.push("public/mockServiceWorker.js");
if (found.length) { console.error(`Sample data is still in this build:\n${found.map((f) => `- ${f}`).join("\n")}`); process.exit(1); }
console.log(`No sample data in the build (${looked} files checked).`);
