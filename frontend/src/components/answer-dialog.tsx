"use client";

import { useState, type ReactNode } from "react";
import { Button } from "./button/button";
import { Dialog } from "./dialog/dialog";
import { DialogForm } from "./dialog/dialog-form";
import { AreaField, TextField } from "./field/field";
import { useWhileClosing } from "@/lib/use-while-closing";

interface Props {
  /** What to start from. `null` closes the window. */
  start: { title: string; text: string } | null;
  heading: string;
  /** The question is known, so only the answer can change */
  fixed?: boolean;
  /** Such as where it came from */
  children?: ReactNode;
  saving: boolean;
  /** Why saving failed, in words */
  problem?: string;
  onSave: (title: string, text: string) => void;
  onClose: () => void;
}

/** Writing or changing an answer the agent can use again */
export function AnswerDialog({ start, heading, children, ...rest }: Props) {
  const { last, time } = useWhileClosing(start);
  return <Dialog open={Boolean(start)} onClose={rest.onClose} title={heading}>{children}{last && <AnswerForm key={time} start={last} {...rest} />}</Dialog>;
}

/** The same without a window, for one that already has its own. `actions` go beside Save. */
export function AnswerForm({ start, fixed, saving, problem, onSave, actions }: Omit<Props, "heading" | "children" | "onClose"> & { start: { title: string; text: string }; actions?: ReactNode }) {
  const [title, setTitle] = useState(start.title), [text, setText] = useState(start.text), [checked, setChecked] = useState(false);
  const send = () => { setChecked(true); if (!saving && title.trim() && text.trim()) onSave(title.trim(), text.trim()); };
  return (
    <DialogForm onSend={send} actions={<><Button type="submit" look="primary" busy={saving}>Save</Button>{actions}</>}>
      {fixed ? <h3>{start.title}</h3> : <TextField label="Question" maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} problem={checked && !title.trim() ? "Write the question it answers." : undefined} />}
      <AreaField label="Your answer" rows={6} maxLength={5000} value={text} onChange={(event) => setText(event.target.value)} problem={checked && !text.trim() ? "Write an answer first." : problem} />
    </DialogForm>
  );
}
