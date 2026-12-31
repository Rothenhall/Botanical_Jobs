// A stand-in for the agent. It moves work along by the clock, each time a call arrives.
import { standardAnswers, writtenResume, type StoredApplication } from "./data/applications";
import { discover, fact, find, iso, moving, newId, openDecisions, queue, snapshot, state, submittedToday, summary, UNDO_MS } from "./state";
import type { Schemas } from "./types";

const STEP_MS = 8000;
const steps: Schemas["Step"][] = ["posting", "contact", "resume", "history", "questions", "submit"];

export function log(kind: Schemas["ActivityEvent"]["kind"], text: string, applicationId: string | null = null, decisionId: string | null = null) {
  state.activity.unshift({ id: newId("event"), at: iso(), kind, text, applicationId, decisionId });
  state.activity.length = Math.min(state.activity.length, 200);
}
export function note(a: StoredApplication, text: string, kind: "normal" | "stopped" | "submitted" = "normal") {
  a.timeline.push({ at: iso(), text, kind });
  a.updatedAt = iso();
}
export function setStatus(status: Schemas["Agent"]["status"], nextRunAt: string | null = null) {
  if (state.agent.status !== status) state.agent.since = iso();
  state.agent.status = status;
  state.agent.nextRunAt = nextRunAt;
}
export const hasDefaultResume = () => state.documents.some((d) => d.isDefault);

export function agent(): Schemas["Agent"] {
  const now = moving().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0], working = state.agent.status === "running";
  return {
    status: state.agent.status, since: state.agent.since, nextRunAt: state.agent.nextRunAt,
    task: working && now ? { applicationId: now.id, company: now.company, step: now.step! } : null,
    blockedReason: state.agent.status === "blocked" ? { code: "no_default_resume", message: "Choose a default résumé to start from." } : null,
    today: { submitted: submittedToday(), limit: state.profile.preferences.dailyLimit },
  };
}

export function submit(a: StoredApplication, by: "agent" | "you") {
  state.decisions = state.decisions.map((d) => ({ ...d, applicationIds: d.applicationIds.filter((id) => id !== a.id) })).filter((d) => d.applicationIds.length);
  Object.assign(a, { stage: "applied", step: null, held: false, submittedAt: iso(), submittedBy: by });
  if (by === "agent") {
    a.answers = [...standardAnswers, ...a.answers.filter((x) => !standardAnswers.some((s) => s.question === x.question))];
    a.resume ??= writtenResume;
    a.evidence = { reference: `${a.company.slice(0, 2).toUpperCase()}-${51000 + state.activity.length * 7}`, capturedAt: iso() };
  }
  note(a, by === "you" ? "You recorded this as submitted" : "Submitted", "submitted");
  log("submitted", by === "you" ? `You recorded the ${a.company} application as submitted` : `Submitted ${a.role} application at ${a.company}`, a.id);
}

