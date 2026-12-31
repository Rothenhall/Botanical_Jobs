import type { Schemas } from "../types";

// Made-up companies. Dates are counted back from now, so the sample never looks old.
const MINUTE = 60_000, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
const RESUME: Schemas["SourceRef"] = { kind: "source", sourceId: "source-resume", name: "resume_product_2026.pdf" };
const NOTES: Schemas["SourceRef"] = { kind: "source", sourceId: "source-notes", name: "Pasted notes" };

/** A sensible time of day, some days from today */
const at = (days: number, hour: number) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(Math.floor(hour), (hour % 1) * 60, 0, 0); return d.toISOString(); };

/** An application as the sample stores it: `decisionId` and `checkIn` are worked out when it is read. */
export type StoredApplication = Omit<Schemas["ApplicationDetail"], "decisionId" | "checkIn"> & {
  stepSince: number;          // when it reached the step it is on
  approved: boolean;          // the person said it may be sent
  notBefore: number;          // do not send until this time, so it can be undone
  askedAt: number;            // when "Heard back?" was last answered
};
type Specific<T> = T extends unknown ? Omit<T, "applications" | "closesAt"> : never;
export type StoredDecision = Specific<Schemas["Decision"]> & { applicationIds: string[] };

export const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function newApplication(company: string, role: string, now: number, more: Partial<StoredApplication> = {}): StoredApplication {
  const at = new Date(now).toISOString();
  return {
    id: slug(company), company, role, place: "Remote, India", url: `https://${slug(company)}.example/careers/${slug(role)}`, origin: "agent",
    pay: { min: 3800000, max: 5000000, currency: "INR", period: "year" }, score: null, stage: "queued", outcome: null, step: null, held: false,
    closesAt: null, submittedAt: null, submittedBy: null, dueAt: null, note: "", updatedAt: at,
    description: [
      `${company} is hiring a ${role} to own features from first sketch to production and keep improving them once people rely on them.`,
      "You will work with one designer and two engineers, write the interface and the API behind it, and talk to customers most weeks.",
      "We look for 4+ years building web products, strong TypeScript, comfort with SQL, and clear writing.",
    ],
    fit: { reasons: ["Asks for 4+ years. You have 6 years", "TypeScript is in your main stack", "Remote in India"], concerns: ["Wants more SQL than your profile shows"] },
    timeline: [], answers: [], resume: null, evidence: null,
    stepSince: now, approved: false, notBefore: 0, askedAt: 0, ...more,
  };
}

export const standardAnswers: Schemas["FormAnswer"][] = [
  { question: "Years of professional experience", answer: "6 years", source: { kind: "fact", sourceId: null, name: "Experience" } },
  { question: "Are you authorised to work in India?", answer: "India, no sponsorship needed", source: { kind: "fact", sourceId: null, name: "Work authorisation" } },
  { question: "Link to your portfolio", answer: "https://portfolio.example/work", source: { kind: "link", sourceId: null, name: "Portfolio" } },
];
export const writtenResume: NonNullable<Schemas["ApplicationDetail"]["resume"]> = { formatId: "engineering-one-page", formatName: "Engineering one-page", photoIncluded: false };

