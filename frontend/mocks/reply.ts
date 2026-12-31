// What the sample agent says in the chat. It looks for words it knows; the real agent understands.
import { decision, detail, find, iso, newId, openDecisions, state, summary } from "./state";
import * as store from "./state";
import type { Schemas } from "./types";

type Message = Schemas["ChatMessage"];
type Context = { screen: "live" | "attention" | "pipeline" | "profile"; applicationId: string | null; decisionId: string | null };
type Actions = { add: () => Promise<Schemas["Application"]>; pause: () => void; resume: () => void };

export const LINK = /(https?:\/\/|www\.)\S+/i;
export const message = (from: Message["from"], text: string, more: Partial<Message> = {}): Message => ({ id: newId("message"), from, text, comparison: null, facts: [], quote: null, suggestedAnswer: null, decisions: [], applications: [], screen: null, suggestions: [], at: iso(), ...more });

const many = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
const average = (all: { score: number | null }[]) => { const scores = all.flatMap((a) => a.score ?? []); return scores.length ? Math.round(scores.reduce((x, y) => x + y, 0) / scores.length) : 0; };
const said = (...lines: string[]) => lines.filter(Boolean).join("\n\n");
const small = (text: string) => text[0].toLowerCase() + text.slice(1);
const stages: Record<Schemas["Stage"], string> = { queued: "in line", applying: "being filled in", applied: "sent, with no reply yet", reply: "at the reply stage", interview: "at the interview stage", finished: "finished" };

