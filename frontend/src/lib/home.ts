/** What pay looks like where someone lives: the currency, one step of a slider, and its end */
const scales = {
  INR: { step: 500_000, most: 8_000_000, usual: [2_500_000, 3_500_000, 4_500_000, 6_000_000] },
  GBP: { step: 5_000, most: 150_000, usual: [40_000, 55_000, 70_000, 90_000] },
  EUR: { step: 5_000, most: 150_000, usual: [45_000, 60_000, 75_000, 95_000] },
  USD: { step: 10_000, most: 300_000, usual: [80_000, 110_000, 140_000, 180_000] },
} as const;

/** Guesses where someone lives from their time zone. Only for suggestions: they can always write something else. */
export function homeOf(timeZone: string) {
  const india = /^Asia\/(Kolkata|Calcutta)$/.test(timeZone);
  const currency: keyof typeof scales = india ? "INR" : timeZone === "Europe/London" ? "GBP" : timeZone.startsWith("Europe/") ? "EUR" : "USD";
  return { india, currency, ...scales[currency] };
}

/** "₹45 lakh a year", or "$140,000 a year" */
export const yearly = (amount: number, currency: string) =>
  currency === "INR" ? `₹${(amount / 100_000).toLocaleString([], { maximumFractionDigits: 1 })} lakh a year` : `${new Intl.NumberFormat([], { style: "currency", currency, maximumFractionDigits: 0 }).format(amount)} a year`;
