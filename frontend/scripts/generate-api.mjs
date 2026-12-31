// Turns the contract into code types, the list of calls, and docs/api/STATUS.md.
//   npm run api:generate   writes the files
//   npm run api:check      fails if the files are out of date
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import openapiTS, { astToString } from "openapi-typescript";
import { contractPath, operationsOf, readContract, root } from "./contract.mjs";

const check = process.argv.includes("--check");
const contract = readContract();
const operations = operationsOf(contract);
const notice = "Generated from docs/api/openapi.yaml by `npm run api:generate`. Do not edit.";

const types = `// ${notice}\n\n${astToString(await openapiTS(pathToFileURL(contractPath)))}`;

const list = `// ${notice}

export const apiBase = ${JSON.stringify(contract.servers[0].url)};
export const contractVersion = ${JSON.stringify(contract.info.version)};

type Operation = { method: "get" | "post" | "put" | "patch" | "delete"; path: string; success: number; status: "mock" | "built" | "live" };

const all = {
${operations.map((o) => `  ${o.id}: { method: "${o.method}", path: "${o.path}", success: ${Object.keys(o.spec.responses).find((code) => code.startsWith("2"))}, status: "${o.status}" },`).join("\n")}
} as const satisfies Record<string, Operation>;

export type OperationId = keyof typeof all;

/** Who answers each call today. To switch one, change its x-status in the contract. */
export const operations: Record<OperationId, Operation> = all;
`;

const count = (s) => operations.filter((o) => o.status === s).length;
const status = `# API status

> ${notice}

Contract version **${contract.info.version}**. ${operations.length} calls: ${count("mock")} on sample data, ${count("built")} built, ${count("live")} live.

| Status | Meaning |
|---|---|
| mock | Sample data answers. The backend does not exist, or has not been checked against the contract. |
| built | The backend passes its contract tests. The frontend still uses sample data. |
| live | The frontend uses the real backend. |

To move a call along, change its \`x-status\` in [openapi.yaml](openapi.yaml), then run \`npm run api:generate\` in \`frontend/\`.
"Reported built" marks calls the product owner says already exist. They still need checking against the contract.
${contract.tags.map((t) => `
## ${t.name}

${t.description}

| Call | What it does | Status | Screens |
|---|---|---|---|
${operations.filter((o) => o.tag === t.name).map((o) => `| \`${o.method.toUpperCase()} ${o.path}\`<br>${o.id} | ${o.summary}${o.deprecated ? " **Going away.**" : ""} | ${o.status}${o.existing ? "<br>Reported built" : ""} | ${o.screens.join(", ")} |`).join("\n")}
`).join("")}`;

let stale = 0;
for (const [file, text] of [
  [`${root}frontend/src/api/generated/types.ts`, types],
  [`${root}frontend/src/api/generated/operations.ts`, list],
  [`${root}docs/api/STATUS.md`, status],
]) {
  if (existsSync(file) && readFileSync(file, "utf8") === text) continue;
  if (check) { stale++; console.error(`Out of date: ${file.slice(root.length)}`); }
  else { writeFileSync(file, text); console.log(`Wrote ${file.slice(root.length)}`); }
}
if (stale) { console.error("Run `npm run api:generate` in frontend/ and commit the result."); process.exit(1); }
if (check) console.log(`Generated files match contract ${contract.info.version} (${operations.length} calls).`);
