// What the sample remembers. Kept in this browser, so a reload does not lose it.
import { newApplication, sampleApplications, undiscovered, type StoredApplication, type StoredDecision } from "./data/applications";
import { commonFacts, sampleProfile } from "./data/profile";
import type { Schemas } from "./types";

const KEY = "botanical-sample";
const VERSION = 5; // raise it when the shape below changes, so old copies are thrown away
const DAY = 86_400_000;
export const UNDO_MS = 12_000;

export type State = ReturnType<typeof sample>;
export const iso = (t = Date.now()) => new Date(t).toISOString();
export const newId = (kind: string) => `${kind}-${Math.random().toString(36).slice(2, 10)}`;

function sample() {
  const now = Date.now(), { applications, decisions } = sampleApplications(now);
  const companies = (ids: string[]) => { const all = applications.filter((a) => ids.includes(a.id)).map((a) => a.company); return `${all.join(" and ")} ${all.length > 1 ? "need" : "needs"} you`; };
  const activity: Schemas["ActivityEvent"][] = [
    ...applications.filter((a) => a.submittedAt).map((a): Schemas["ActivityEvent"] => ({ id: `event-sent-${a.id}`, at: a.submittedAt!, kind: "submitted", text: a.submittedBy === "you" ? `You recorded the ${a.company} application as submitted` : `Submitted ${a.role} application at ${a.company}`, applicationId: a.id, decisionId: null })),
    ...decisions.map((d): Schemas["ActivityEvent"] => ({ id: `event-${d.id}`, at: d.stoppedAt, kind: d.kind === "question" ? "question" : "stopped", text: `${companies(d.applicationIds)}: ${d.title}`, applicationId: d.applicationIds[0], decisionId: d.id })),
    ...applications.filter((a) => a.stage === "applying").map((a): Schemas["ActivityEvent"] => ({ id: `event-started-${a.id}`, at: a.timeline.find((x) => x.text === "Started applying")?.at ?? a.updatedAt, kind: "started", text: `Started applying for ${a.role} at ${a.company}`, applicationId: a.id, decisionId: null })),
    { id: "event-found", at: iso(now - 31 * 60_000), kind: "found", text: "Found 18 roles and lined up 5", applicationId: null, decisionId: null },
  ];
  return {
    version: VERSION,
    agent: { status: "running" as Schemas["Agent"]["status"], since: iso(now - 31 * 60_000), nextRunAt: null as string | null, once: false, stopAt: 0 },
    applications, decisions, activity: activity.sort((a, b) => b.at.localeCompare(a.at)),
    ...sampleProfile((days) => iso(now - days * DAY)),
    photo: null as string | null, chat: [] as Schemas["ChatMessage"][], discovered: 0,
  };
}

/** A brand new account: nothing saved, nothing sent. `ready` has finished setting up, but the agent has found nothing yet. */
function empty(ready = false): State {
  const s = sample();
  return { ...s, agent: { ...s.agent, status: "paused", since: iso() }, applications: [], decisions: [], activity: [], profile: { ...s.profile, name: "", preferences: { ...s.profile.preferences, targetRoles: [], locations: [], minimumPay: null } }, autoSubmit: false, onboardedAt: ready ? iso() : null, facts: [], answers: [], links: [], documents: [], sources: [] };
}

const storage = typeof localStorage === "undefined" ? null : localStorage;
function load(): State {
  try {
    const saved = JSON.parse(storage?.getItem(KEY) ?? "null");
    if (saved?.version === VERSION) return saved;
  } catch { /* unreadable: start again */ }
  return sample();
}
export let state = load();
export function save() { try { storage?.setItem(KEY, JSON.stringify(state)); } catch { /* full or blocked: keep going in memory */ } }
export function reset(to: "sample" | "new account" | "empty account" = "sample") { state = to === "sample" ? sample() : empty(to === "empty account"); undos.clear(); save(); }

