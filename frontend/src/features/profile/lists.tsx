"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { answer, api, type Schemas } from "@/api/client";
import { queries } from "@/api/queries";
import { useChange } from "@/api/use-change";
import { useAct } from "@/api/use-act";
import { Button, ButtonLink, IconButton, IconLink } from "@/components/button/button";
import { Icon } from "@/components/icon/icon";
import { PagedList, pageOf } from "@/components/paged-list/paged-list";
import { Segmented } from "@/components/segmented/segmented";
import { classes } from "@/lib/classes";
import { count, fileSize } from "@/lib/format";
import { routes } from "@/lib/routes";
import styles from "./profile.module.css";
import { Swept } from "./swept";
import type { Know, More } from "./use-place";
import type { Open } from "./windows";
import { documentType, ruleName, rulesOf } from "./words";

/** What the person should look at comes first: two values that disagree, then what the agent may have read wrongly */
const urgency = ({ conflict, unsure }: Schemas["Fact"]) => (conflict ? 2 : unsure ? 1 : 0);
const urgentFirst = (facts: Schemas["Fact"][]) => facts.toSorted((a, b) => urgency(b) - urgency(a));

/** What the agent knows about the person, and the rules it follows. `fresh` is the file or note it has just read. */
export function KnowList({ know, onKnow, fresh, onOpen }: { know: Know; onKnow: (to: Know) => void; fresh: string | null; onOpen: Open }) {
  const photo = Boolean(useQuery({ ...queries.photo(), enabled: know === "preferences" }).data);
  const facts = useQuery(queries.facts()).data?.items, profile = useQuery(queries.profile()).data, router = useRouter();
  const missing = facts?.length ? profile?.missingFacts.length ?? 0 : 0, conflicts = facts?.filter((fact) => fact.conflict).length ?? 0;
  const head = (
    <>
      <Segmented label="Facts or preferences" value={know} onChange={onKnow} options={[{ value: "facts", label: "About you", count: facts?.length }, { value: "preferences", label: "Preferences" }]} />
      {know === "facts" && (
        <div className={styles.tools}>
          {missing > 0 && <Button size="small" className={styles.gaps} aria-label={`${missing} to add: answer the common questions`} onClick={() => onOpen({ kind: "gaps" })}>{missing} to add</Button>}
          {conflicts > 0 && <span className={styles.badge}>{count(conflicts, "conflict")}</span>}
          <IconButton icon="plus" label="Add a fact" onClick={() => onOpen({ kind: "new fact" })} />
        </div>
      )}
    </>
  );
  if (know === "preferences") {
    const rules = (saved: Schemas["ProfileResponse"]) => [{ id: "formats" as const, value: `${saved.formats.length} picked${photo ? ", photo added" : ""}` }, ...rulesOf(saved)];
    return (
      <PagedList key="preferences" name="Preferences" head={head} look="cells" empty="" query={(page) => ({ ...queries.profile(), select: (saved: Schemas["ProfileResponse"]) => pageOf(rules(saved), page) })}
        row={({ id, value }) => (
          <button type="button" data-fill className={styles.cell} onClick={() => (id === "formats" ? router.push(routes.formats) : onOpen({ kind: "rule", rule: id }))}><span>{id === "formats" ? "Résumé formats" : ruleName[id]}</span><b data-cut>{value}</b></button>
        )} />
    );
  }
  return (
    <PagedList key="facts" name="About you" head={head} look="cells" empty="Nothing here yet. Add a résumé or a note and the agent fills this in." query={(page) => ({ ...queries.facts(), select: (all: { items: Schemas["Fact"][] }) => pageOf(urgentFirst(all.items), page) })}
      row={({ id, label, value, source, conflict, unsure }) => {
        const added = Boolean(fresh) && [source.sourceId, conflict?.source.sourceId].includes(fresh);
        return (
          <button type="button" data-fill className={classes(styles.cell, conflict && styles.two, added && styles.fresh)} onClick={() => onOpen({ kind: "fact", id })}>
            <span>{label}{unsure && !conflict && <em>Check this</em>}</span><Swept now={added}>{conflict ? `${value} or ${conflict.value}?` : value}</Swept>
          </button>
        );
      }} />
  );
}

