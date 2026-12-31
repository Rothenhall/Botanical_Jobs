// Makes every call in the contract and checks each answer against it, field by field.
//   npm run test:contract                                      checks the sample data
//   API_BASE_URL=http://localhost:8000 npm run test:contract   checks the real backend
// The real backend needs a test account filled as described in docs/BACKEND_HANDOVER.md. The calls change its data.
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { apiBase, operations, type OperationId } from "@/api/generated/operations";
import { checker } from "./checker";

const real = process.env.API_BASE_URL;
const base = `${real ?? "http://sample.test"}${apiBase}`;
const only = process.env.API_ONLY?.split(","); // check just these calls: API_ONLY=listFormats,getPhoto
const stopping: (() => void)[] = [];

beforeAll(async () => {
  if (!real) stopping.push(await (await import("../mocks/node")).startInNode()); // @sample-data
});
afterAll(() => stopping.forEach((stop) => stop()));

type Options = { params?: Record<string, string>; query?: string; json?: unknown; body?: BodyInit; type?: string; expect?: number };
const matches = checker();

/** Makes one call and checks the status, the type and every field of the answer. */
async function call(id: OperationId, o: Options = {}) {
  const { method, path, success } = operations[id], headers = new Headers();
  if (process.env.API_COOKIE) headers.set("Cookie", process.env.API_COOKIE);
  if (o.json !== undefined) headers.set("Content-Type", "application/json");
  if (o.type) headers.set("Content-Type", o.type);
  const url = base + path.replace(/\{(\w+)\}/g, (_, name) => encodeURIComponent(o.params?.[name] ?? "missing")) + (o.query ? `?${o.query}` : "");
  const response = await fetch(url, { method: method.toUpperCase(), headers, body: o.json !== undefined ? JSON.stringify(o.json) : o.body });
  const wanted = o.expect ?? success, isJson = response.headers.get("Content-Type")?.includes("json");
  const answer = isJson ? await response.json() : await response.arrayBuffer();
  expect(response.status, `${id} answered ${response.status}: ${isJson ? JSON.stringify(answer).slice(0, 300) : "no JSON"}`).toBe(wanted);
  expect(matches(id, response.status, response.headers.get("Content-Type"), answer), `${id} does not match the contract`).toEqual([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- already checked against the contract above
  return answer as any;
}
const first = async (id: OperationId, query = "", where: (x: { [key: string]: unknown }) => unknown = () => true) => {
  const found = (await call(id, { query })).items.find(where);
  expect(found, `The test account has nothing for ${id}?${query}`).toBeTruthy();
  return found;
};
const application = (query: string, where?: Parameters<typeof first>[2]) => first("listApplications", `pageSize=100&${query}`, where);
const decision = (kind: string, where?: Parameters<typeof first>[2]) => first("listDecisions", `pageSize=100&kind=${kind}`, where);
const skip = { reason: null, neverApplyToCompany: false };
const missing = { params: { id: "does-not-exist" }, expect: 404 };
const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xff, 0xd9]);
const upload = (name: string) => { const form = new FormData(); form.append("file", new Blob(["Experience: 6 years"], { type: "text/plain" }), name); return form; };
/** Adds an entry, changes it, deletes it and brings it back. */
async function entry(add: OperationId, update: OperationId, remove: OperationId, list: OperationId, json: object, change: object) {
  const { id } = await call(add, { json });
  expect(await call(update, { params: { id }, json: change })).toMatchObject(change);
  const { undo } = await call(remove, { params: { id } });
  await call("undoChange", { params: { token: undo.token } });
  expect((await call(list)).items.some((x: { id: string }) => x.id === id)).toBe(true);
  await call(remove, { params: { id } });
  await call(update, { ...missing, json: change });
}

