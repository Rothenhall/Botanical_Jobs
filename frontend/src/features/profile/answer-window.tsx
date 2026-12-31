"use client";

import { useState } from "react";
import { answer, api, ApiError, type Schemas } from "@/api/client";
import { useAct } from "@/api/use-act";
import { useChange } from "@/api/use-change";
import { useSaveAnswer } from "@/api/use-save-answer";
import { AnswerForm } from "@/components/answer-dialog";
import { Button } from "@/components/button/button";
import { DialogForm } from "@/components/dialog/dialog-form";
import { TextField } from "@/components/field/field";
import { useToast } from "@/components/toast/toast";
import { From } from "./from";
import type { Open } from "./windows";

export function AnswerWindow({ answer: saved, go, close }: { answer: Schemas["Answer"] | null; go: Open; close: () => void }) {
  const toast = useToast(), save = useSaveAnswer(() => { close(); toast.show("Answer saved."); });
  const remove = useChange({ run: ({ id }: Schemas["Answer"]) => answer(api.DELETE("/answers/{id}", { params: { path: { id } } })), done: (gone) => `${gone.title} deleted.`, onDone: close });
  return (
    <>
      <AnswerForm start={saved ?? { title: "", text: "" }} saving={save.isPending} problem={save.error?.message} onSave={(title, text) => save.mutate({ id: saved?.id ?? null, title, text })}
        actions={saved && <Button icon="trash" busy={remove.isPending} onClick={() => remove.mutate(saved)}>Delete</Button>} />
      {saved && <From source={saved.source} go={go} />}
    </>
  );
}

export function LinkWindow({ link, close }: { link: Schemas["Link"] | null; close: () => void }) {
  const [label, setLabel] = useState(link?.label ?? ""), [url, setUrl] = useState(link?.url ?? ""), [checked, setChecked] = useState(false);
  const save = useAct({
    run: (next: { url: string; label?: string }) => (link ? answer(api.PATCH("/links/{id}", { params: { path: { id: link.id } }, body: next })) : answer(api.POST("/links", { body: next }))),
    onDone: close, done: (_, { label: name }) => `${name} saved.`, quiet: true,
  });
  const remove = useChange({ run: ({ id }: Schemas["Link"]) => answer(api.DELETE("/links/{id}", { params: { path: { id } } })), done: (gone) => `${gone.label} deleted.`, onDone: close });
  const unnamed = Boolean(link) && !label.trim(), badLink = save.error instanceof ApiError && save.error.code === "invalid_link";
  const send = () => { setChecked(true); if (!save.isPending && url.trim() && !unnamed) save.mutate({ url: url.trim(), label: label.trim() || undefined }); };
  return (
    <DialogForm onSend={send} actions={(
      <>
        <Button type="submit" look="primary" busy={save.isPending}>Save</Button>
        {link && <Button icon="trash" busy={remove.isPending} onClick={() => remove.mutate(link)}>Delete</Button>}
      </>
    )}>
      <TextField label="Link" type="url" inputMode="url" autoComplete="off" autoFocus={!link} value={url} onChange={(event) => { setUrl(event.target.value); save.reset(); }} problem={checked && !url.trim() ? "Paste a link first." : badLink || save.error ? save.error!.message : undefined} />
      <TextField label="Name" maxLength={60} value={label} onChange={(event) => setLabel(event.target.value)} hint={link ? undefined : "Leave it empty to name it after the site."} problem={checked && unnamed ? "Give it a name." : undefined} />
    </DialogForm>
  );
}