const MORE = [{ value: "answers" as const, label: "Answers" }, { value: "links" as const, label: "Links" }], ALL = [...MORE, { value: "documents" as const, label: "Documents", className: styles.narrow }];

/** Longer answers and links the agent can use */
export function MoreList({ more, onMore, onOpen }: { more: More; onMore: (to: More) => void; onOpen: Open }) {
  const shown = more === "links" ? "links" : "answers";
  const head = (
    <>
      <Segmented label="Answers or links" value={shown} onChange={onMore} options={ALL} />
      <div className={styles.tools}><IconButton icon="plus" label={shown === "links" ? "Add a link" : "Write an answer"} onClick={() => onOpen({ kind: shown === "links" ? "new link" : "new answer" })} /></div>
    </>
  );
  return shown === "links" ? (
    <PagedList key="links" name="Links" head={head} empty="No links yet. Add your portfolio or GitHub, and the agent uses them on forms." query={(page) => ({ ...queries.links(), select: (all: { items: Schemas["Link"][] }) => pageOf(all.items, page) })}
      row={({ id, label, url }) => (
        <div data-fill className={styles.entry}>
          <button type="button" className={styles.open} onClick={() => onOpen({ kind: "link", id })}><Icon name="link" /><span><b>{label}</b>{url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</span></button>
          <IconLink icon="external" label={`Open ${label}`} href={url} />
        </div>
      )} />
  ) : (
    <PagedList key="answers" name="Answers" head={head} empty="Nothing saved yet. Answers you choose to remember show up here." query={(page) => ({ ...queries.answers(), select: (all: { items: Schemas["Answer"][] }) => pageOf(all.items, page) })}
      row={({ id, title, text }) => <div data-fill className={styles.entry}><button type="button" className={styles.open} onClick={() => onOpen({ kind: "answer", id })}><span><b>{title}</b>{text}</span></button></div>} />
  );
}

/** Files, with the résumé the agent starts from. On a phone it takes turns with answers and links. */
export function DocumentList({ onMore, onOpen }: { onMore: (to: More) => void; onOpen: Open }) {
  const all = useQuery(queries.documents()).data?.items, noDefault = Boolean(all?.length) && !all!.some((document) => document.isDefault);
  const remove = useChange({ run: ({ id }: Schemas["Document"]) => answer(api.DELETE("/documents/{id}", { params: { path: { id } } })), done: ({ name }) => `${name} deleted.` });
  const setDefault = useAct({ run: ({ id }: Schemas["Document"]) => answer(api.PATCH("/documents/{id}", { params: { path: { id } }, body: { isDefault: true } })), done: ({ name }) => `The agent now starts from ${name}.` });
  const head = (
    <>
      <h2 className={styles.wide}>Documents</h2>
      <Segmented label="Answers, links or documents" className={styles.narrow} value="documents" onChange={onMore} options={ALL} />
      <div className={classes(styles.tools, styles.wide)}>{noDefault && <span className={styles.badge}>No default résumé</span>}<ButtonLink size="small" href={routes.formats}>Formats</ButtonLink></div>
    </>
  );
  return (
    <PagedList name="Documents" head={head} empty="Add a résumé so the agent can apply." query={(page) => ({ ...queries.documents(), select: (all: { items: Schemas["Document"][] }) => pageOf(all.items, page) })}
      row={(document) => {
        const { id, name, type, size, isDefault } = document;
        return (
          <div data-fill className={styles.entry}>
            <button type="button" className={styles.open} onClick={() => onOpen({ kind: "document", id })}><Icon name="file" /><span><b>{name}</b>{documentType[type]}, {fileSize(size)}</span></button>
            {isDefault ? <span className={styles.default}>Default</span> : type === "resume" && <Button size="small" look="outline" busy={setDefault.isPending && setDefault.variables.id === id} aria-label={`Make default: ${name}`} onClick={() => setDefault.mutate(document)}>Make default</Button>}
            <IconButton icon="trash" label={`Delete ${name}`} onClick={() => { if (!remove.isPending) remove.mutate(document); }} />
          </div>
        );
      }} />
  );
}
