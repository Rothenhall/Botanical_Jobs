/** Joins class names, leaving out the ones that don't apply. */
export const classes = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");
