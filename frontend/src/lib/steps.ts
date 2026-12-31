import type { Schemas } from "@/api/client";

/** The six steps of filling in an application, in order, in plain words */
export const steps: { id: Schemas["Step"]; name: string; full: string; doing: string; with: string }[] = [
  { id: "posting", name: "Posting", full: "Reading the posting", doing: "Reading the posting", with: "for" },
  { id: "contact", name: "Contact", full: "Contact details", doing: "Filling contact details", with: "for" },
  { id: "resume", name: "Résumé", full: "Résumé", doing: "Uploading résumé", with: "for" },
  { id: "history", name: "History", full: "Work history", doing: "Filling work history", with: "for" },
  { id: "questions", name: "Questions", full: "Questions", doing: "Answering questions", with: "for" },
  { id: "submit", name: "Submit", full: "Submit", doing: "Submitting application", with: "to" },
];
export const stepOf = (id: Schemas["Step"]) => steps.find((step) => step.id === id)!;