/* Undo: a copy of everything the person can change, kept until its time is up */
const undos = new Map<string, { copy: string; until: number }>();
export function snapshot() {
  const copy = JSON.stringify({ ...state, agent: undefined });
  return (): Schemas["Undo"] => {
    const token = newId("undo"), until = Date.now() + UNDO_MS;
    undos.set(token, { copy, until });
    return { token, until: iso(until) };
  };
}
export function undo(token: string) {
  const u = undos.get(token);
  if (!u || u.until < Date.now()) return false;
  state = { ...JSON.parse(u.copy), agent: state.agent };
  undos.clear(); // the other copies describe a past that no longer happened
  return true;
}

/* Reading it the way the contract describes it */
export const openDecisions = (id: string) => state.decisions.filter((d) => d.applicationIds.includes(id));
const FIVE_DAYS = 5 * DAY;
const needsCheckIn = (a: StoredApplication) => a.stage === "applied" && Date.now() - Math.max(Date.parse(a.submittedAt!), a.askedAt) > FIVE_DAYS;
export function detail(a: StoredApplication): Schemas["ApplicationDetail"] {
  const { stepSince, approved, notBefore, askedAt, ...rest } = a;
  void stepSince; void approved; void notBefore; void askedAt;
  return { ...rest, decisionId: openDecisions(a.id)[0]?.id ?? null, checkIn: needsCheckIn(a) };
}
export function summary(a: StoredApplication): Schemas["Application"] {
  const { description, fit, timeline, answers, resume, evidence, ...rest } = detail(a);
  void description; void fit; void timeline; void answers; void resume; void evidence;
  return rest;
}
export function decision(d: StoredDecision): Schemas["Decision"] {
  const { applicationIds, ...rest } = d, applications = applicationIds.map((id) => summary(find(id)!));
  return { ...rest, applications, closesAt: applications.map((a) => a.closesAt).filter((t) => t !== null).sort()[0] ?? null };
}
export const find = (id: string) => state.applications.find((a) => a.id === id);
export const isToday = (t: string | null) => !!t && new Date(t).toDateString() === new Date().toDateString();
export const submittedToday = () => state.applications.filter((a) => isToday(a.submittedAt)).length;
export const moving = () => state.applications.filter((a) => a.stage === "applying" && !a.held && !openDecisions(a.id).length);
export const queue = () => state.applications.filter((a) => a.stage === "queued").sort((a, b) => Number(b.origin === "link") - Number(a.origin === "link") || a.updatedAt.localeCompare(b.updatedAt));
export function profile(): Schemas["ProfileResponse"] {
  return { profile: state.profile, autoSubmit: state.autoSubmit, formats: state.picks, onboardedAt: state.onboardedAt, missingFacts: commonFacts.filter((l) => !fact(l)) };
}
export const fact = (label: string) => state.facts.find((f) => f.label.toLowerCase() === label.toLowerCase());

/* Finding new jobs */
/** The first three during setup, in the roles and places the person has just chosen. Asking again starts over. */
export function firstMatches() {
  const { targetRoles, locations } = state.profile.preferences;
  state.applications = []; state.discovered = 0;
  discover(3);
  state.applications.forEach((a, i) => {
    if (targetRoles.length) a.role = targetRoles[i % targetRoles.length].replace(/(^|[ -])([a-z])/g, (letter) => letter.toUpperCase());
    if (locations.length) a.place = locations[i % locations.length];
  });
}
export function discover(most = 2) {
  const excluded = state.profile.preferences.excludedCompanies.map((c) => c.toLowerCase());
  const next = undiscovered.slice(state.discovered, state.discovered + most).filter(([company]) => !excluded.includes(company.toLowerCase()));
  state.discovered += most;
  for (const [company, role, score] of next) state.applications.push(newApplication(company, role, Date.now(), { score, timeline: [{ at: iso(), text: `Found by the agent, ${score}% match`, kind: "normal" }] }));
  return next.length;
}
