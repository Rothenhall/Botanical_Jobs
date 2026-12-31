"use client";

import { useState } from "react";
import type { Schemas } from "@/api/client";
import { useSaveProfile } from "@/api/use-save-profile";
import { Button } from "@/components/button/button";
import { DialogForm } from "@/components/dialog/dialog-form";
import { SelectField, TextField } from "@/components/field/field";
import { Options } from "@/components/options/options";
import { useToast } from "@/components/toast/toast";
import { homeOf } from "@/lib/home";
import { contactModes, reviewModes, ruleName, type Rule } from "./words";
import styles from "./windows.module.css";

type Saved = Schemas["ProfileResponse"];
type Change = Parameters<ReturnType<typeof useSaveProfile>["mutate"]>[0];
interface Editor { saving: boolean; problem?: string; save: (change: Change) => void }

/** Changes one of the rules the agent follows */
export function RuleWindow({ rule, saved, close }: { rule: Rule; saved: Saved; close: () => void }) {
  const toast = useToast(), saving = useSaveProfile({ onSaved: () => { close(); toast.show(`${ruleName[rule]} saved.`); } });
  const editor: Editor = { saving: saving.isPending, problem: saving.error?.message, save: (change) => { if (!saving.isPending) saving.mutate(change); } };
  const { preferences: p } = saved.profile;
  switch (rule) {
    case "roles": return <Names {...editor} start={p.targetRoles} hint="Separate them with commas. Leave it empty for any role." onSave={(targetRoles) => editor.save({ preferences: { targetRoles } })} />;
    case "places": return <Names {...editor} start={p.locations} hint="Separate them with commas. Leave it empty for anywhere." onSave={(locations) => editor.save({ preferences: { locations } })} />;
    case "excluded": return <Names {...editor} start={p.excludedCompanies} hint="The agent never applies to these. Separate them with commas." onSave={(excludedCompanies) => editor.save({ preferences: { excludedCompanies } })} />;
    case "pay": return <Pay {...editor} start={p.minimumPay} home={homeOf(saved.profile.timeZone).currency} />;
    case "limit": return <Limit {...editor} start={p.dailyLimit} />;
    case "name": return <Name {...editor} start={saved.profile.name} />;
    case "zone": return <Zone {...editor} start={saved.profile.timeZone} />;
    case "review": return <Choice {...editor} options={reviewModes} chosen={saved.autoSubmit ? "alone" : "review"} onChoose={(to) => editor.save({ autoSubmit: to === "alone" })} />;
    case "contact": return <Choice {...editor} options={contactModes} chosen={p.contactMe} onChoose={(contactMe) => editor.save({ preferences: { contactMe } })} />;
  }
}

const Save = ({ saving }: { saving: boolean }) => <Button type="submit" look="primary" busy={saving}>Save</Button>;

/** Choosing saves at once */
function Choice<Value extends string>({ options, chosen, saving, problem, onChoose }: Editor & { options: readonly { value: Value; title: string; detail: string }[]; chosen: Value; onChoose: (value: Value) => void }) {
  return <><Options label="Choose one" options={[...options]} chosen={chosen} disabled={saving} onChoose={onChoose} />{problem && <p role="alert">{problem}</p>}</>;
}

function Names({ start, hint, saving, problem, onSave }: Editor & { start: string[]; hint: string; onSave: (all: string[]) => void }) {
  const [text, setText] = useState(start.join(", "));
  const names = [...new Map(text.split(/[,\n]/).map((name) => name.trim()).filter(Boolean).map((name) => [name.toLowerCase(), name])).values()];
  return <DialogForm onSend={() => onSave(names)} actions={<Save saving={saving} />}><TextField label="Names" autoFocus value={text} onChange={(event) => setText(event.target.value)} hint={hint} problem={problem} /></DialogForm>;
}

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "AUD", "CAD", "CHF", "JPY", "SGD"], PERIODS = [["year", "A year"], ["month", "A month"], ["day", "A day"], ["hour", "An hour"]] as const;

function Pay({ start, home, saving, problem, save }: Editor & { start: Saved["profile"]["preferences"]["minimumPay"]; home: string }) {
  const [amount, setAmount] = useState(start ? String(start.amount) : ""), [currency, setCurrency] = useState(start?.currency ?? home), [period, setPeriod] = useState(start?.period ?? "year"), [checked, setChecked] = useState(false);
  const number = Number(amount.replace(/[\s,]/g, "")), wrong = Boolean(amount.trim()) && !(number >= 0 && Number.isFinite(number));
  const shown = amount.trim() && !wrong ? new Intl.NumberFormat([], { style: "currency", currency, maximumFractionDigits: 0 }).format(number) : null;
  const send = () => { setChecked(true); if (!wrong) save({ preferences: { minimumPay: amount.trim() ? { amount: number, currency, period } : null } }); };
  return (
    <DialogForm onSend={send} actions={<Save saving={saving} />}>
      <div className={styles.side}>
        <TextField label="Amount" inputMode="decimal" autoComplete="off" autoFocus value={amount} onChange={(event) => setAmount(event.target.value)} problem={checked && wrong ? "Use numbers only." : problem} />
        <SelectField label="Currency" value={currency} onChange={(event) => setCurrency(event.target.value)}>{[...new Set([currency, ...CURRENCIES])].sort().map((it) => <option key={it}>{it}</option>)}</SelectField>
        <SelectField label="Paid" value={period} onChange={(event) => setPeriod(event.target.value as typeof period)}>{PERIODS.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</SelectField>
      </div>
      <p>{shown ? `The agent skips anything that pays less than ${shown} ${PERIODS.find(([value]) => value === period)![1].toLowerCase()}.` : "Leave it empty for no minimum. The agent skips anything that pays less."}</p>
    </DialogForm>
  );
}

function Limit({ start, saving, problem, save }: Editor & { start: number }) {
  const [text, setText] = useState(String(start)), [checked, setChecked] = useState(false), number = Number(text), wrong = !text.trim() || !Number.isInteger(number) || number < 1 || number > 100;
  return (
    <DialogForm onSend={() => { setChecked(true); if (!wrong) save({ preferences: { dailyLimit: number } }); }} actions={<Save saving={saving} />}>
      <TextField label="Most applications in one day" type="number" inputMode="numeric" min={1} max={100} autoFocus value={text} onChange={(event) => setText(event.target.value)} hint="From 1 to 100." problem={checked && wrong ? "Choose a number from 1 to 100." : problem} />
    </DialogForm>
  );
}

function Name({ start, saving, problem, save }: Editor & { start: string }) {
  const [name, setName] = useState(start), [checked, setChecked] = useState(false);
  return <DialogForm onSend={() => { setChecked(true); if (name.trim()) save({ name: name.trim() }); }} actions={<Save saving={saving} />}><TextField label="Name" autoComplete="name" autoFocus maxLength={120} value={name} onChange={(event) => setName(event.target.value)} hint="As it should be on your résumé." problem={checked && !name.trim() ? "Write your name." : problem} /></DialogForm>;
}

function Zone({ start, saving, problem, save }: Editor & { start: string }) {
  const [zone, setZone] = useState(start), all = [...new Set([start, ...Intl.supportedValuesOf("timeZone")])].sort();
  return <DialogForm onSend={() => save({ timeZone: zone })} actions={<Save saving={saving} />}><SelectField label="Time zone" value={zone} onChange={(event) => setZone(event.target.value)} hint="It decides when a new day starts for your daily limit." problem={problem}>{all.map((it) => <option key={it} value={it}>{it.replace(/_/g, " ")}</option>)}</SelectField></DialogForm>;
}