// One entry per call. A call added to the contract without a test here does not compile.
const tests: Record<OperationId, () => Promise<unknown>> = {
  getAgent: () => call("getAgent"),
  pauseAgent: async () => expect((await call("pauseAgent")).status).toBe("paused"),
  resumeAgent: async () => expect((await call("resumeAgent")).status).toBe("running"),
  runAgentOnce: async () => { await call("pauseAgent"); await call("runAgentOnce"); await call("runAgentOnce", { expect: 409 }); },
  stopAgent: async () => { expect((await call("stopAgent")).status).toMatch(/stopping|stopped/); await call("runAgentOnce", { expect: 409 }); await call("resumeAgent"); },
  getOverview: async () => { const o = await call("getOverview"); expect(o.openDecisions).toBe(o.manualSteps + o.unansweredQuestions + o.awaitingApproval); },
  listActivity: async () => { const p = await call("listActivity", { query: "page=2&pageSize=3" }); expect([p.page, p.pageSize, p.items.length]).toEqual([2, 3, 3]); },
  undoChange: async () => {
    const a = await application("stage=reply"), { undo } = await call("updateApplication", { params: { id: a.id }, json: { note: "Changed" } });
    await call("undoChange", { params: { token: undo.token } });
    expect((await call("getApplication", { params: { id: a.id } })).note).toBe(a.note);
    await call("undoChange", { params: { token: undo.token }, expect: 410 });
  },
  listApplications: async () => {
    for (const stage of ["queued", "applying", "applied", "reply", "interview", "finished"]) for (const a of (await call("listApplications", { query: `stage=${stage}&pageSize=100` })).items) expect(a.stage).toBe(stage);
    const several = (await call("listApplications", { query: "stage=reply&stage=interview&pageSize=100" })).items.map((a: { stage: string }) => a.stage);
    expect(new Set(several)).toEqual(new Set(["reply", "interview"]));
    for (const sort of ["updated", "submitted", "match", "company", "due", "next"]) await call("listApplications", { query: `sort=${sort}` });
    for (const filter of ["needsAttention=true", "due=true", "checkIn=true", "submitted=today", "q=engineer"]) await application(filter);
  },
  addApplication: async () => {
    const url = `https://northwind.example/careers/engineer-${Date.now()}`, a = await call("addApplication", { json: { url } });
    expect([a.stage, a.origin]).toEqual(["queued", "link"]);
    expect(await call("addApplication", { json: { url }, expect: 409 })).toMatchObject({ code: "duplicate_application", applicationId: a.id });
    expect((await call("addApplication", { json: { url: "not a link" }, expect: 422 })).code).toBe("invalid_link");
  },
  getApplication: async () => { for (const a of (await call("listApplications", { query: "pageSize=100" })).items) await call("getApplication", { params: { id: a.id } }); await call("getApplication", missing); },
  updateApplication: async () => {
    const a = await application("stage=applied"), params = { id: a.id };
    expect((await call("updateApplication", { params, json: { stage: "finished" }, expect: 422 })).code).toBe("validation_failed");
    expect((await call("updateApplication", { params, json: { stage: "interview", note: "First call", dueAt: "2030-01-01T10:00:00Z" } })).application).toMatchObject({ stage: "interview", note: "First call" });
    expect((await call("updateApplication", { params, json: { stage: "finished", outcome: "offer" } })).application).toMatchObject({ outcome: "offer", note: "", dueAt: null });
  },
  skipApplication: async () => {
    const a = await application("stage=queued"), sent = await application("stage=applied");
    expect((await call("skipApplication", { params: { id: a.id }, json: { ...skip, reason: "wrong_role" } })).application).toMatchObject({ stage: "finished", outcome: "skipped" });
    await call("skipApplication", { params: { id: sent.id }, json: skip, expect: 409 });
  },
  markApplicationSubmitted: async () => {
    const a = await application("stage=applying&needsAttention=true"), params = { id: a.id };
    expect((await call("markApplicationSubmitted", { params })).application).toMatchObject({ stage: "applied", submittedBy: "you", decisionId: null });
    await call("markApplicationSubmitted", { params, expect: 409 });
  },
  checkInApplication: async () => { const a = await application("checkIn=true"); expect((await call("checkInApplication", { params: { id: a.id }, json: { result: "no_reply" } })).application.checkIn).toBe(false); },
  getFollowUpDraft: async () => call("getFollowUpDraft", { params: { id: (await application("stage=applied")).id } }),
  getPreparation: async () => call("getPreparation", { params: { id: (await application("stage=interview")).id } }),
  getApplicationResume: async () => { await call("getApplicationResume", { params: { id: (await application("stage=applied", (a) => a.submittedBy === "agent")).id } }); await call("getApplicationResume", missing); },
  getResults: async () => {
    const byMatch = await call("getResults", { query: "groupBy=match" }), byDay = await call("getResults", { query: "groupBy=day&days=30" });
    expect(byDay.groups).toHaveLength(30);
    expect(byMatch.stages.reduce((n: number, s: { count: number }) => n + s.count, 0)).toBe(byMatch.sent);
  },
  listDecisions: async () => { for (const kind of ["question", "manual", "review"]) for (const d of (await call("listDecisions", { query: `kind=${kind}` })).items) expect(d.kind).toBe(kind); },
  answerDecision: async () => {
    const d = await decision("question", (x) => x.conflict), params = { id: d.id as string };
    await call("answerDecision", { params, json: { answer: "", saveForReuse: true }, expect: 422 });
    await call("answerDecision", { params, json: { answer: "30 days", saveForReuse: true } });
    expect((await call("listFacts")).items.find((f: { label: string }) => f.label === d.factLabel)).toMatchObject({ value: "30 days", conflict: null });
    expect((await call("answerDecision", { params, json: { answer: "Again", saveForReuse: false }, expect: 409 })).code).toBe("decision_closed");
  },
  clearManualStep: async () => {
    const email = await decision("manual", (d) => d.step === "email_code"), unsure = await decision("manual", (d) => d.step === "unconfirmed");
    await call("clearManualStep", { params: { id: email.id }, json: { code: null, arrived: null }, expect: 422 });
    await call("clearManualStep", { params: { id: email.id }, json: { code: "123456", arrived: null } });
    await call("clearManualStep", { params: { id: unsure.id }, json: { code: null, arrived: null }, expect: 422 });
    const again = await call("clearManualStep", { params: { id: unsure.id }, json: { code: null, arrived: false } });
    expect(again.applications[0]).toMatchObject({ stage: "applying", decisionId: null }); // to be sent once more
    await call("undoChange", { params: { token: again.undo.token } });
    expect((await call("clearManualStep", { params: { id: unsure.id }, json: { code: null, arrived: true } })).applications[0]).toMatchObject({ stage: "applied" });
  },
  approveSubmission: async () => {
    const d = await decision("review"), { applications, undo } = await call("approveSubmission", { params: { id: d.id }, json: { alwaysSend: false } });
    expect(applications[0].stage).toBe("applying"); // not sent while it can still be undone
    await call("undoChange", { params: { token: undo.token } });
    expect((await decision("review", (x) => x.id === d.id)).id).toBe(d.id);
  },
  postponeDecision: async () => {
    const d = (await call("listDecisions", { query: "pageSize=100" })).items[0];
    await call("postponeDecision", { params: { id: d.id }, json: undefined });
    expect((await call("listDecisions", { query: "pageSize=100" })).items.at(-1).id).toBe(d.id);
  },
  skipDecision: async () => { const d = await decision("question"); for (const a of (await call("skipDecision", { params: { id: d.id }, json: skip })).applications) expect(a.outcome).toBe("skipped"); },
  getProfile: () => call("getProfile"),
  saveProfile: async () => {
    const { profile, autoSubmit, formats } = await call("getProfile");
    expect(await call("saveProfile", { json: { profile, autoSubmit: !autoSubmit, formats } })).toMatchObject({ profile, autoSubmit: !autoSubmit, formats });
    await call("saveProfile", { json: { profile, autoSubmit, formats } });
    await call("saveProfile", { json: { profile, autoSubmit, formats: [] }, expect: 422 });
  },
  completeOnboarding: async () => { const a = await call("completeOnboarding"); expect(a.onboardedAt).toBeTruthy(); expect((await call("completeOnboarding")).onboardedAt).toBe(a.onboardedAt); },
  listFacts: () => call("listFacts"),
  findFirstMatches: async () => { const { items } = await call("findFirstMatches"); expect(items.length).toBeLessThanOrEqual(3); for (const a of items) expect(a.stage).toBe("queued"); },
  addFact: async () => { const label = `Test ${Date.now()}`, f = await call("addFact", { json: { label, value: "Yes" } }); await call("addFact", { json: { label, value: "No" }, expect: 409 }); await call("deleteFact", { params: { id: f.id } }); },
  updateFact: () => entry("addFact", "updateFact", "deleteFact", "listFacts", { label: `Test ${Date.now()}`, value: "Yes" }, { value: "No" }),
  deleteFact: () => call("deleteFact", missing),
  listAnswers: () => call("listAnswers"),
  addAnswer: () => entry("addAnswer", "updateAnswer", "deleteAnswer", "listAnswers", { title: "Test", text: "Some text" }, { text: "Other text" }),
  updateAnswer: () => call("updateAnswer", { ...missing, json: { text: "x" } }),
  deleteAnswer: () => call("deleteAnswer", missing),
  listLinks: () => call("listLinks"),
  addLink: async () => { await entry("addLink", "updateLink", "deleteLink", "listLinks", { url: "https://test.example/me" }, { label: "Mine" }); await call("addLink", { json: { url: "nope" }, expect: 422 }); },
  updateLink: () => call("updateLink", { ...missing, json: { label: "x" } }),
  deleteLink: () => call("deleteLink", missing),
  listDocuments: async () => expect((await call("listDocuments")).items.filter((d: { isDefault: boolean }) => d.isDefault).length).toBeLessThanOrEqual(1),
  uploadDocument: async () => { const { document, source } = await call("uploadDocument", { body: upload("notes.txt") }); expect(document.sourceId).toBe(source.id); await call("uploadDocument", { body: upload("picture.heic"), expect: 415 }); await call("deleteDocument", { params: { id: document.id } }); },
  updateDocument: async () => { const d = await first("listDocuments", "", (x) => x.type === "resume" && !x.isDefault), old = await first("listDocuments", "", (x) => x.isDefault); for (const x of [d, old]) expect((await call("updateDocument", { params: { id: x.id }, json: { isDefault: true } })).isDefault).toBe(true); },
  deleteDocument: () => call("deleteDocument", missing),
  getDocumentFile: async () => { await call("getDocumentFile", { params: { id: (await first("listDocuments")).id } }); await call("getDocumentFile", missing); },
  listSources: () => call("listSources"),
  addNote: async () => {
    const label = `Pasted ${Date.now()}`; let s = await call("addNote", { json: { text: `${label}: 12` } });
    for (let i = 0; i < 40 && s.status === "processing"; i++) { await new Promise((done) => setTimeout(done, 500)); s = await call("getSource", { params: { id: s.id } }); }
    expect(s).toMatchObject({ status: "ready", addedFacts: 1 });
    await call("deleteFact", { params: { id: (await first("listFacts", "", (f) => f.label === label)).id } });
  },
  getSource: async () => { await call("getSource", { params: { id: (await first("listSources")).id } }); await call("getSource", missing); },
  listFormats: async () => { const f = await call("listFormats"); expect(new Set(f.map((x: { id: string }) => x.id)).size).toBe(f.length); },
  saveFormatPicks: async () => {
    const { formats } = await call("getProfile"), all = await call("listFormats");
    await call("saveFormatPicks", { json: { formats: [all[2].id] } });
    expect((await call("getProfile")).formats).toEqual([all[2].id]);
    await call("saveFormatPicks", { json: { formats } });
    await call("saveFormatPicks", { json: { formats: [] }, expect: 422 });
  },
  getFormatPreview: async () => { await call("getFormatPreview", { params: { id: (await call("listFormats"))[0].id } }); await call("getFormatPreview", missing); },
  getPhoto: async () => { await call("deletePhoto"); await call("getPhoto", { expect: 404 }); },
  savePhoto: async () => { await call("savePhoto", { body: jpeg, type: "image/jpeg" }); expect(new Uint8Array(await call("getPhoto")).length).toBeGreaterThan(0); await call("savePhoto", { body: "not a picture", type: "image/jpeg", expect: 415 }); },
  deletePhoto: async () => { await call("deletePhoto"); await call("getPhoto", { expect: 404 }); },
  listMessages: () => call("listMessages"),
  sendMessage: async () => { const m = await call("sendMessage", { json: { text: "What do you know about me?", context: { screen: "live", applicationId: null, decisionId: null } } }); expect([m.question.from, m.reply.from]).toEqual(["you", "agent"]); },
  clearMessages: async () => { await call("clearMessages"); expect((await call("listMessages")).items).toEqual([]); },
};

describe(`Contract, checked on ${real ?? "the sample data"}`, () => {
  for (const [id, run] of Object.entries(tests)) test.skipIf(only && !only.includes(id))(id, async () => { await run(); });
});
