import type { Schemas } from "@/api/client";

type Decision = Schemas["Decision"];

/** `steps` is everything that is not a question: manual steps, and applications waiting for an OK */
export type Show = "all" | "questions" | "steps";
export const showIn = (address: URLSearchParams): Show => { const show = address.get("show"); return show === "questions" || show === "steps" ? show : "all"; };
export const filtered = (all: Decision[], show: Show) => all.filter((d) => show === "all" || (show === "questions") === (d.kind === "question"));

/** The decision Needs Attention shows for an address: the one it names, or else the first */
export function decisionAt(all: Decision[], address: URLSearchParams): Decision | undefined {
  const list = filtered(all, showIn(address));
  return list.find((d) => d.id === address.get("decision")) ?? list[0];
}
