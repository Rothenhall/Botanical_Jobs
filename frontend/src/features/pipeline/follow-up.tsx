"use client";

import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import type { Schemas } from "@/api/client";
import { queries } from "@/api/queries";
import { Button } from "@/components/button/button";
import { Dialog } from "@/components/dialog/dialog";
import { AreaField } from "@/components/field/field";
import { Failed } from "@/components/notice/notice";
import { Bone } from "@/components/skeleton/skeleton";
import { useToast } from "@/components/toast/toast";
import { count, daysSince } from "@/lib/format";
import styles from "./pipeline.module.css";
import { useCheckIn } from "./use-check-in";

/** A short note to an employer that has been quiet. The person sends it themselves. */
export function FollowUp({ application, onClose }: { application: Schemas["Application"] | null; onClose: () => void }) {
  const [last, setLast] = useState(application); // stays while the window closes
  if (application && application !== last) setLast(application);
  return (
    <Dialog open={Boolean(application)} onClose={onClose} title={`Follow up with ${last?.company}`}>
      {last && <Letter key={last.id} application={last} onClose={onClose} />}
    </Dialog>
  );
}

function Letter({ application, onClose }: { application: Schemas["Application"]; onClose: () => void }) {
  const draft = useQuery(queries.followUp(application.id)), checkIn = useCheckIn(), toast = useToast();
  const [edited, setEdited] = useState<string | null>(null), [copied, setCopied] = useState(false), field = useRef<HTMLTextAreaElement>(null);
  const text = edited ?? draft.data?.text ?? "";

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2_500); }
    catch { field.current?.select(); toast.show("Your browser didn’t allow copying. The message is selected, so copy it yourself.", { tone: "error" }); }
  };
  if (draft.isError) return <Failed what="The draft" error={draft.error} retrying={draft.isFetching} onRetry={() => draft.refetch()} />;
  return (
    <>
      <p>{application.submittedAt && `Sent ${count(daysSince(application.submittedAt), "day")} ago. `}One short, polite note one to two weeks in is normal.</p>
      {draft.data ? <AreaField ref={field} label="Message" rows={9} value={text} onChange={(event) => setEdited(event.target.value)} /> : <Bone height={270} radius={12} />}
      <div className={styles.actions}>
        <Button look="primary" icon={copied ? "check" : undefined} disabled={!draft.data} onClick={copy}>{copied ? "Copied" : "Copy it"}</Button>
        <Button onClick={() => { onClose(); checkIn.mutate({ application, result: "followed_up" }); }}>I sent it</Button>
      </div>
    </>
  );
}
