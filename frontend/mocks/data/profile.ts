import type { Schemas } from "../types";

// A made-up person. Never put a real person's details here: this repository can be read by others.
const resume = "resume_product_2026.pdf";
const from = (sourceId: string, name: string): Schemas["SourceRef"] => ({ kind: "source", sourceId, name });
const RESUME = from("source-resume", resume);
const NOTES = from("source-notes", "Pasted notes");
export const YOU: Schemas["SourceRef"] = { kind: "you", sourceId: null, name: "Entered by you" };

/** Facts employers often ask for. */
export const commonFacts = ["Notice period", "Expected salary", "Current salary", "Relocation", "Work authorisation", "On-call", "Office attendance", "Reason for leaving"];

export function sampleProfile(ago: (days: number) => string) {
  const fact = (id: string, label: string, value: string, source: Schemas["SourceRef"], conflict: Schemas["Fact"]["conflict"] = null): Schemas["Fact"] => ({ id, label, value, source, unsure: false, conflict });
  return {
    profile: {
      name: "Asha Menon",
      timeZone: "Asia/Kolkata",
      preferences: {
        targetRoles: ["Product engineer", "Frontend engineer", "AI engineer"],
        locations: ["Remote India", "Bengaluru"],
        minimumPay: { amount: 4000000, currency: "INR", period: "year" },
        excludedCompanies: [] as string[],
        dailyLimit: 25,
        contactMe: "when_needed",
      },
    } satisfies Schemas["Profile"] as Schemas["Profile"],
    autoSubmit: true,
    picks: ["classic", "engineering-one-page"],
    onboardedAt: ago(12) as string | null,
    facts: [
      fact("fact-title", "Current title", "Product engineer", RESUME),
      fact("fact-experience", "Experience", "6 years", RESUME),
      fact("fact-notice", "Notice period", "60 days", RESUME, { value: "30 days", source: NOTES }),
      fact("fact-relocation", "Relocation", "Open to Bengaluru", NOTES),
      fact("fact-authorisation", "Work authorisation", "India, no sponsorship needed", NOTES),
      fact("fact-salary", "Expected salary", "₹45 lakh a year", NOTES),
      fact("fact-stack", "Main stack", "TypeScript, React, Python, Postgres", RESUME),
      fact("fact-location", "Location", "Pune, India", RESUME),
      { ...fact("fact-education", "Education", "B.Tech, Computer Science", RESUME), unsure: true },
      fact("fact-languages", "Languages", "English, Hindi, Malayalam", NOTES),
      fact("fact-hours", "Working hours", "IST, flexible until 9 PM", YOU),
    ],
    answers: [
      { id: "answer-rag", title: "RAG latency tradeoff", text: "Built retrieval over 40,000 support articles. Reranking raised answer accuracy but doubled response time, so I streamed the first passage early and ran the rerank behind it.", source: from("source-case", "case_study_support_search.pdf") },
      { id: "answer-migration", title: "Design system migration", text: "Moved 60 screens from three component libraries to one over two quarters, with a codemod for the routine changes and a weekly review for the rest.", source: RESUME },
      { id: "answer-teams", title: "Why I like small teams", text: "I do my best work close to customers, where I can take a problem from the first conversation to the shipped fix.", source: NOTES },
      { id: "answer-bug", title: "Hardest bug I fixed", text: "Search results went stale for one customer in fifty. I traced it to a cache key that ignored language, added a test for it and wrote up how to spot the next one.", source: YOU },
    ] as Schemas["Answer"][],
    links: [
      { id: "link-portfolio", label: "Portfolio", url: "https://portfolio.example/work" },
      { id: "link-code", label: "GitHub", url: "https://code.example/asha" },
      { id: "link-site", label: "Personal site", url: "https://asha.example" },
    ] as Schemas["Link"][],
    documents: [
      { id: "document-resume", name: resume, type: "resume", size: 188416, isDefault: true, sourceId: "source-resume", addedAt: ago(12) },
      { id: "document-resume-ai", name: "resume_ai_engineer.pdf", type: "resume", size: 195584, isDefault: false, sourceId: "source-resume-ai", addedAt: ago(12) },
      { id: "document-case", name: "case_study_support_search.pdf", type: "case_study", size: 2202009, isDefault: false, sourceId: "source-case", addedAt: ago(9) },
      { id: "document-letter", name: "cover_letter_template.docx", type: "cover_letter", size: 38912, isDefault: false, sourceId: "source-letter", addedAt: ago(8) },
    ] as Schemas["Document"][],
    sources: [
      { id: "source-notes", name: "Pasted notes", kind: "note", status: "ready", addedFacts: 5, addedAnswers: 1, conflicts: 1, error: null, text: "Notice period: 30 days\nRelocation: Open to Bengaluru\nWork authorisation: India, no sponsorship needed\nExpected salary: ₹45 lakh a year\nLanguages: English, Hindi, Malayalam\n\nI do my best work close to customers, where I can take a problem from the first conversation to the shipped fix.", addedAt: ago(3) },
      { id: "source-scan", name: "scan_certificate.heic", kind: "file", status: "failed", addedFacts: 0, addedAnswers: 0, conflicts: 0, error: "This file type can’t be read.", text: null, addedAt: ago(3) },
      { id: "source-letter", name: "cover_letter_template.docx", kind: "file", status: "ready", addedFacts: 0, addedAnswers: 0, conflicts: 0, error: null, text: null, addedAt: ago(8) },
      { id: "source-case", name: "case_study_support_search.pdf", kind: "file", status: "ready", addedFacts: 0, addedAnswers: 1, conflicts: 0, error: null, text: null, addedAt: ago(9) },
      { id: "source-resume", name: resume, kind: "file", status: "ready", addedFacts: 5, addedAnswers: 1, conflicts: 0, error: null, text: null, addedAt: ago(12) },
      { id: "source-resume-ai", name: "resume_ai_engineer.pdf", kind: "file", status: "ready", addedFacts: 0, addedAnswers: 0, conflicts: 0, error: null, text: null, addedAt: ago(12) },
    ] as Schemas["Source"][],
  };
}
