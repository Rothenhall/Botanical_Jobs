import type { Schemas } from "@/api/client";
import type { Preferences } from "@/api/use-save-profile";
import { count, pay } from "@/lib/format";

export const documentType: Record<Schemas["Document"]["type"], string> = { resume: "Résumé", cover_letter: "Cover letter", case_study: "Case study", certificate: "Certificate", other: "Document" };

/** What came of something that was added: "Added 2 facts and 1 answer. 1 conflict to check." */
export function resultOf({ status, kind, addedFacts, addedAnswers, conflicts, error }: Schemas["Source"]) {
  if (status === "processing") return "Reading it now";
  if (status === "failed") return error ?? "It couldn’t be read.";
  const added = [addedFacts && count(addedFacts, "fact"), addedAnswers && count(addedAnswers, "answer")].filter(Boolean).join(" and ");
  return [added && `Added ${added}.`, conflicts && `${count(conflicts, "conflict")} to check.`].filter(Boolean).join(" ") || (kind === "file" ? "Kept as a document. Nothing new in it." : "Nothing new found.");
}

export const sourceName = ({ kind, name }: Schemas["SourceRef"]) => (kind === "you" ? "Entered by you" : name);

export const reviewModes = [
  { value: "alone", title: "Ask only when unsure", detail: "It submits alone and stops when something isn’t covered." },
  { value: "review", title: "Show me each one first", detail: "It fills in the form, then waits for your OK." },
] as const;

export const contactModes = [
  { value: "when_needed", title: "When it needs me", detail: "An email as soon as an application stops." },
  { value: "daily", title: "Once a day", detail: "One evening summary: what went out, what’s waiting, what’s coming up." },
  { value: "never", title: "Never", detail: "You check here yourself." },
] as const satisfies { value: Preferences["contactMe"]; title: string; detail: string }[];

export type Rule = "roles" | "places" | "pay" | "excluded" | "limit" | "review" | "contact" | "name" | "zone";
export const ruleName: Record<Rule, string> = { roles: "Target roles", places: "Locations", pay: "Minimum salary", excluded: "Excluded companies", limit: "Daily limit", review: "Before submitting", contact: "Email me", name: "Your name", zone: "Time zone" };

/** The person's rules, as they are shown */
export function rulesOf({ profile: { name, timeZone, preferences: p }, autoSubmit }: Schemas["ProfileResponse"]): { id: Rule; value: string }[] {
  return [
    { id: "roles", value: p.targetRoles.join(", ") || "Any" },
    { id: "places", value: p.locations.join(", ") || "Anywhere" },
    { id: "pay", value: (p.minimumPay && pay({ ...p.minimumPay, min: p.minimumPay.amount, max: null })) || "No minimum" },
    { id: "excluded", value: p.excludedCompanies.join(", ") || "None" },
    { id: "limit", value: count(p.dailyLimit, "application") },
    { id: "review", value: reviewModes.find((mode) => (mode.value === "alone") === autoSubmit)!.title },
    { id: "contact", value: contactModes.find((mode) => mode.value === p.contactMe)!.title },
    { id: "name", value: name || "Not set" },
    { id: "zone", value: timeZone.replace(/_/g, " ") },
  ];
}
