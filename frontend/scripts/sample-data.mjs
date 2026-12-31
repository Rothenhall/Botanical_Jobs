// Puts the sample data's browser files in public/, or takes them out. Both are ignored by git.
//   node scripts/sample-data.mjs on | off
import { cpSync, mkdirSync, rmSync } from "node:fs";

const files = ["public/mockServiceWorker.js", "public/_sample"];
for (const file of files) rmSync(file, { recursive: true, force: true });
if (process.argv[2] === "on") {
  mkdirSync("public", { recursive: true });
  cpSync("node_modules/msw/lib/mockServiceWorker.js", files[0]);
  cpSync("mocks/assets", files[1], { recursive: true });
}
