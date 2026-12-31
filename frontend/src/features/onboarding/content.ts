import type { homeOf } from "@/lib/home";
import { yearly } from "@/lib/home";

/** The six steps, and a last look at what was found */
export const steps = ["Résumé", "Your details", "Common questions", "What to look for", "Résumé formats", "Your rules"], LAST = steps.length + 1;

/** What the agent says on each step */
export const says = [
  "Start with your résumé. I read it so you never retype it.",
  "Here’s what I found. Fix anything I got wrong.",
  "Employers ask these on almost every form. Answer once and I’ll remember.",
  "Tell me what’s worth applying for. I skip everything else.",
  "Pick the formats you like. For each job, I write a new résumé in one of them.",
  "You decide how much I do alone. You can change this any day.",
];

type Home = ReturnType<typeof homeOf>;
const same = (value: string) => ({ value, label: value });

/** The four that stop most applications. Each is saved as a fact with this label. */
export const questions: { label: string; ask: (home: Home) => string; options: (home: Home) => { value: string; label: string }[] }[] = [
  { label: "Notice period", ask: () => "How soon can you join?", options: () => ["Right away", "15 days", "30 days", "60 days", "90 days"].map(same) },
  { label: "Expected salary", ask: () => "What pay do you expect?", options: ({ usual, currency }) => usual.map((amount) => same(yearly(amount, currency))) },
  { label: "Relocation", ask: () => "Would you relocate?", options: () => ["Yes, anywhere", "Only in my country", "Remote only"].map(same) },
  {
    label: "Work authorisation", ask: ({ india }) => (india ? "Can you work in India without a visa?" : "Can you work where you live without a visa?"),
    options: ({ india }) => [{ value: india ? "India, no sponsorship needed" : "No sponsorship needed", label: "Yes" }, { value: india ? "Needs sponsorship to work in India" : "Needs sponsorship", label: "No, I need sponsorship" }],
  },
];

export const roles = ["Product engineer", "Frontend engineer", "Full-stack engineer", "AI engineer", "Design engineer", "Platform engineer"].map(same);
export const places = ({ india }: Home) => (india ? ["Remote India", "Bengaluru", "Hyderabad", "Pune", "Mumbai", "Delhi NCR"] : ["Remote", "Hybrid", "On site"]).map(same);
