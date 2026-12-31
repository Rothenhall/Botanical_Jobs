// Compares the contract with the one on the main branch.
//   - A changed contract needs a new version number, and a changelog entry for that version.
//   - A call the backend has built may only be removed after it was marked `deprecated: true`.
// Moving a call between mock, built and live is not a contract change, so it needs neither.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { operationsOf, readContract, root } from "./contract.mjs";

const base = process.argv[2] ?? "origin/main";
const git = (...args) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

const now = readContract();
const version = now.info.version;
const problems = [];
const changelogPath = `${root}docs/api/CHANGELOG.md`;
const changelog = existsSync(changelogPath) ? readFileSync(changelogPath, "utf8") : "";
if (!changelog.includes(`\n## ${version} `)) problems.push(`docs/api/CHANGELOG.md has no entry for ${version}. Add "## ${version} (date)".`);

let before = null;
try { before = readContract(git("show", `${base}:docs/api/openapi.yaml`)); }
catch { console.log(`No contract on ${base} to compare with. Checked the changelog only.`); }

if (before) {
  const plain = (c) => JSON.stringify(c, (key, value) => (key === "x-status" || key === "x-screens" ? undefined : value));
  if (plain(before) !== plain(now) && before.info.version === version) problems.push(`The contract changed but its version is still ${version}. Raise info.version.`);
  const ids = new Set(operationsOf(now).map((o) => o.id));
  for (const old of operationsOf(before)) {
    if (!ids.has(old.id) && old.status !== "mock" && !old.deprecated) problems.push(`${old.id} is ${old.status} and was removed without a warning. Mark it "deprecated: true" first and remove it in a later version.`);
  }
}
if (problems.length) { console.error(problems.map((p) => `- ${p}`).join("\n")); process.exit(1); }
console.log(`Contract ${version} is recorded properly.`);
