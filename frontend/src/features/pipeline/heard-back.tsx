"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { answer, api, type Schemas } from "@/api/client";
import { refreshAll } from "@/api/queries";
import { Button } from "@/components/button/button";
import { useToast } from "@/components/toast/toast";
import { daysSince, forDateField } from "@/lib/format";
import { heard } from "./check-in";
import styles from "./details.module.css";
import { FollowUp } from "./follow-up";
import { progressKey, progressOf, useProgress, type Progress } from "./use-progress";

type Application = Schemas["Application"];

/** Records what the employer said, what is next, and when. Pressing the chosen one again takes it back. */
export function HeardBack({ application: a, onHeard }: { application: Application; onHeard: (to: Progress) => void }) {
  const progress = useProgress(), [following, setFollowing] = useState(false), now = progressOf(a);
  const dated = a.stage === "reply" || a.stage === "interview" || a.outcome === "offer";
  const record = (pressed: Progress) => { const to = pressed === now ? "applied" : pressed; progress.mutate({ application: a, to }); onHeard(to); };
  return (
    <section className={styles.heard} aria-label="Heard back?" data-rise>
      <h3>Heard back?</h3>
      <div className={styles.chips}>{heard.map(({ to, label }) => <button key={to} type="button" data-fill aria-pressed={now === to} onClick={() => record(to)}>{label}</button>)}</div>
      <Next key={`${a.stage}${a.outcome}`} application={a} dated={dated} />
      {a.stage === "applied" && daysSince(a.submittedAt!) > 5 && <Button className={styles.write} onClick={() => setFollowing(true)}>Write a follow-up</Button>}
      <FollowUp application={following ? a : null} onClose={() => setFollowing(false)} />
    </section>
  );
}

const SAVE_MS = 700;

/** What is next, and when. Saves by itself a moment after the last change. */
function Next({ application: { id, note, dueAt }, dated }: { application: Application; dated: boolean }) {
  const client = useQueryClient(), toast = useToast();
  const [what, setWhat] = useState(note), [at, setAt] = useState(forDateField(dueAt));
  const saving = useMutation({
    scope: { id: progressKey.join() },
    mutationFn: (body: { note: string; dueAt: string | null }) => answer(api.PATCH("/applications/{id}", { params: { path: { id } }, body })),
    onSuccess: () => void refreshAll(client), // the next change doesn't wait for the page
    onError: (error) => toast.show(`That note wasn’t saved. ${error.message}`, { tone: "error" }),
  });
  const { mutate } = saving, waiting = useRef<{ note: string; dueAt: string | null } | null>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const saveNow = () => { clearTimeout(timer.current); if (waiting.current) mutate(waiting.current); waiting.current = null; };
  const change = (nextWhat: string, nextAt: string) => {
    setWhat(nextWhat); setAt(nextAt);
    waiting.current = { note: nextWhat.trim(), dueAt: nextAt ? new Date(nextAt).toISOString() : null };
    clearTimeout(timer.current);
    timer.current = setTimeout(saveNow, SAVE_MS);
  };
  // Closing the panel straight after typing still saves
  useEffect(() => () => { clearTimeout(timer.current); if (waiting.current) mutate(waiting.current); waiting.current = null; }, [mutate]);

  return (
    <div className={dated ? styles.pair : undefined}>
      <input value={what} maxLength={200} placeholder={dated ? "What’s next? Test, call" : "Add a note"} aria-label={dated ? "What’s next" : "Note"} onChange={(event) => change(event.target.value, at)} onBlur={saveNow} />
      {dated && <input type="datetime-local" value={at} aria-label="When" onChange={(event) => change(what, event.target.value)} onBlur={saveNow} />}
      <span className="visually-hidden" role="status">{saving.isSuccess ? "Saved" : ""}</span>
    </div>
  );
}
