// Checks an answer against the contract. Fields the contract does not mention count as mistakes too.
import Ajv from "ajv/dist/2020";
import addFormats from "ajv-formats";
import type { OperationId } from "@/api/generated/operations";
import { operationsOf, readContract } from "../scripts/contract.mjs";

type Node = Record<string, unknown>;

export function checker() {
  const contract = readContract(), calls = new Map(operationsOf(contract).map((o) => [o.id, o.spec]));
  const lookUp = (ref: string) => ref.slice(2).split("/").reduce((node: Node, key) => node[key] as Node, contract);

  /** Writes references out in full and closes every object, so an unknown field is an error. */
  const full = (node: unknown, closed = true): unknown => {
    if (Array.isArray(node)) return node.map((x) => full(x));
    if (!node || typeof node !== "object") return node;
    const n = node as Node;
    if (typeof n.$ref === "string") return full(lookUp(n.$ref), closed);
    const out: Node = {};
    for (const [key, value] of Object.entries(n)) {
      if (["description", "examples", "discriminator"].includes(key)) continue;
      if (key === "allOf") out.allOf = (value as unknown[]).map((x) => full(x, false));
      else if (key === "properties") out.properties = Object.fromEntries(Object.entries(value as Node).map(([name, x]) => [name, full(x)]));
      else out[key] = full(value);
    }
    if (closed && n.allOf) out.unevaluatedProperties = false;
    else if (closed && n.properties && n.additionalProperties === undefined) out.additionalProperties = false;
    return out;
  };

  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  const ready = new Map<string, ReturnType<typeof ajv.compile>>();

  /** An empty list means it matches. */
  return (id: OperationId, status: number, type: string | null, answer: unknown): string[] => {
    const responses = calls.get(id)!.responses as Node, found = (responses[status] ?? responses.default) as Node;
    const response = (typeof found.$ref === "string" ? lookUp(found.$ref) : found) as { content?: Record<string, { schema: Node }> };
    if (!response.content) return (answer as ArrayBuffer).byteLength ? ["Expected an empty answer"] : [];
    const wanted = Object.keys(response.content)[0], got = type?.split(";")[0] ?? "nothing";
    if (wanted !== "*/*" && wanted !== got) return [`Expected ${wanted}, got ${got}`];
    if (wanted !== "application/json") return (answer as ArrayBuffer).byteLength ? [] : ["The file is empty"];
    const key = `${id} ${status}`;
    if (!ready.has(key)) ready.set(key, ajv.compile(full(response.content[wanted].schema) as object));
    const check = ready.get(key)!;
    return check(answer) ? [] : check.errors!.map((e) => `${e.instancePath || "answer"} ${e.message} ${JSON.stringify(e.params)}`);
  };
}
