// Starts the sample data in the browser. src/api/client.ts loads this file, and nothing else in src/ knows about it.
import { setupWorker } from "msw/browser";
import { operations, type OperationId } from "@/api/generated/operations";
import { modes, routes, speed, type Mode } from "./routes";
import { reset } from "./state";

const KEY = "botanical-sample-modes";
const remember = () => sessionStorage.setItem(KEY, JSON.stringify([...modes]));

/** For testers, in the browser console. See docs/SAMPLE_DATA.md. */
const controls = {
  /** sampleData.set("listFormats", "error"), or null to put it right again */
  set(id: OperationId, mode: Mode | null) {
    if (!(id in operations)) throw new Error(`No call named ${id}. See docs/api/STATUS.md.`);
    if (mode) modes.set(id, mode); else modes.delete(id);
    remember();
  },
  /** Everything works again, and the sample starts over */
  reset() { modes.clear(); remember(); reset("sample"); location.reload(); },
  /** A new account, to see onboarding */
  newAccount() { modes.clear(); remember(); reset("new account"); location.reload(); },
  /** Set up, but nothing found, sent or saved yet, to see every screen empty */
  emptyAccount() { modes.clear(); remember(); reset("empty account"); location.reload(); },
  speed,
};

export async function start() {
  for (const [id, mode] of JSON.parse(sessionStorage.getItem(KEY) ?? "[]")) modes.set(id, mode);
  // The same from the address bar: ?sample=listFormats:error,getPhoto:slow
  for (const pair of new URLSearchParams(location.search).get("sample")?.split(",") ?? []) { const [id, mode] = pair.split(":"); controls.set(id as OperationId, mode as Mode); }
  Object.assign(window, { sampleData: controls });
  await setupWorker(...routes).start({ onUnhandledFrame: "bypass", quiet: true });
  console.info("BOTANICAL_SAMPLE_DATA is on. Type sampleData in the console to control it.");
}
