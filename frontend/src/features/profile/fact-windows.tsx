"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { answer, api, ApiError, type Schemas } from "@/api/client";
import { queries, refreshAll } from "@/api/queries";
import { useChange } from "@/api/use-change";
import { Button } from "@/components/button/button";
import { DialogForm } from "@/components/dialog/dialog-form";
import { TextField } from "@/components/field/field";
import { Options } from "@/components/options/options";
import { useToast } from "@/components/toast/toast";
import { count } from "@/lib/format";
import { From } from "./from";
import type { Open } from "./windows";
import styles from "./windows.module.css";
import { sourceName } from "./words";

type Fact = Schemas["Fact"];

/** How many stopped applications ask about this, so the person hears what their answer set free */
async function waitingFor(labels: string[]) {
  const known = labels.map((label) => label.toLowerCase());
  const { items } = await answer(api.GET("/attention", { params: { query: { kind: "question", pageSize: 100 } } }));
  return items.reduce((sum, it) => sum + (it.kind === "question" && it.factLabel && known.includes(it.factLabel.toLowerCase()) ? it.applications.length : 0), 0);
}
const freed = (n: number) => (n ? ` ${count(n, "waiting application")} can carry on.` : "");

/** Adds a fact, changes one, or settles two values that disagree */
export function FactWindow({ fact, gaps = 0, go, close }: { fact: Fact | null; /** Common questions without an answer yet */ gaps?: number; go: Open; close: () => void }) {
  const [label, setLabel] = useState(fact?.label ?? ""), [value, setValue] = useState(fact && !fact.conflict ? fact.value : ""), [checked, setChecked] = useState(false);
  const client = useQueryClient(), toast = useToast(), conflict = fact?.conflict ?? null;
  const save = useMutation({
    mutationFn: async (next: { label: string; value: string }) => {
      const waiting = await waitingFor([next.label]).catch(() => 0);
      if (fact) await answer(api.PATCH("/facts/{id}", { params: { path: { id: fact.id } }, body: conflict ? { value: next.value } : next }));
      else await answer(api.POST("/facts", { body: next }));
      return waiting;
    },
    onSuccess: (waiting, next) => { close(); toast.show(`${next.label} set to ${next.value}.${freed(waiting)}`); return refreshAll(client); },
  });
  const remove = useChange({ run: ({ id }: Fact) => answer(api.DELETE("/facts/{id}", { params: { path: { id } } })), done: (gone) => `${gone.label} deleted.`, onDone: close });

  const send = () => { setChecked(true); if (!save.isPending && label.trim() && value.trim()) save.mutate({ label: label.trim(), value: value.trim() }); };
  const problem = save.error, taken = problem instanceof ApiError && problem.code === "duplicate_label";
  return (
    <DialogForm onSend={send} actions={(
      <>
        <Button type="submit" look="primary" busy={save.isPending}>Save</Button>
        {fact && <Button icon="trash" busy={remove.isPending} onClick={() => remove.mutate(fact)}>Delete</Button>}
      </>
    )}>
      {conflict ? (
        <>
          <p>Two sources disagree. Which one is right?</p>
          <Options label="Which one is right?" disabled={save.isPending} onChoose={(right) => save.mutate({ label: fact!.label, value: right })} options={[{ value: fact!.value, title: fact!.value, detail: sourceName(fact!.source) }, { value: conflict.value, title: conflict.value, detail: sourceName(conflict.source) }]} />
        </>
      ) : <TextField label="Name" maxLength={60} autoFocus={!fact} value={label} onChange={(event) => { setLabel(event.target.value); save.reset(); }} problem={checked && !label.trim() ? "Name it, such as Notice period." : taken ? problem.message : undefined} />}
      <TextField label={conflict ? "Something else" : "Answer"} maxLength={200} value={value} onChange={(event) => { setValue(event.target.value); save.reset(); }} problem={checked && !value.trim() ? (conflict ? "Pick one above, or write the right one." : "Write the answer.") : problem && !taken ? problem.message : undefined} />
      {!fact && gaps > 0 && <p>Employers often ask {count(gaps, "thing")} you haven’t answered yet. <button type="button" className={styles.link} onClick={() => go({ kind: "gaps" })}>Answer them once</button></p>}
      {fact?.unsure && !conflict && <p>I’m not sure I read this right. Correct it, or save it as it is.</p>}
      {fact && !conflict && <From source={fact.source} go={go} />}
    </DialogForm>
  );
}

const EXAMPLES: Record<string, string> = {
  "Current salary": "₹32 lakh a year", "On-call": "Happy to join a rotation", "Office attendance": "Two days a week in Bengaluru", "Reason for leaving": "Looking for a smaller team",
  "Notice period": "30 days", "Expected salary": "₹45 lakh a year", Relocation: "Open to Bengaluru", "Work authorisation": "India, no sponsorship needed",
};

/** The things employers ask most, all at once */
export function GapsWindow({ labels: now, close }: { labels: string[]; close: () => void }) {
  const [labels] = useState(now), [written, write] = useState<Record<string, string>>({}), client = useQueryClient(), toast = useToast(); // the list stays as it was while saving empties it
  const filled = labels.filter((label) => written[label]?.trim());
  const save = useMutation({
    mutationFn: async () => {
      const waiting = await waitingFor(filled).catch(() => 0), known = (await client.fetchQuery({ ...queries.profile(), staleTime: 0 })).missingFacts;
      // One that was saved before something failed isn't sent twice
      for (const label of filled.filter((it) => known.includes(it))) await answer(api.POST("/facts", { body: { label, value: written[label].trim() } }));
      return waiting;
    },
    onSuccess: (waiting) => { close(); toast.show(`${count(filled.length, "answer")} saved.${freed(waiting)}`); },
    onSettled: () => refreshAll(client),
  });
  return (
    <DialogForm onSend={() => { if (filled.length && !save.isPending) save.mutate(); }} actions={<Button type="submit" look="primary" busy={save.isPending} disabled={!filled.length && !save.isPending}>Save</Button>}>
      <p>Employers ask these often, and each one stops the agent. Leave out anything you’d rather answer yourself.</p>
      {labels.map((label, i) => <TextField key={label} label={label} maxLength={200} autoFocus={i === 0} hint={EXAMPLES[label] && !written[label] ? `Such as “${EXAMPLES[label]}”` : undefined} value={written[label] ?? ""} onChange={(event) => write({ ...written, [label]: event.target.value })} />)}
      {save.isError && <p role="alert">{save.error.message}</p>}
    </DialogForm>
  );
}
