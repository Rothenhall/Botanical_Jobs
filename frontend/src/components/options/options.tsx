import styles from "./options.module.css";

interface Option<Value extends string> { value: Value; title: string; detail?: string }

/** A few answers to choose from, each with a line that explains it. Choosing is one press. */
export const Options = <Value extends string>({ label, options, chosen, disabled, onChoose }: {
  label: string; options: Option<Value>[]; chosen?: Value | null; disabled?: boolean; onChoose: (value: Value) => void;
}) => (
  <div className={styles.options} role="group" aria-label={label}>
    {options.map(({ value, title, detail }) => (
      <button key={value} type="button" data-fill className={styles.option} aria-pressed={chosen === undefined ? undefined : chosen === value} aria-disabled={disabled || undefined} onClick={() => { if (!disabled) onChoose(value); }}><b>{title}</b>{detail && <span>{detail}</span>}</button>
    ))}
  </div>
);
