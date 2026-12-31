const DAY = 86_400_000;
const midnight = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
const daysFromNow = (date: Date, now: Date) => Math.round((midnight(date) - midnight(now)) / DAY);

/** 12:05 PM, in the person's own style */
export const clock = (at: string) => new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/** Today, Tomorrow, Yesterday, Saturday, or 8 Jan */
export function day(at: string, now = new Date()) {
  const date = new Date(at), away = daysFromNow(date, now);
  if (away === 0) return "Today";
  if (away === 1) return "Tomorrow";
  if (away === -1) return "Yesterday";
  if (away > 1 && away < 7) return date.toLocaleDateString([], { weekday: "long" });
  return date.toLocaleDateString([], { day: "numeric", month: "short", year: date.getFullYear() === now.getFullYear() || Math.abs(away) < 180 ? undefined : "numeric" });
}

/** A time if it was today, or else the day */
export const when = (at: string, now = new Date()) => (daysFromNow(new Date(at), now) === 0 ? clock(at) : day(at, now));

/** The same day name inside a sentence: "closes tomorrow" */
export const dayInSentence = (at: string, now = new Date()) => day(at, now).replace(/^(Today|Tomorrow|Yesterday)$/, (word) => word.toLowerCase());

/** Still to come */
export const isAhead = (at: string) => Date.parse(at) > Date.now();

/** Today or tomorrow, and not over */
export const isSoon = (at: string | null, now = new Date()): at is string => at !== null && Date.parse(at) > now.getTime() && daysFromNow(new Date(at), now) <= 1;

export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** "Fernway", "Fernway and Oxbow", "Fernway and 3 more" */
export function names(all: string[]) {
  const each = [...new Set(all)];
  return each.length > 2 ? `${each[0]} and ${each.length - 1} more` : each.join(" and ");
}

/** The value a date-and-time field wants, in the person's own time zone */
export const forDateField = (at: string | null) => (at ? new Date(Date.parse(at) - new Date(at).getTimezoneOffset() * 60_000).toISOString().slice(0, 16) : "");

/** 184 KB, or 2.1 MB */
export const fileSize = (bytes: number) => (bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1_000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`);

/** Whole days since something happened */
export const daysSince = (at: string) => Math.floor((Date.now() - Date.parse(at)) / DAY);

type Pay = { min: number | null; max: number | null; currency: string; period: string };
/** ₹38L – ₹50L a year, in the person's own number style */
export function pay({ min, max, currency, period }: Pay) {
  const money = new Intl.NumberFormat([], { style: "currency", currency, notation: "compact", maximumFractionDigits: 1 });
  const range = min !== null && max !== null && min !== max ? `${money.format(min)} – ${money.format(max)}` : min !== null || max !== null ? money.format((min ?? max)!) : null;
  return range && `${range} a ${period}`;
}