export function tick() {
  const now = Date.now(), a = state.agent;
  if (a.status === "stopping" && now >= a.stopAt) {
    for (const x of moving()) { x.held = true; note(x, "Interrupted by Stop all", "stopped"); }
    setStatus("stopped"); log("agent", "Agent stopped. Applications in progress are on hold");
  }
  if (["running", "sleeping"].includes(a.status) && !hasDefaultResume() && state.onboardedAt) { setStatus("blocked"); log("agent", "Agent blocked: no default résumé is set"); }
  if (a.status === "blocked" && hasDefaultResume()) setStatus("running");
  if (a.status === "sleeping" && now >= Date.parse(a.nextRunAt!)) { setStatus("running"); run(); }
  if (state.agent.status !== "running") { for (const x of moving()) x.stepSince = now; return; }

  for (const x of moving()) {
    while (x.stage === "applying" && now - x.stepSince >= STEP_MS && now >= x.notBefore) {
      x.stepSince += STEP_MS;
      const next = steps[steps.indexOf(x.step!) + 1];
      if (next) { x.step = next; x.updatedAt = iso(); if (next === "history") { x.resume = writtenResume; note(x, "Résumé written and attached"); } continue; }
      if (state.autoSubmit || x.approved) { submit(x, "agent"); break; }
      const id = newId("decision");
      x.answers = standardAnswers;
      state.decisions.push({ id, kind: "review", title: "Ready to submit", detail: "Everything is filled in. Check it, then send it.", answers: standardAnswers, stoppedAt: iso(), postponed: false, applicationIds: [x.id] });
      note(x, "Filled in, waiting for your OK", "stopped"); log("stopped", `${x.company} is filled in and waiting for your OK`, x.id, id);
      break;
    }
  }
  for (const next of queue()) {
    if (moving().length >= 2 || submittedToday() + moving().length >= state.profile.preferences.dailyLimit) break;
    Object.assign(next, { stage: "applying", step: "posting", stepSince: now });
    note(next, "Started applying"); log("started", `Started applying for ${next.role} at ${next.company}`, next.id);
  }
  if (!moving().length) {
    if (a.once) { a.once = false; setStatus("paused"); }
    else setStatus("sleeping", iso(Math.ceil((now + 300_000) / 1_800_000) * 1_800_000));
    log("agent", "Run finished");
  }
}
export function run() { const n = discover(); log("found", n ? `Found 12 roles and lined up ${n}` : "Found 9 roles, none matched your preferences"); }

/** Lets jobs go on once nothing holds them. */
function release(ids: string[], text: string) {
  for (const id of ids) {
    const a = find(id)!;
    if (openDecisions(id).length || a.stage !== "applying") continue;
    a.stepSince = Date.now(); a.notBefore = Date.now() + UNDO_MS;
    note(a, text); log("started", `${text} the ${a.company} application`, id);
  }
  if (state.agent.status === "sleeping") setStatus("running");
}
/** Closes a decision and hands back what changed. */
export function settle(id: string, text: string, act: (ids: string[]) => void = () => {}): Schemas["DecisionChange"] {
  const undoable = snapshot(), d = state.decisions.find((x) => x.id === id)!;
  state.decisions = state.decisions.filter((x) => x.id !== id);
  act(d.applicationIds);
  release(d.applicationIds, text);
  return { applications: d.applicationIds.map((x) => summary(find(x)!)), undo: undoable() };
}
export function useAnswer(ids: string[], question: string, answer: string, source: Schemas["SourceRef"]) {
  for (const id of ids) { const a = find(id)!; a.answers = [...a.answers.filter((x) => x.question !== question), { question, answer, source }]; }
}
/** A saved fact also answers anything already waiting for it. */
export function answerWaiting(label: string) {
  const f = fact(label);
  if (!f || f.conflict) return;
  for (const d of state.decisions.filter((x) => x.kind === "question" && x.factLabel?.toLowerCase() === label.toLowerCase())) {
    settle(d.id, "Resumed", (ids) => useAnswer(ids, d.title, f.value, { kind: "fact", sourceId: null, name: f.label }));
  }
}
export function skip(ids: string[], body: { reason: string | null; neverApplyToCompany: boolean }) {
  for (const id of ids) {
    const a = find(id)!, closed = body.reason === "posting_closed";
    state.decisions = state.decisions.map((d) => ({ ...d, applicationIds: d.applicationIds.filter((x) => x !== id) })).filter((d) => d.applicationIds.length);
    Object.assign(a, { stage: "finished", outcome: closed ? "posting_closed" : "skipped", step: null, held: false });
    note(a, closed ? "You marked the posting as closed" : "You skipped this application"); log("you", `Skipped the ${a.company} application`, id);
    const list = state.profile.preferences.excludedCompanies;
    if (body.neverApplyToCompany && !list.includes(a.company)) list.push(a.company);
  }
}
