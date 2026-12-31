"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type DragEvent } from "react";
import type { Schemas } from "@/api/client";
import { useAdd } from "@/api/use-add";
import { Button } from "@/components/button/button";
import { CyclingHint } from "@/components/hint/cycling-hint";
import { classes } from "@/lib/classes";
import { dropDraft, useDraft } from "@/lib/use-draft";
import styles from "./adder.module.css";
import { UploadLog } from "./upload-log";
import { resultOf } from "./words";

const ACCEPT = ".pdf,.doc,.docx,.txt,.md", DRAFT = "note", SAID_MS = 8_000;
const HINTS = ["Drop a file, paste notes or a link", "Expected salary: ₹45 lakh a year", "https://github.com/your-name", "An answer you gave in an old interview"];
const isLink = (text: string) => /^(https?:\/\/|www\.)\S+$/i.test(text.trim());

/** One place for files, notes and links. The agent reads them and fills in the rest of the page. */
export function Adder({ onLink, onRead, onOpen }: { onLink: () => void; onRead: (source: Schemas["Source"]) => void; onOpen: (sourceId: string) => void }) {
  const [{ text }, write] = useDraft(DRAFT, { text: "" }), [said, setSaid] = useState<{ text: string; wrong?: boolean } | null>(null), [over, setOver] = useState(false);
  const files = useRef<HTMLInputElement>(null);
  const adding = useAdd({ onRead: (source) => { const failed = source.status === "failed"; setSaid({ text: `${source.name}: ${resultOf(source)}`, wrong: failed }); if (!failed) onRead(source); } });
  useEffect(() => {
    if (!said || said.wrong) return;
    const wait = setTimeout(() => setSaid(null), SAID_MS);
    return () => clearTimeout(wait);
  }, [said]);

  const wrong = (error: Error) => setSaid({ text: error.message, wrong: true });
  const take = async (chosen: File[]) => {
    setSaid(null);
    for (const file of chosen) { try { await adding.file.mutateAsync(file); } catch (error) { setSaid({ text: `${file.name}: ${(error as Error).message}`, wrong: true }); } }
  };
  const add = () => {
    const value = text.trim(), onError = wrong;
    if (!value || busy) return;
    setSaid(null);
    const kept = () => { write({ text: "" }); dropDraft(DRAFT); };
    if (isLink(value)) adding.link.mutate({ url: value }, { onSuccess: () => { kept(); setSaid({ text: "Link saved." }); onLink(); }, onError });
    else adding.note.mutate(value, { onSuccess: kept, onError });
  };
  const drop = (event: DragEvent) => { event.preventDefault(); setOver(false); void take([...event.dataTransfer.files]); };

  const sending = adding.file.isPending ? adding.file.variables.name : null, reading = sending ?? adding.now?.name;
  const busy = Boolean(reading) || adding.note.isPending || adding.link.isPending, added = Boolean(said && !said.wrong);
  const status = said?.wrong ? said.text : reading ? `Reading ${reading}` : said ? said.text : !text.trim() ? "" : isLink(text) ? "Saves as a link" : "The agent picks out the facts";
  return (
    <section className={classes(styles.adder, over && styles.over)} aria-label="Add to your profile" onDragOver={(event) => { event.preventDefault(); setOver(true); }} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false); }} onDrop={drop} data-panel>
      <div className={styles.art}><Image src="/covers/24.webp" alt="" fill sizes="250px" unoptimized loading="eager" /></div>
      <div className={styles.in}>
        <header><h1>Tell the agent more</h1><UploadLog sources={adding.sources.data?.items} onOpen={onOpen} /></header>
        <form onSubmit={(event) => { event.preventDefault(); add(); }}>
          <div className={styles.note}>
            <textarea aria-label="Notes or a link" placeholder=" " maxLength={20_000} value={text} onChange={(event) => { write({ text: event.target.value }); if (said) setSaid(null); }} onKeyDown={(event) => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) add(); }} />
            <CyclingHint hints={HINTS} />
          </div>
          <input ref={files} type="file" multiple hidden accept={ACCEPT} aria-label="Choose files" onChange={(event) => { void take([...event.target.files ?? []]); event.target.value = ""; }} />
          <div className={styles.actions}>
            <Button icon="upload" onClick={() => files.current?.click()}>Choose files</Button>
            <p className={classes(said?.wrong && styles.wrong)} role="status" data-cut>{status}</p>
            <Button type="submit" look="primary" busy={busy} icon={added ? "check" : undefined} disabled={!busy && !added && !text.trim()}>{busy ? "Reading" : added ? "Added" : "Add"}</Button>
          </div>
        </form>
      </div>
    </section>
  );
}
