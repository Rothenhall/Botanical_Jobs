import { IconButton } from "../button/button";
import styles from "./pager.module.css";

/** Previous and next. Shows nothing when there is only one page. */
export function Pager({ page, pages, onChange, of = "page", loop = false }: {
  page: number; pages: number; onChange: (page: number) => void;
  /** What one page is, for screen readers: "Next application" */ of?: string;
  /** Go round from the last to the first */ loop?: boolean;
}) {
  if (pages < 2) return null;
  const step = (by: number) => onChange(((page - 1 + by + pages) % pages) + 1);
  return (
    <div className={styles.pager} role="group" aria-label={`Choose ${of}`}>
      <IconButton icon="left" label={`Previous ${of}`} className={styles.arrow} disabled={!loop && page === 1} onClick={() => step(-1)} />
      <span aria-live="polite">{page} of {pages}</span>
      <IconButton icon="right" label={`Next ${of}`} className={styles.arrow} disabled={!loop && page === pages} onClick={() => step(1)} />
    </div>
  );
}