export function sampleApplications(now: number) {
  const iso = (t: number) => new Date(t).toISOString();
  const entry = (t: number, text: string, kind: "normal" | "stopped" | "submitted" = "normal") => ({ at: iso(t), text, kind });
  const applications: StoredApplication[] = [];
  const decisions: StoredDecision[] = [];

  // In progress
  for (const [company, role, score, step, minutes] of [["Fieldnote", "Product Engineer", 94, "history", 6], ["Latchkey", "Senior Frontend Engineer", 88, "contact", 1]] as const) {
    applications.push(newApplication(company, role, now, { score, stage: "applying", step, updatedAt: iso(now - MINUTE), resume: writtenResume, timeline: [entry(now - 31 * MINUTE, `Found by the agent, ${score}% match`), entry(now - minutes * MINUTE, "Started applying")] }));
  }

  // Waiting for the person
  const stopped = (company: string, role: string, score: number, step: Schemas["Step"], minutes: number, reason: string, more: Partial<StoredApplication> = {}) => {
    applications.push(newApplication(company, role, now, { score, stage: "applying", step, resume: writtenResume, updatedAt: iso(now - minutes * MINUTE), timeline: [entry(now - (minutes + 40) * MINUTE, `Found by the agent, ${score}% match`), entry(now - (minutes + 4) * MINUTE, "Started applying"), entry(now - minutes * MINUTE, reason, "stopped")], ...more }));
    return slug(company);
  };
  const manual = (step: Schemas["ManualDecision"]["step"], company: string, role: string, score: number, at: Schemas["Step"], minutes: number, title: string, detail: string, more: Partial<StoredApplication> = {}, fileName: string | null = null) => {
    const id = stopped(company, role, score, at, minutes, `Stopped: ${title.toLowerCase()}`, more);
    decisions.push({ id: `decision-${id}`, kind: "manual", step, title, detail, openUrl: `https://${id}.example/apply`, fileName, stoppedAt: iso(now - minutes * MINUTE), postponed: false, applicationIds: [id] });
  };
  manual("upload", "Copperleaf", "Product Engineer", 91, "resume", 9, "Attach your résumé by hand", "The upload field rejected the file twice without giving a reason.", { closesAt: iso(now + 20 * HOUR) }, "resume_copperleaf.pdf");
  manual("captcha", "Harbourline", "Frontend Engineer", 82, "submit", 47, "Prove you’re a person", "Every field is filled in. The site wants a person to tick the box before it accepts the form.", { closesAt: iso(now + 8 * HOUR) });
  manual("unconfirmed", "Overstory", "Full-stack Engineer", 79, "submit", 95, "Check if this went through", "The page went blank after Submit. The agent won’t press it again until you check, so you don’t apply twice.");
  manual("login", "Cinderpath", "Frontend Engineer", 83, "contact", 165, "Sign in to Cinderpath", "This employer only accepts applications from a signed-in account.");
  manual("email_code", "Quarrystone", "Full-stack Engineer", 80, "contact", 210, "Enter the email code", "The site sent a six-digit code to your inbox to confirm the address.");

  stopped("Kestrel Labs", "Product Engineer, AI", 93, "questions", 26, "Stopped: 2 questions need you", { closesAt: iso(now + 4 * DAY) });
  stopped("Quillstack", "Founding Engineer", 86, "questions", 27, "Stopped: 2 questions need you");
  stopped("Larkspur Health", "Product Engineer", 87, "questions", 130, "Stopped: 1 question needs you");
  const question = (id: string, title: string, detail: string, minutes: number, applicationIds: string[], more: Partial<Schemas["QuestionDecision"]> = {}) =>
    decisions.push({ id, kind: "question", title, detail, factLabel: null, draft: null, options: [], conflict: null, maxWords: null, stoppedAt: iso(now - minutes * MINUTE), postponed: false, applicationIds, ...more });
  question("decision-notice", "What is your notice period?", "Your résumé and your notes disagree, so the agent didn’t guess.", 26, ["kestrel-labs", "quillstack"], { factLabel: "Notice period", conflict: [{ value: "60 days", source: RESUME }, { value: "30 days", source: NOTES }] });
  question("decision-latency", "Describe a time you traded latency for accuracy.", "Required, 150 words at most. This draft comes from your project notes.", 26, ["kestrel-labs"], { maxWords: 150, draft: "On a support search tool I added a reranking step that raised median response time from 400 ms to 900 ms. Wrong answers were costing agents far more time than the wait, so we shipped it and cached the most common queries." });
  question("decision-office", "Can you be in the Bengaluru office two days a week?", "Required, and nothing in your profile covers office attendance.", 27, ["quillstack"], { factLabel: "Office attendance", options: ["Yes, two days works", "Yes, once I relocate", "No, remote only"] });
  question("decision-healthcare", "What draws you to working in healthcare?", "Required, and nothing in your notes covers it.", 130, ["larkspur-health"]);

  stopped("Windrow", "UI Engineer", 78, "submit", 12, "Filled in, waiting for your OK", { answers: standardAnswers });
  decisions.push({ id: "decision-windrow", kind: "review", title: "Ready to submit", detail: "Everything is filled in. Check it, then send it.", answers: standardAnswers, stoppedAt: iso(now - 12 * MINUTE), postponed: false, applicationIds: ["windrow"] });

  // In line
  for (const [i, [company, role, score]] of ([["Fernway", "Product Engineer", 90], ["Tessellate", "UI Engineer", 87], ["Fairlight", "AI Engineer", 88], ["Alderway", "Frontend Engineer", 71], ["Brackenfield", "Product Engineer", 82]] as const).entries()) {
    const t = now - (40 - i * 5) * MINUTE;
    applications.push(newApplication(company, role, now, { score, updatedAt: iso(t), timeline: [entry(t, `Found by the agent, ${score}% match`)] }));
  }

  // Submitted
  const sent = (company: string, role: string, score: number, ago: number, more: Partial<StoredApplication> = {}, then?: [number, string]) => {
    const t = now - ago, you = more.submittedBy === "you", updated = then ? now - then[0] : t;
    applications.push(newApplication(company, role, now, {
      score, stage: "applied", submittedAt: iso(t), submittedBy: "agent", updatedAt: iso(updated), answers: you ? [] : standardAnswers, resume: you ? null : writtenResume,
      evidence: you ? null : { reference: `${company.slice(0, 2).toUpperCase()}-${48000 + applications.length * 137}`, capturedAt: iso(t) },
      timeline: [entry(t - 34 * MINUTE, `Found by the agent, ${score}% match`), entry(t - 5 * MINUTE, "Started applying"), entry(t, you ? "You recorded this as submitted" : "Submitted", "submitted"), ...(then ? [entry(updated, then[1])] : [])], ...more,
    }));
  };
  const midnight = new Date(now).setHours(0, 0, 0, 0), gap = Math.min(30 * MINUTE, (now - midnight) / 9);
  ([["Marlowe Systems", "Product Engineer", 84], ["Pinecrest Robotics", "Frontend Engineer", 76], ["Anchorpoint", "Full-stack Engineer", 82], ["Rookery", "Senior Software Engineer", 80], ["Wayfarer Maps", "Frontend Engineer, Maps", 89], ["Halfmoon", "Product Engineer", 78], ["Ledgerly", "Software Engineer, Billing", 74], ["Stillwater AI", "Applied AI Engineer", 92]] as const)
    .forEach(([company, role, score], i) => sent(company, role, score, gap * (i + 1), i === 6 ? { submittedBy: "you" } : {}));
  sent("Cobalt Row", "Product Engineer", 83, 6 * DAY);
  sent("Millrace", "Frontend Engineer", 79, 8 * DAY);
  sent("Sundial", "Software Engineer", 72, 9 * DAY);
  const REPLY = "You moved this to Reply / Assessment", INTERVIEW = "You moved this to Interview";
  sent("Oxbow", "Product Engineer", 91, 5 * DAY, { stage: "reply", note: "Take-home due", dueAt: at(4, 23) }, [DAY, REPLY]);
  sent("Thornvale", "Frontend Engineer", 84, 7 * DAY, { stage: "reply", note: "Coding test due", dueAt: at(1, 18) }, [9 * HOUR, REPLY]);
  sent("Lanternfish", "Full-stack Engineer", 80, 6 * DAY, { stage: "reply", note: "Under review" }, [2 * DAY, REPLY]);
  sent("Meridian Loop", "Product Engineer", 95, 11 * DAY, { stage: "interview", note: "Second round", dueAt: at(2, 15) }, [DAY, INTERVIEW]);
  sent("Saltmarsh", "AI Product Engineer", 92, 9 * DAY, { stage: "interview", note: "Intro call", dueAt: at(5, 11.5) }, [3 * DAY, INTERVIEW]);
  sent("Norwick AI", "Applied AI Engineer", 93, 12 * DAY, { stage: "interview", note: "Waiting for a date" }, [4 * DAY, INTERVIEW]);
  sent("Foxglove Studio", "Design Engineer", 88, 24 * DAY, { stage: "finished", outcome: "offer", note: "Answer the offer", dueAt: at(8, 18) }, [DAY, "You recorded an offer"]);
  sent("Ironwood", "Software Engineer", 71, 10 * DAY, { stage: "finished", outcome: "rejected" }, [3 * DAY, "You recorded a rejection"]);
  sent("Bluebell", "Frontend Engineer", 74, 14 * DAY, { stage: "finished", outcome: "rejected", note: "Position filled" }, [5 * DAY, "You recorded a rejection"]);

  // Closed without applying
  for (const [company, role, score, outcome, text, days] of [["Duskfield", "UI Engineer", 69, "skipped", "You skipped this application", 4], ["Merrowby", "Software Engineer", 77, "posting_closed", "Posting closed before the agent applied", 6]] as const) {
    applications.push(newApplication(company, role, now, { score, stage: "finished", outcome, updatedAt: iso(now - days * DAY), timeline: [entry(now - days * DAY - 3 * HOUR, `Found by the agent, ${score}% match`), entry(now - days * DAY, text)] }));
  }
  return { applications, decisions };
}

/** Jobs the agent "finds" on later runs. */
export const undiscovered: [string, string, number][] = [["Goldcrest", "Product Engineer", 89], ["Embervale", "AI Engineer", 91], ["Rushlight", "Senior Frontend Engineer", 80], ["Cloverfield Data", "Product Engineer", 83], ["Tidepool Labs", "Frontend Engineer", 84], ["Nimbus Freight", "Full-stack Engineer", 73]];
