// Reads the contract. Shared by the other scripts and by the mock tests.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

export const root = fileURLToPath(new URL("../../", import.meta.url));
export const contractPath = `${root}docs/api/openapi.yaml`;
export const statuses = ["mock", "built", "live"];

export const readContract = (text = readFileSync(contractPath, "utf8")) => parse(text);

/** Every call in the contract, in file order. */
export function operationsOf(contract) {
  const found = [];
  for (const [path, item] of Object.entries(contract.paths)) {
    for (const method of ["get", "post", "put", "patch", "delete"]) {
      const op = item[method];
      if (!op) continue;
      if (!statuses.includes(op["x-status"])) throw new Error(`${op.operationId}: x-status must be one of ${statuses.join(", ")}`);
      if (!op["x-screens"]?.length) throw new Error(`${op.operationId}: x-screens is missing`);
      found.push({
        id: op.operationId, method, path, tag: op.tags[0], summary: op.summary, status: op["x-status"],
        screens: op["x-screens"], existing: op["x-source"] === "existing", deprecated: !!op.deprecated, spec: op,
      });
    }
  }
  return found;
}
