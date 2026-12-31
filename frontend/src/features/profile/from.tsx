import type { Schemas } from "@/api/client";
import styles from "./windows.module.css";
import type { Open } from "./windows";
import { sourceName } from "./words";

/** Where a value came from. A file or a note can be opened. */
export const From = ({ source, go }: { source: Schemas["SourceRef"]; go: Open }) => (
  <p className={styles.from}>Source: {source.kind === "source" && source.sourceId ? <button type="button" className={styles.link} onClick={() => go({ kind: "source", id: source.sourceId! })}>{source.name}</button> : sourceName(source)}</p>
);
