"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, type ReactNode } from "react";
import { queries } from "@/api/queries";
import { Dialog } from "@/components/dialog/dialog";
import { useWhileClosing } from "@/lib/use-while-closing";
import { AnswerWindow, LinkWindow } from "./answer-window";
import { DocumentWindow, SourceWindow } from "./file-windows";
import { FactWindow, GapsWindow } from "./fact-windows";
import { RuleWindow } from "./rule-window";
import { ruleName, type Rule } from "./words";

/** Which window is open, and what it is about */
export type At =
  | { kind: "fact" | "answer" | "link" | "document" | "source"; id: string }
  | { kind: "rule"; rule: Rule }
  | { kind: "new fact" | "new answer" | "new link" | "gaps" };
export type Open = (at: At) => void;

/** Every window on this page. They share one, so going from a fact to the file it came from only changes what is inside. */
export function Windows({ at, go, close }: { at: At | null; go: Open; close: () => void }) {
  const { last, time } = useWhileClosing(at), lists = useLists();
  const { title, body, wide } = last ? inside(last, lists, go, close) : { title: "", body: null };
  // It was deleted, or the address names one that isn't there
  const gone = Boolean(at) && body === undefined;
  useEffect(() => { if (gone) close(); }, [gone, close]);
  return <Dialog open={Boolean(at) && !gone} onClose={close} title={title} size={wide ? "wide" : "normal"}><div key={time} style={{ display: "contents" }}>{body}</div></Dialog>;
}

function useLists() {
  return {
    facts: useQuery(queries.facts()).data?.items, answers: useQuery(queries.answers()).data?.items, links: useQuery(queries.links()).data?.items,
    documents: useQuery(queries.documents()).data?.items, sources: useQuery(queries.sources()).data?.items, profile: useQuery(queries.profile()).data,
  };
}

/** `body` is `null` while its list loads, and `undefined` when it isn't in the list */
function inside(at: At, lists: ReturnType<typeof useLists>, go: Open, close: () => void): { title: string; body: ReactNode | undefined; wide?: boolean } {
  const pick = <Item extends { id: string }>(list: Item[] | undefined, id: string, show: (item: Item) => { title: string; body: ReactNode; wide?: boolean }) => {
    const item = list?.find((x) => x.id === id);
    return item ? show(item) : { title: "", body: list ? undefined : null };
  };
  switch (at.kind) {
    case "fact": return pick(lists.facts, at.id, (fact) => ({ title: fact.conflict ? fact.label : "Edit fact", body: <FactWindow fact={fact} go={go} close={close} /> }));
    case "answer": return pick(lists.answers, at.id, (saved) => ({ title: "Edit answer", body: <AnswerWindow answer={saved} go={go} close={close} /> }));
    case "link": return pick(lists.links, at.id, (link) => ({ title: "Edit link", body: <LinkWindow link={link} close={close} /> }));
    case "document": return pick(lists.documents, at.id, (document) => ({ title: document.name, wide: true, body: <DocumentWindow document={document} /> }));
    case "source": return pick(lists.sources, at.id, (source) => ({ title: source.name, body: <SourceWindow source={source} facts={lists.facts ?? []} answers={lists.answers ?? []} document={lists.documents?.find((x) => x.sourceId === source.id)} go={go} /> }));
    case "new fact": return { title: "Add a fact", body: <FactWindow fact={null} gaps={lists.profile?.missingFacts.length} go={go} close={close} /> };
    case "new answer": return { title: "Write an answer", body: <AnswerWindow answer={null} go={go} close={close} /> };
    case "new link": return { title: "Add a link", body: <LinkWindow link={null} close={close} /> };
    case "gaps": return { title: "Answer these once", body: lists.profile ? <GapsWindow labels={lists.profile.missingFacts} close={close} /> : null };
    case "rule": return { title: ruleName[at.rule], body: lists.profile ? <RuleWindow rule={at.rule} saved={lists.profile} close={close} /> : null };
  }
}
