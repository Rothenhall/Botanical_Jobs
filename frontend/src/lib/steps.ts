import type { Schemas } from "@/api/client";

/** The six steps of filling in an application, in order, in plain words */
export const steps: { id: Schemas["Step"]; name: string; doing: string; with: string }[] = [
  { id: "posting", name: "Posting", doing: "Reading the posting", with: "for" },
  { id: "contact", name: "Contact", doing: "Filling contact details", with: "for" },
  { id: "resume", name: "Résumé", doing: "Uploading résumé", with: "for" },
  { id: "history", name: "History", doing: "Filling work history", with: "for" },
  { id: "questions", name: "Questions", doing: "Answering questions", with: "for" },
  { id: "submit", name: "Submit", doing: "Submitting application", with: "to" },
];
export const stepOf = (id: Schemas["Step"]) => steps.find((step) => step.id === id)!;
