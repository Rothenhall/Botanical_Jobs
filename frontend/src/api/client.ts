import createClient from "openapi-fetch";
import type { components, paths } from "./generated/types";
import { apiBase } from "./generated/operations";

export type Schemas = components["schemas"];
export type Problem = Schemas["Error"];

const ready: Promise<unknown>[] = [];
if (process.env.NEXT_PUBLIC_SAMPLE_DATA === "on" && typeof window !== "undefined") ready.push(import("../../mocks/start").then((mocks) => mocks.start())); // @sample-data

/** The only way screens talk to the backend. Paths, fields and answers are all checked against the contract. */
export const api = createClient<paths>({
  baseUrl: apiBase,
  fetch: async (request: Request) => {
    await Promise.all(ready);
    return fetch(request);
  },
});

/** A failed call. Decide what to do with `code`, and show `message` to the person. */
export class ApiError extends Error {
  readonly code: Problem["code"] | "offline";
  readonly status: number;
  readonly fields: Problem["fields"];
  readonly applicationId: string | null;
  constructor(status: number, problem: Partial<Problem> | undefined) {
    super(problem?.message ?? "Something went wrong. Try again.");
    this.name = "ApiError";
    this.status = status;
    this.code = problem?.code ?? "server_error";
    this.fields = problem?.fields ?? null;
    this.applicationId = problem?.applicationId ?? null;
  }
}

/** Gives back the answer, or throws an ApiError: `const agent = await answer(api.GET("/agent"))` */
export async function answer<T>(call: Promise<{ data?: T; error?: unknown; response: Response }>): Promise<T> {
  let result;
  try { result = await call; }
  catch { throw Object.assign(new ApiError(0, { message: "You seem to be offline. Check your connection and try again." }), { code: "offline" }); }
  if (!result.response.ok) throw new ApiError(result.response.status, result.error as Partial<Problem> | undefined);
  return result.data as T;
}

/** Addresses for pictures and files, for use in `src` and `href`. */
export const fileUrl = {
  formatPreview: (id: string) => `${apiBase}/formats/${encodeURIComponent(id)}`,
  photo: () => `${apiBase}/photo`,
  document: (id: string) => `${apiBase}/documents/${encodeURIComponent(id)}/file`,
  applicationResume: (id: string) => `${apiBase}/applications/${encodeURIComponent(id)}/resume`,
};

/** Reads a file from the backend, to show it on the page. */
export const openFile = (address: string): Promise<Blob> => answer((async () => {
  await Promise.all(ready);
  const response = await fetch(address);
  return response.ok ? { data: await response.blob(), response } : { error: await response.json().catch(() => undefined), response };
})());

/** Saves a file from the backend to the person's computer. */
export async function download(address: string, name: string) {
  const file = await openFile(address);
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