export async function reply(raw: string, context: Context, act: Actions): Promise<Message> {
  const say = (text: string, more?: Partial<Message>) => message("agent", text, more);
  const text = raw.toLowerCase().replace(/[’']/g, "").trim(), has = (words: RegExp) => words.test(text), status = state.agent.status;

  if (LINK.test(raw)) {
    try { return say("On it. I’ll stop and ask if the form needs something I don’t know.", { applications: [await act.add()] }); }
    catch (problem) { const { message: why, more } = problem as { message: string; more?: { applicationId?: string | null } }, same = more?.applicationId && find(more.applicationId); return say(same ? "I already have that one." : why, { applications: same ? [summary(same)] : [] }); }
  }
  if (has(/^(please )?(pause|hold)\b/)) { if (status !== "running" && status !== "sleeping") return say(`I’m already ${status}.`); act.pause(); return say("Paused. Nothing moves until you resume.", { suggestions: ["Resume"] }); }
  if (has(/^(please )?(resume|continue|start( again)?|carry on)\b/)) { if (status !== "paused" && status !== "stopped") return say(`I’m ${status} already.`); act.resume(); return say("Back to work."); }

  const told = raw.match(/^\s*(?:please\s+)?(?:remember|note|save)(?: that)?\s+(?:my\s+)?(.{2,38}?)\s+(?:is|are|=|:)\s+(.{1,118})$/i);
  if (told) {
    const label = told[1].trim().replace(/^./, (letter) => letter.toUpperCase()), value = told[2].trim().replace(/\.$/, ""), old = store.fact(label), source = { kind: "you" as const, sourceId: null, name: "Entered by you" };
    if (old) Object.assign(old, { value, source, unsure: false, conflict: null }); else state.facts.push({ id: newId("fact"), label, value, source, unsure: false, conflict: null });
    return say("Saved. I’ll use this from now on.", { facts: [{ label: old?.label ?? label, value }] });
  }

  // A company it knows, or the one on screen
  const named = state.applications.find((a) => text.includes(a.company.toLowerCase())) ?? (context.applicationId && has(/\b(this|here|it|them)\b/) ? find(context.applicationId) : undefined);
  if (named) {
    const a = detail(named), applications = [summary(named)], waiting = openDecisions(a.id)[0];
    if (has(/prepar|practi[sc]e|prep\b|interview with/)) {
      const saved = state.answers.find((x) => /bug|migration|small teams/i.test(x.title));
      return saved ? say(said("Here’s one they’re likely to ask:", saved.title, "Your saved answer fits. Say it out loud in under a minute: the problem, what you did, what changed."), { quote: saved.text, applications })
        : say(said("Here’s one they’re likely to ask:", "Tell me about a hard bug you fixed.", "You have no saved answer for this yet. Write one in Profile and I’ll help you shorten it."), { applications, screen: "profile" });
    }
    if (has(/pick|choose|match|why/) && !has(/reject|stop/)) return a.fit ? say(said(`${a.score}% match. What fits:`, a.fit.reasons.map((x) => `• ${x}`).join("\n"), a.fit.concerns.length ? "What might not:" : "", a.fit.concerns.map((x) => `• ${x}`).join("\n")), { applications }) : say("You added this one yourself, so I didn’t score it.", { applications });
    if (has(/sen[dt]|resume|answer|submit|fill/) && a.submittedAt) return say(`This is what I sent to ${a.company}.`, { facts: [...(a.resume ? [{ label: "Résumé", value: a.resume.formatName }] : []), ...a.answers.slice(0, 4).map((x) => ({ label: x.question, value: x.answer }))], applications });
    if (waiting) return say(`${a.company} is waiting on you.`, { decisions: [decision(waiting)] });
    return say(`${a.company} is ${stages[a.stage]}${a.note ? `, with your note “${a.note}”` : ""}.`, { applications });
  }

  const missing = store.profile().missingFacts, gaps = (before = "") => say(said(before, missing.length ? `Employers often ask for these, and I don’t have them yet: ${missing.slice(0, 4).map(small).join(", ")}.` : "Your profile covers what employers usually ask.", missing.length ? `You can answer right here, for example “Remember my ${small(missing[0])} is …”.` : ""), { screen: missing.length ? "profile" : null });
  if (has(/missing|lack|gap/)) return gaps();
  if (has(/know about me|about me|my profile|who am i/)) return state.facts.length
    ? say(`I have ${many(state.facts.length, "fact")}, ${many(state.answers.length, "saved answer")} and ${many(state.documents.length, "document")}. These get used most:`, { facts: state.facts.slice(0, 6).map((f) => ({ label: f.label, value: f.conflict ? `${f.value} or ${f.conflict.value}` : f.value })), screen: "profile" })
    : say("Nothing yet. Add a résumé and I’ll read it.", { screen: "profile" });

  const sent = state.applications.filter((a) => a.submittedAt).sort((a, b) => b.submittedAt!.localeCompare(a.submittedAt!));
  if (has(/reject|improve|better|getting no|not getting/)) {
    const lost = sent.filter((a) => a.outcome === "rejected"), good = sent.filter((a) => a.stage === "interview" || a.outcome === "offer");
    if (!lost.length) return gaps("You haven’t recorded a rejection yet, so there’s no pattern to read.");
    const low = average(lost), high = average(good);
    return say(said(`Going by what you’ve recorded, match score is the clearest difference. ${good.length ? `Interviews and offers averaged ${high}%. ` : ""}Rejections averaged ${low}%.`, `That’s only ${many(lost.length + good.length, "result")}, and employers rarely say why, so treat it as a hint.`), {
      comparison: good.length ? { title: "Average match score", bars: [{ label: "Interviews and offers", percent: high }, { label: "Rejections", percent: low }] } : null, screen: "results", suggestions: ["What’s missing from my profile?"],
    });
  }

  const here = context.decisionId ? state.decisions.find((d) => d.id === context.decisionId) : undefined;
  if (here && has(/why|stop/)) return say(here.detail, { suggestions: here.kind === "question" ? ["What would you put here?"] : [] });
  if (has(/put here|would you (write|say|put|answer)|answer this/)) {
    const open = here?.kind === "question" ? here : undefined, best = open && (open.draft ?? open.conflict?.at(-1)?.value ?? open.options[0]);
    if (!open) return say("Open a question in Needs Attention, and I’ll tell you what I’d write.", { screen: "attention" });
    if (!best) return say("I don’t have anything on this, so I’d rather you answer it.");
    return say(open.draft ? "I’d send this. It comes from what you told me before. Change anything that isn’t right." : open.conflict ? "Your newer source says this. The other one is older." : "This is the closest I know, so I’d say:", { suggestedAnswer: { decisionId: open.id, text: best } });
  }

  if (has(/coming up|interviews?\b|deadline|schedule|calendar|this week|tomorrow/)) {
    const dates = state.applications.filter((a) => a.dueAt && Date.parse(a.dueAt) > Date.now()).sort((a, b) => a.dueAt!.localeCompare(b.dueAt!));
    return dates.length ? say(`${many(dates.length, "date")} ahead. The next one is ${dates[0].company}.`, { applications: dates.slice(0, 4).map(summary) }) : say("Nothing with a date yet. When you hear back, add the date to that application and I’ll keep track.");
  }
  const known = state.facts.find((f) => f.label.toLowerCase().split(/\W+/).some((word) => word.length > 3 && text.includes(word))) ?? (has(/ctc|pay|money/) ? store.fact("Expected salary") : undefined);
  if (known) return say(known.conflict ? `I’d stop and ask you. I have two values: ${known.value} (${known.source.name}) and ${known.conflict.value} (${known.conflict.source.name}).` : `I’d write “${known.value}”. That comes from ${known.source.kind === "you" ? "you" : known.source.name}.`, { screen: "profile" });
  if (has(/need|attention|block|stuck|clear|waiting/)) return state.decisions.length ? say(`${many(state.decisions.length, "decision")} open. I’d start with ${state.decisions.length > 1 ? "these" : "this"}:`, { decisions: state.decisions.filter((d) => !d.postponed).slice(0, 3).map(decision) }) : say("Nothing needs you right now.");
  if (has(/last|latest|recent|today|sent|submitted/)) return sent.length ? say(`The last one was ${sent[0].role} at ${sent[0].company}. ${many(store.submittedToday(), "application")} went out today.`, { applications: sent.slice(0, 3).map(summary) }) : say("I haven’t sent anything yet.");
  if (has(/doing|now|working|status|progress/)) { const moving = store.moving(); return moving.length ? say(`I’m working on ${many(moving.length, "application")}.`, { applications: moving.slice(0, 3).map(summary) }) : say(status === "running" ? "I’m picking the next job." : `I’m ${status}.`); }
  if (has(/next|queue|plan/)) { const line = store.queue(); return line.length ? say("These are next:", { applications: line.slice(0, 3).map(summary) }) : say("I look for new roles on the next run."); }
  if (has(/^(hi|hello|hey|namaste)\b/)) return say(`Hi ${state.profile.name.split(" ")[0]}. ${state.decisions.length ? `${many(state.decisions.length, "thing")} could use your answer when you have a minute.` : "Nothing needs you right now."}`);
  if (has(/^(thanks|thank you|great|ok|okay|nice)\b/)) return say("Any time.");
  return say("I don’t have an answer for that one yet. I can tell you about your applications, your profile and what I’d write on a form.", { suggestions: ["What do you know about me?", "What needs me most?"] });
}
