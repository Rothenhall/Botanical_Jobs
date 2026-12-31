"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { fileUrl, openFile, type Schemas } from "@/api/client";
import { Button } from "@/components/button/button";
import { DownloadButton } from "@/components/download-button";
import { Failed } from "@/components/notice/notice";
import { Bone } from "@/components/skeleton/skeleton";
import { clock, dayInSentence, fileSize } from "@/lib/format";
import type { Open } from "./windows";
import styles from "./windows.module.css";
import { documentType, resultOf } from "./words";

const readable = /\.(pdf|txt|md)$/i;

/** The original file, unchanged. Browsers can show PDF and text; anything else is for downloading. */
export function DocumentWindow({ document: { id, name, type, size, addedAt, isDefault } }: { document: Schemas["Document"] }) {
  const file = useQuery({ queryKey: ["document file", id], queryFn: () => openFile(fileUrl.document(id)), enabled: readable.test(name), staleTime: Infinity, gcTime: 0 });
  return (
    <>
      <p>{documentType[type]}, {fileSize(size)}. Added {dayInSentence(addedAt)}.{isDefault && " The agent starts from this one when it writes a new résumé."}</p>
      {!readable.test(name) ? <p>Your browser can’t show this kind of file. Download it to open it.</p>
        : file.isError ? <Failed what="The file" error={file.error} onRetry={() => file.refetch()} retrying={file.isFetching} />
        : file.data ? <Preview file={file.data} name={name} />
        : <div className={styles.paper} aria-busy="true"><Bone height="100%" radius={6} /></div>}
      <div><DownloadButton address={fileUrl.document(id)} name={name}>Download</DownloadButton></div>
    </>
  );
}

function Preview({ file, name }: { file: Blob; name: string }) {
  const isPdf = /\.pdf$/i.test(name), address = useMemo(() => (isPdf && navigator.pdfViewerEnabled ? URL.createObjectURL(file) : null), [file, isPdf]), [text, setText] = useState<string | null>(null);
  useEffect(() => () => { if (address) URL.revokeObjectURL(address); }, [address]);
  useEffect(() => { if (!isPdf) void file.text().then(setText); }, [file, isPdf]);
  if (address) return <iframe className={styles.paper} src={`${address}#toolbar=0&view=FitH`} title={name} />;
  return isPdf ? <p>This browser can’t show PDFs on a page. Download it to open it.</p> : <pre className={styles.text} tabIndex={0}>{text}</pre>;
}

/** What was read from one file or note, and its original text */
export function SourceWindow({ source, facts, answers, document, go }: { source: Schemas["Source"]; facts: Schemas["Fact"][]; answers: Schemas["Answer"][]; document: Schemas["Document"] | undefined; go: Open }) {
  const found = [
    ...facts.filter((fact) => fact.source.sourceId === source.id || fact.conflict?.source.sourceId === source.id).map((fact) => ({ id: fact.id, kind: "fact" as const, text: `${fact.label}: ${fact.source.sourceId === source.id ? fact.value : fact.conflict!.value}` })),
    ...answers.filter((it) => it.source.sourceId === source.id).map((it) => ({ id: it.id, kind: "answer" as const, text: it.title })),
  ];
  return (
    <>
      <p>{source.kind === "note" ? "Pasted" : "Uploaded"} {dayInSentence(source.addedAt)} at {clock(source.addedAt)}. {resultOf(source)}</p>
      {found.length > 0 && <><h3>What came out of it</h3><ul className={styles.found}>{found.map(({ id, kind, text }) => <li key={id}><button type="button" className={styles.link} onClick={() => go({ kind, id })}>{text}</button></li>)}</ul></>}
      {source.text && <><h3>Original text</h3><pre className={styles.text} tabIndex={0}>{source.text}</pre></>}
      {document && <div><Button icon="file" onClick={() => go({ kind: "document", id: document.id })}>Open the file</Button></div>}
    </>
  );
}
