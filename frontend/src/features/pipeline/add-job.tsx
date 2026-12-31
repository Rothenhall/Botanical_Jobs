"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { answer, api, ApiError } from "@/api/client";
import { refreshAll } from "@/api/queries";
import { Button } from "@/components/button/button";
import { Dialog } from "@/components/dialog/dialog";
import { TextField } from "@/components/field/field";
import { useToast } from "@/components/toast/toast";
import { routes } from "@/lib/routes";
import styles from "./pipeline.module.css";

/** Gives the agent one posting to apply to */
export function AddJob() {
  const [open, setOpen] = useState(false), close = () => setOpen(false);
  return (
    <>
      <Button look="primary" icon="plus" onClick={() => setOpen(true)}>Add a job</Button>
      <Dialog open={open} onClose={close} title="Give the agent a job">{open && <JobForm onClose={close} />}</Dialog>
    </>
  );
}

function JobForm({ onClose }: { onClose: () => void }) {
  const [url, setUrl] = useState(""), [missing, setMissing] = useState(false), client = useQueryClient(), router = useRouter(), toast = useToast();
  const add = useMutation({
    mutationFn: (overLimit: boolean) => answer(api.POST("/applications", { body: { url: url.trim(), overLimit } })),
    onSuccess: (job) => { onClose(); toast.show(`${job.company} is in line. The agent reads the posting next.`); void refreshAll(client); router.push(routes.application(job.id)); },
  });
  const wrong = add.error instanceof ApiError ? add.error : null, overLimit = wrong?.code === "daily_limit_reached";
  const send = (event: FormEvent) => { event.preventDefault(); if (add.isPending) return; setMissing(!url.trim()); if (url.trim()) add.mutate(overLimit); };

  const problem = missing ? "Paste a link first."
    : wrong?.code === "duplicate_application" && wrong.applicationId ? <>{wrong.message} <Link href={routes.application(wrong.applicationId)} onClick={onClose}>Open it</Link></>
    : wrong && !overLimit ? wrong.message : undefined;
  return (
    <form className={styles.form} onSubmit={send} noValidate>
      <p>Paste the link to one posting on a company’s own site. The agent reads it, then applies.</p>
      <TextField label="Job posting link" type="url" inputMode="url" autoComplete="off" autoFocus value={url} problem={problem} onChange={(event) => { setUrl(event.target.value); setMissing(false); if (add.isError) add.reset(); }} />
      {overLimit && <p className={styles.ask} role="alert">{wrong.message} Apply to this one anyway?</p>}
      <div className={styles.actions}>
        <Button type="submit" look="primary" busy={add.isPending}>{overLimit ? "Yes, apply" : "Apply"}</Button>
        {overLimit && <Button onClick={onClose}>Not today</Button>}
      </div>
    </form>
  );
}
