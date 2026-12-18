const MONTHS = [
  "januar",
  "februar",
  "märz",
  "april",
  "mai",
  "juni",
  "juli",
  "august",
  "september",
  "oktober",
  "november",
  "dezember",
];

/** Heutiges Datum in Hamburg als "YYYY-MM-DD" — unabhängig von der Server-Zeitzone. */
export const todayInHamburg = (now = new Date()) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(now);

/**
 * Liest ein Datum, wie es im CMS steht: "15. März 2026", "15.03.2026" oder "2026-03-15".
 * Gibt "YYYY-MM-DD" zurück, oder null, wenn das Format unbekannt ist.
 */
export const parseCmsDate = (value: string): string | null => {
  const text = value.trim().toLowerCase();
  const pad = (n: number) => String(n).padStart(2, "0");

  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;

  const numeric = text.match(/^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})$/);
  if (numeric) return `${numeric[3]}-${pad(Number(numeric[2]))}-${pad(Number(numeric[1]))}`;

  const named = text.match(/^(\d{1,2})\.\s*([a-zäöü]+)\.?\s+(\d{4})$/);
  if (named) {
    const name = named[2].replace("ae", "ä");
    const month = MONTHS.findIndex((m) => m.slice(0, 3) === name.slice(0, 3));
    if (month >= 0) return `${named[3]}-${pad(month + 1)}-${pad(Number(named[1]))}`;
  }

  return null;
};

/**
 * Ob ein Termin noch bevorsteht. Termine am heutigen Tag zählen als kommend;
 * ein Datum, das sich nicht lesen lässt, bleibt sichtbar, statt still zu verschwinden.
 */
export const isUpcoming = (date: string, today = todayInHamburg()) => {
  const parsed = parseCmsDate(date);
  return parsed === null || parsed >= today;
};

/** "2026-03-01" -> "1. März 2026"; unbekannte Formate bleiben unverändert. */
export const formatGermanDate = (value: string) => {
  const parsed = parseCmsDate(value);
  if (!parsed) return value;
  const [y, m, d] = parsed.split("-").map(Number);
  const month = MONTHS[m - 1];
  return `${d}. ${month.charAt(0).toUpperCase()}${month.slice(1)} ${y}`;
};
