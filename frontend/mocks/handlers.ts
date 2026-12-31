// One answer for every call in the contract. TypeScript checks that none is missing and that each has the right shape.
import { agent, answerWaiting, hasDefaultResume, log, note, run, setStatus, settle, skip, submit, tick, useAnswer } from "./agent";
import { newApplication, slug, type StoredDecision } from "./data/applications";
import { formats } from "./data/formats";
import { YOU } from "./data/profile";
import { bytes, formatPicture, pdf } from "./files";
import * as store from "./state";
import { decision, detail, find, iso, newId, snapshot, state, summary } from "./state";
import type { Handlers, Schemas } from "./types";

/** A failure, in the one shape the contract allows. Thrown, so it can come from anywhere. */
export class Problem extends Error {
  constructor(readonly status: number, readonly code: Schemas["Error"]["code"], message: string, readonly more: Partial<Schemas["Error"]> = {}) { super(message); }
  get body(): Schemas["Error"] { return { code: this.code, message: this.message, fields: null, applicationId: null, ...this.more }; }
}
const must = <T,>(value: T | undefined, what: string): T => { if (value === undefined) throw new Problem(404, "not_found", `That ${what} no longer exists.`); return value; };
const wrong = (message: string, fields: Record<string, string> | null = null) => new Problem(422, "validation_failed", message, { fields });

