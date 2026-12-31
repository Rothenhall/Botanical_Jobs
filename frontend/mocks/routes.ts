// Connects the answers to the network, for every call that is not live yet.
import { http, HttpResponse } from "msw/http";
import { apiBase, operations, type OperationId } from "@/api/generated/operations";
import { handlers, Problem, tick } from "./handlers";
import { save } from "./state";
import type { Handlers } from "./types";

/** Ways to make a call misbehave, to see loading, empty and failed screens. */
export type Mode = "error" | "offline" | "slow" | "empty";
export const modes = new Map<OperationId, Mode>();
export const speed = { min: 150, max: 450 }; // milliseconds each call takes

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export const routes = (Object.keys(operations) as OperationId[]).filter((id) => operations[id].status !== "live").map((id) => {
  const { method, path, success } = operations[id];
  return http[method](`*${apiBase}${path.replace(/\{(\w+)\}/g, ":$1")}`, async ({ request, params }) => {
    const mode = modes.get(id);
    await wait(mode === "slow" ? 5000 : speed.min + Math.random() * (speed.max - speed.min));
    if (mode === "offline") return HttpResponse.error();
    try {
      if (mode === "error") throw new Problem(500, "server_error", "Something went wrong on our side. Try again.");
      tick();
      const handler = handlers[id] as Handlers[OperationId] as (context: unknown) => unknown;
      const body = () => request.json().catch(() => { throw new Problem(422, "validation_failed", "The request could not be read."); });
      const result = await handler({ params, query: new URL(request.url).searchParams, request, body });
      save();
      if (result instanceof Response) return result as never;
      return HttpResponse.json((mode === "empty" ? emptied(result) : result) as never, { status: success });
    } catch (problem) {
      if (!(problem instanceof Problem)) console.error(`Sample data: ${id} failed`, problem);
      const p = problem instanceof Problem ? problem : new Problem(500, "server_error", "The sample data has a fault. See the console.");
      return HttpResponse.json(p.body as never, { status: p.status });
    }
  });
});
const emptied = (value: unknown) => Array.isArray(value) ? [] : value && typeof value === "object" && "items" in value ? { ...value, items: [], ...("total" in value ? { total: 0 } : {}) } : value;