function page<T>(all: T[], query: URLSearchParams) {
  const number = Math.max(1, Number(query.get("page")) || 1), size = Math.min(100, Math.max(1, Number(query.get("pageSize")) || 20));
  return { items: all.slice((number - 1) * size, number * size), page: number, pageSize: size, total: all.length };
}
const application = (id: string) => must(find(id), "application");
const unsent = (id: string) => { const a = application(id); if (a.submittedAt) throw new Problem(409, "already_submitted", `${a.company} already has an application from you.`); return a; };
function open<K extends StoredDecision["kind"]>(id: string, kind?: K) {
  const d = state.decisions.find((x) => x.id === id);
  if (!d) throw new Problem(409, "decision_closed", "This was already settled.");
  if (kind && d.kind !== kind) throw wrong("That action does not fit this decision.");
  return d as Extract<StoredDecision, { kind: K }>;
}
const remove = <T extends { id: string }>(list: T[], id: string) => { must(list.find((x) => x.id === id), "entry"); const undoable = snapshot(); list.splice(list.findIndex((x) => x.id === id), 1); return { undo: undoable() }; };
const link = (text: string) => {
  try { const u = new URL(/^[a-z]+:\/\//i.test(text.trim()) ? text.trim() : `https://${text.trim()}`); if (/^https?:$/.test(u.protocol) && u.hostname.includes(".")) return u; } catch { /* falls through */ }
  throw new Problem(422, "invalid_link", "That doesn’t look like a web address. Copy the full link.");
};
const title = (text: string) => text.replace(/[-_+]+/g, " ").trim().replace(/\b[a-z]/g, (c) => c.toUpperCase());
const picks = (ids: string[]) => { if (!ids?.length || ids.some((id) => !formats.some((f) => f.id === id))) throw wrong("Pick at least one format from the list.", { formats: "Pick at least one." }); return [...new Set(ids)]; };
const replied = (a: { stage: string; outcome: string | null }) => ["reply", "interview"].includes(a.stage) || a.outcome === "offer";

/** Reads "Label: value" lines as facts and longer paragraphs as answers. */
function read(source: Schemas["Source"]) {
  const from: Schemas["SourceRef"] = { kind: "source", sourceId: source.id, name: source.name };
  const text = source.text ?? (state.facts.length ? "" : "Current title: Product engineer\nExperience: 6 years\nLocation: Pune, India\nMain stack: TypeScript, React, Python, Postgres\nEducation: B.Tech, Computer Science");
  const prose: string[] = [];
  for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const m = line.match(/^([^:]{2,40}):\s*(\S.{0,199})$/);
    if (!m) { prose.push(line); continue; }
    const old = store.fact(m[1]);
    if (!old) { state.facts.push({ id: newId("fact"), label: m[1], value: m[2], source: from, conflict: null }); source.addedFacts++; answerWaiting(m[1]); }
    else if (old.value.toLowerCase() !== m[2].toLowerCase()) { old.conflict = { value: m[2], source: from }; source.conflicts++; }
  }
  for (const text of prose.filter((p) => p.length > 24)) { state.answers.unshift({ id: newId("answer"), title: text.split(/\s+/).slice(0, 6).join(" "), text, source: from }); source.addedAnswers++; }
  source.status = "ready";
}
const READING_MS = 1500;
const settleSources = () => { for (const s of state.sources) if (s.status === "processing" && Date.now() - Date.parse(s.addedAt) > READING_MS) read(s); };

function reply(text: string): Pick<Schemas["ChatMessage"], "text" | "applications" | "suggestedAnswer"> {
  const has = (...words: string[]) => words.some((w) => text.toLowerCase().includes(w)), none = { applications: [], suggestedAnswer: null };
  const sent = state.applications.filter((a) => a.submittedAt).sort((a, b) => b.submittedAt!.localeCompare(a.submittedAt!));
  if (has("know about me", "my profile")) return { ...none, text: state.facts.length ? `Here is what I use on forms:\n\n${state.facts.map((f) => `${f.label}: ${f.value}`).join("\n")}` : "Nothing yet. Add a résumé and I’ll read it." };
  if (has("missing", "improve", "lacking")) { const gaps = store.profile().missingFacts; return { ...none, text: gaps.length ? `Employers often ask for these, and I don’t have them yet: ${gaps.join(", ")}.` : "Your profile covers the usual questions." }; }
  if (has("reject")) { const n = sent.filter((a) => a.outcome === "rejected"); return { text: `${n.length} of ${sent.length} were rejected. Employers rarely say why, but these had lower match scores than the ones that replied.`, applications: n.map(summary), suggestedAnswer: null }; }
  if (has("last", "latest", "sent")) return { text: sent.length ? "This was the last one I sent." : "Nothing has been sent yet.", applications: sent.slice(0, 1).map(summary), suggestedAnswer: null };
  const question = state.decisions.find((d) => d.kind === "question" && d.draft);
  if (has("answer", "put here", "write") && question?.kind === "question") return { text: "I’d write this. Change anything that isn’t right.", applications: [], suggestedAnswer: { decisionId: question.id, text: question.draft! } };
  return { ...none, text: "I can’t answer that yet. Ask what I sent, what I know about you, or what I’d write on a form." };
}

export const handlers: Handlers = {
  /* Agent */
  getAgent: () => agent(),
  pauseAgent: () => { if (!["stopping", "stopped", "paused"].includes(state.agent.status)) { setStatus("paused"); log("you", "You paused the agent"); } return agent(); },
  resumeAgent: () => {
    if (!hasDefaultResume()) throw new Problem(409, "agent_blocked", "Choose a default résumé first.");
    for (const a of state.applications.filter((x) => x.held)) { a.held = false; a.stepSince = Date.now(); note(a, "Resumed"); }
    if (state.agent.status !== "running") { setStatus("running"); log("you", "You resumed the agent"); }
    return agent();
  },
  runAgentOnce: () => {
    const s = state.agent.status;
    if (s === "running") throw new Problem(409, "already_running", "A run is already in progress.");
    if (s === "stopping" || s === "stopped") throw new Problem(409, "agent_stopped", "The agent is stopped. Resume it first.");
    if (s === "blocked") throw new Problem(409, "agent_blocked", "Clear the block first.");
    state.agent.once = s === "paused"; setStatus("running"); run(); return agent();
  },
  stopAgent: () => { if (!["stopping", "stopped"].includes(state.agent.status)) { state.agent.stopAt = Date.now() + 2500; setStatus("stopping"); log("you", "You stopped the agent"); } return agent(); },
  getOverview: () => {
    const count = (kind: string) => state.decisions.filter((d) => d.kind === kind).length;
    return { applyingNow: store.moving().length, manualSteps: count("manual"), unansweredQuestions: count("question"), awaitingApproval: count("review"), submittedToday: store.submittedToday(), openDecisions: state.decisions.length };
  },
  listActivity: ({ query }) => page(state.activity.map((e) => ({ ...e, decisionId: state.decisions.some((d) => d.id === e.decisionId) ? e.decisionId : null })), query),
  undoChange: ({ params }) => { if (!store.undo(params.token)) throw new Problem(410, "undo_expired", "It’s too late to undo that."); return new Response(null, { status: 204 }); },

  /* Applications */
  listApplications: ({ query }) => {
    const on = (key: string) => query.get(key) === "true", q = query.get("q")?.toLowerCase() ?? "", stage = query.get("stage"), sort = query.get("sort") ?? "updated";
    let all = (sort === "next" ? store.queue() : state.applications).map(summary)
      .filter((a) => (!stage || a.stage === stage) && (!q || `${a.company} ${a.role}`.toLowerCase().includes(q)) && (!on("needsAttention") || a.decisionId) && (!on("checkIn") || a.checkIn) && (!on("due") || (a.dueAt && Date.parse(a.dueAt) > Date.now())) && (query.get("submitted") !== "today" || store.isToday(a.submittedAt)));
    const high = (x: string | number | null) => x ?? "";
    if (sort === "company") all = all.sort((a, b) => a.company.localeCompare(b.company));
    else if (sort === "match") all = all.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
    else if (sort === "due") all = all.sort((a, b) => (a.dueAt ?? "9").localeCompare(b.dueAt ?? "9"));
    else if (sort !== "next") { const key = sort === "submitted" ? "submittedAt" : "updatedAt"; all = all.sort((a, b) => String(high(b[key])).localeCompare(String(high(a[key])))); }
    return page(all, query);
  },
  addApplication: async ({ body }) => {
    const { url, overLimit } = await body(), u = link(url), clean = (x: string) => x.replace(/[#?].*$|\/+$/g, "").toLowerCase();
    if (u.pathname.length < 2 && !u.search) throw new Problem(422, "invalid_link", "That link goes to a home page. Paste the link to one posting.");
    const same = state.applications.find((a) => clean(a.url) === clean(u.href));
    if (same) throw new Problem(409, "duplicate_application", `${same.company} is already in your Pipeline.`, { applicationId: same.id });
    if (!overLimit && store.submittedToday() >= state.profile.preferences.dailyLimit) throw new Problem(409, "daily_limit_reached", "That goes over today’s limit.");
    const company = title(u.hostname.replace(/^(www|jobs|careers|boards|apply)\./, "").split(".")[0]), role = title(decodeURIComponent(u.pathname.split("/").filter(Boolean).at(-1) ?? "")) || "Role from your link";
    const a = newApplication(company, role, Date.now(), { id: find(slug(company)) ? newId("application") : slug(company), url: u.href, origin: "link", pay: null, fit: null, description: [], timeline: [{ at: iso(), text: "Added from your link", kind: "normal" }] });
    state.applications.push(a); log("you", `Added ${role} at ${company} from your link`, a.id);
    if (state.agent.status === "sleeping") setStatus("running");
    return summary(a);
  },
  getApplication: ({ params }) => detail(application(params.id)),
  updateApplication: async ({ params, body }) => {
    const a = application(params.id), change = await body(), undoable = snapshot();
    if (!a.submittedAt) throw wrong("This job hasn’t been submitted yet.");
    if (change.stage === "finished" && !change.outcome) throw wrong("Say whether it was an offer or a rejection.", { outcome: "Needed to finish." });
    if (change.stage) { Object.assign(a, { stage: change.stage, outcome: change.stage === "finished" ? change.outcome : null, dueAt: null, note: "", askedAt: Date.now() }); note(a, change.outcome ? `You recorded ${change.outcome === "offer" ? "an offer" : "a rejection"}` : `You moved this to ${title(change.stage)}`); }
    if (change.dueAt !== undefined) a.dueAt = change.dueAt;
    if (change.note !== undefined) a.note = change.note;
    return { application: summary(a), undo: undoable() };
  },
  skipApplication: async ({ params, body }) => { const a = unsent(params.id), undoable = snapshot(); skip([a.id], await body()); return { application: summary(a), undo: undoable() }; },
  markApplicationSubmitted: ({ params }) => { const a = unsent(params.id), undoable = snapshot(); submit(a, "you"); return { application: summary(a), undo: undoable() }; },
  checkInApplication: async ({ params, body }) => { const a = application(params.id), undoable = snapshot(); a.askedAt = Date.now(); if ((await body()).result === "followed_up") note(a, "You followed up"); return { application: summary(a), undo: undoable() }; },
  getFollowUpDraft: ({ params }) => { const a = application(params.id); return { text: `Hi,\n\nI applied for the ${a.role} role at ${a.company} recently and wanted to check whether you need anything else from me. I’m still very interested.\n\nThank you,\n${state.profile.name}` }; },
  getPreparation: ({ params }) => {
    const a = application(params.id);
    return { questions: [[`Why ${a.company}?`, /small teams/i], ["Tell me about a hard bug you fixed.", /bug/i], ["Describe a large change you led.", /migration/i], ["How do you handle disagreement?", /disagree/i]].map(([question, match]) => { const saved = state.answers.find((x) => (match as RegExp).test(x.title)); return { question: question as string, answerId: saved?.id ?? null, answerText: saved?.text ?? null }; }) };
  },
  getApplicationResume: ({ params }) => { const a = application(params.id); if (!a.resume) throw new Problem(404, "not_found", "The résumé hasn’t been written yet."); return bytes(pdf(`${state.profile.name}: ${a.role}, ${a.company}`), "application/pdf"); },
  getResults: ({ query }) => {
    const sent = state.applications.filter((a) => a.submittedAt), byDay = query.get("groupBy") === "day";
    const count = (list: typeof sent) => ({ sent: list.length, replied: list.filter(replied).length });
    const groups = byDay
      ? Array.from({ length: Number(query.get("days")) || 14 }, (_, i, ) => { const t = new Date(); t.setDate(t.getDate() - ((Number(query.get("days")) || 14) - 1 - i)); const day = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; return { minScore: null, maxScore: null, day, ...count(sent.filter((a) => new Date(a.submittedAt!).toDateString() === t.toDateString())) }; })
      : ([[0, 74], [75, 79], [80, 84], [85, 89], [90, 100]] as const).map(([minScore, maxScore]) => ({ minScore, maxScore, day: null, ...count(sent.filter((a) => (a.score ?? 0) >= minScore && (a.score ?? 0) <= maxScore)) }));
    return { ...count(sent), groups, stages: (["applied", "reply", "interview", "offer", "rejected"] as const).map((key) => ({ key, count: sent.filter((a) => a.stage === key || a.outcome === key).length })) };
  },

  /* Attention */
  listDecisions: ({ query }) => {
    const soon = (t: string | null) => (t && Date.parse(t) - Date.now() < 48 * 3_600_000 ? Date.parse(t) : Infinity);
    const all = state.decisions.map(decision).filter((d) => !query.get("kind") || d.kind === query.get("kind"))
      .sort((a, b) => Number(a.postponed) - Number(b.postponed) || (soon(a.closesAt) === soon(b.closesAt) ? 0 : soon(a.closesAt) - soon(b.closesAt)) || b.applications.length - a.applications.length || b.stoppedAt.localeCompare(a.stoppedAt));
    return page(all, query);
  },
  answerDecision: async ({ params, body }) => {
    const d = open(params.id, "question"), { answer, saveForReuse } = await body();
    if (!answer?.trim()) throw wrong("Write an answer first.", { answer: "Write an answer first." });
    return settle(d.id, "Resumed", (ids) => {
      useAnswer(ids, d.title, answer, YOU);
      if (!saveForReuse) return;
      const old = d.factLabel && store.fact(d.factLabel);
      if (old) Object.assign(old, { value: answer, source: YOU, conflict: null });
      else if (d.factLabel) state.facts.push({ id: newId("fact"), label: d.factLabel, value: answer, source: YOU, conflict: null });
      else state.answers.unshift({ id: newId("answer"), title: d.title, text: answer, source: YOU });
    });
  },
  clearManualStep: async ({ params, body }) => {
    const d = open(params.id, "manual"), { code, arrived } = await body();
    if (d.step === "email_code" && !code?.trim()) throw wrong("Enter the code from the email.", { code: "Enter the code." });
    if (d.step === "unconfirmed" && typeof arrived !== "boolean") throw wrong("Say whether the application arrived.", { arrived: "Say whether it arrived." });
    return settle(d.id, "Resumed", (ids) => { if (d.step === "unconfirmed") ids.forEach((id) => { const a = find(id)!; if (arrived) submit(a, "agent"); else a.approved = true; }); });
  },
  approveSubmission: async ({ params, body }) => {
    const d = open(params.id, "review"), { alwaysSend } = await body(), approve = (ids: string[]) => ids.forEach((id) => { find(id)!.approved = true; });
    return settle(d.id, "Approved", (ids) => {
      approve(ids);
      if (alwaysSend) { state.autoSubmit = true; for (const other of state.decisions.filter((x) => x.kind === "review")) settle(other.id, "Approved", approve); }
    });
  },
  postponeDecision: ({ params }) => { const d = open(params.id), undoable = snapshot(); d.postponed = true; return { applications: d.applicationIds.map((id) => summary(find(id)!)), undo: undoable() }; },
  skipDecision: async ({ params, body }) => { const d = open(params.id), undoable = snapshot(), ids = d.applicationIds; skip(ids, await body()); return { applications: ids.map((id) => summary(find(id)!)), undo: undoable() }; },

  /* Profile */
  getProfile: () => store.profile(),
  saveProfile: async ({ body }) => {
    const b = await body(), chosen = picks(b.formats), limit = b.profile?.preferences?.dailyLimit;
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw wrong("Choose a daily limit from 1 to 100.", { "profile.preferences.dailyLimit": "From 1 to 100." });
    Object.assign(state, { profile: b.profile, autoSubmit: b.autoSubmit, picks: chosen });
    return store.profile();
  },
  completeOnboarding: () => { if (!state.onboardedAt) { state.onboardedAt = iso(); setStatus("running"); run(); } return store.profile(); },
  listFacts: () => ({ items: state.facts }),
  addFact: async ({ body }) => {
    const { label, value } = await body();
    if (store.fact(label)) throw new Problem(409, "duplicate_label", `You already have “${label}”. Change that one instead.`);
    const f: Schemas["Fact"] = { id: newId("fact"), label, value, source: YOU, conflict: null };
    state.facts.push(f); answerWaiting(label); return f;
  },
  updateFact: async ({ params, body }) => {
    const f = must(state.facts.find((x) => x.id === params.id), "fact"), b = await body();
    if (b.label) f.label = b.label;
    if (b.value) { f.source = f.conflict?.value === b.value ? f.conflict.source : b.value === f.value ? f.source : YOU; f.value = b.value; f.conflict = null; answerWaiting(f.label); }
    return f;
  },
  deleteFact: ({ params }) => remove(state.facts, params.id),
  listAnswers: () => ({ items: state.answers }),
  addAnswer: async ({ body }) => { const a: Schemas["Answer"] = { id: newId("answer"), ...(await body()), source: YOU }; state.answers.unshift(a); return a; },
  updateAnswer: async ({ params, body }) => Object.assign(must(state.answers.find((x) => x.id === params.id), "answer"), await body()),
  deleteAnswer: ({ params }) => remove(state.answers, params.id),
  listLinks: () => ({ items: state.links }),
  addLink: async ({ body }) => { const b = await body(), u = link(b.url), l = { id: newId("link"), label: b.label || title(u.hostname.replace(/^www\./, "").split(".")[0]), url: u.href }; state.links.push(l); return l; },
  updateLink: async ({ params, body }) => { const l = must(state.links.find((x) => x.id === params.id), "link"), b = await body(); if (b.url) l.url = link(b.url).href; if (b.label) l.label = b.label; return l; },
  deleteLink: ({ params }) => remove(state.links, params.id),

  /* Files */
  listDocuments: () => ({ items: [...state.documents].sort((a, b) => Number(b.type === "resume") - Number(a.type === "resume") || b.addedAt.localeCompare(a.addedAt)) }),
  uploadDocument: async ({ request }) => {
    const file = (await request.formData()).get("file");
    if (!(file instanceof Blob)) throw wrong("Choose a file first.", { file: "Choose a file." });
    const name = "name" in file ? String(file.name) : "document.pdf";
    if (file.size > 10_000_000) throw new Problem(413, "file_too_large", "That file is over 10 MB.");
    if (!/\.(pdf|docx?|txt|md)$/i.test(name)) throw new Problem(415, "unsupported_file", "Use a PDF, Word or text file.");
    const type: Schemas["Document"]["type"] = /resume|résumé|\bcv\b/i.test(name) || !state.documents.length ? "resume" : /cover/i.test(name) ? "cover_letter" : /case/i.test(name) ? "case_study" : /certificate|degree/i.test(name) ? "certificate" : "other";
    const source: Schemas["Source"] = { id: newId("source"), name, kind: "file", status: "processing", addedFacts: 0, addedAnswers: 0, conflicts: 0, error: null, text: null, addedAt: iso() };
    const document: Schemas["Document"] = { id: newId("document"), name, type, size: file.size, isDefault: type === "resume" && !hasDefaultResume(), sourceId: source.id, addedAt: iso() };
    state.sources.unshift(source); state.documents.unshift(document);
    return { document, source };
  },
  updateDocument: ({ params }) => {
    const d = must(state.documents.find((x) => x.id === params.id), "document");
    if (d.type !== "resume") throw wrong("Only a résumé can be the default.");
    for (const x of state.documents) x.isDefault = x === d;
    return d;
  },
  deleteDocument: ({ params }) => remove(state.documents, params.id),
  getDocumentFile: ({ params }) => bytes(pdf(must(state.documents.find((x) => x.id === params.id), "document").name), "application/pdf"),
  listSources: () => { settleSources(); return { items: state.sources }; },
  addNote: async ({ body }) => { const s: Schemas["Source"] = { id: newId("source"), name: "Pasted notes", kind: "note", status: "processing", addedFacts: 0, addedAnswers: 0, conflicts: 0, error: null, text: (await body()).text, addedAt: iso() }; state.sources.unshift(s); return s; },
  getSource: ({ params }) => { settleSources(); return must(state.sources.find((x) => x.id === params.id), "source"); },

  /* Résumé formats */
  listFormats: () => formats,
  saveFormatPicks: async ({ body }) => { state.picks = picks((await body()).formats); return { formats: state.picks }; },
  getFormatPreview: async ({ params }) => { must(formats.find((f) => f.id === params.id), "format"); return bytes(await formatPicture(params.id), "image/png"); },
  getPhoto: () => { if (!state.photo) throw new Problem(404, "not_found", "No photo has been added."); return bytes(Uint8Array.from(atob(state.photo), (c) => c.charCodeAt(0)), "image/jpeg"); },
  savePhoto: async ({ request }) => {
    const b = new Uint8Array(await request.arrayBuffer());
    if (b.length > 1_000_000) throw new Problem(413, "file_too_large", "That photo is over 1 MB.");
    if (b[0] !== 0xff || b[1] !== 0xd8) throw new Problem(415, "unsupported_file", "The photo has to be a JPEG.");
    state.photo = btoa(Array.from(b, (x) => String.fromCharCode(x)).join("")); return new Response(null, { status: 204 });
  },
  deletePhoto: () => { state.photo = null; return new Response(null, { status: 204 }); },

  /* Chat */
  listMessages: () => ({ items: state.chat.slice(-100) }),
  sendMessage: async ({ body }) => {
    const { text } = await body();
    const question: Schemas["ChatMessage"] = { id: newId("message"), from: "you", text, applications: [], suggestedAnswer: null, at: iso() };
    const answer: Schemas["ChatMessage"] = { id: newId("message"), from: "agent", at: iso(), ...reply(text) };
    state.chat.push(question, answer); return { question, reply: answer };
  },
  clearMessages: () => { const undoable = snapshot(); state.chat = []; return { undo: undoable() }; },
};
export { tick };
