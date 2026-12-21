import type { CmsData, CmsEvent } from "@/lib/cms/types";
import { isUpcoming, todayInHamburg } from "@/lib/dates";
import type { ColumnDatum, StackRow } from "./charts";
import { eventIso, shortDate, sortEventsChronologically } from "./model";

/** Auswertungen für die Diagramme der Übersicht. Alle Daten in Hamburger Zeit. */

const DAY = 86_400_000;
const WEEKS = 12;
const MONTHS = 12;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const isoToUtc = (iso: string) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));

/** Montag der Woche, in der der Tag liegt, als UTC-Zeitstempel. */
const mondayOf = (iso: string) => {
  const t = isoToUtc(iso);
  return t - ((new Date(t).getUTCDay() + 6) % 7) * DAY;
};

const dayMonth = (t: number) => {
  const d = new Date(t);
  return `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.`;
};

/** Reservierte Plätze pro Woche (ohne abgesagte), die letzten zwölf Wochen bis heute. */
export const seatsPerWeek = (data: CmsData, today = todayInHamburg()): ColumnDatum[] => {
  const first = mondayOf(today) - (WEEKS - 1) * 7 * DAY;
  const weeks = Array.from({ length: WEEKS }, (_, i) => ({ start: first + i * 7 * DAY, seats: 0, requests: 0 }));

  for (const ticket of data.tickets) {
    if (ticket.status === "cancelled") continue;
    const created = new Date(ticket.createdAt);
    if (Number.isNaN(created.getTime())) continue;
    const index = Math.round((mondayOf(todayInHamburg(created)) - first) / (7 * DAY));
    if (index < 0 || index >= WEEKS) continue;
    weeks[index].seats += ticket.quantity;
    weeks[index].requests += 1;
  }

  return weeks.map((week, i) => ({
    key: String(week.start),
    label: dayMonth(week.start),
    value: week.seats,
    detail: `${i === WEEKS - 1 ? "Diese Woche" : `Woche ab ${dayMonth(week.start)}`}: ${plural(week.seats, "Platz", "Plätze")} aus ${plural(week.requests, "Anfrage", "Anfragen")}`,
    highlight: i === WEEKS - 1,
  }));
};

/** Veröffentlichte Termine pro Monat, ab dem laufenden Monat. */
export const eventsPerMonth = (data: CmsData, today = todayInHamburg()): ColumnDatum[] => {
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7)) - 1;
  const buckets = Array.from({ length: MONTHS }, (_, i) => {
    const date = new Date(Date.UTC(year, month + i, 1));
    return { key: date.toISOString().slice(0, 7), date, categories: new Map<string, number>(), count: 0 };
  });
  const byKey = new Map(buckets.map((b) => [b.key, b]));

  for (const event of data.events) {
    if (event.status !== "published") continue;
    const bucket = byKey.get(eventIso(event)?.slice(0, 7) ?? "");
    if (!bucket) continue;
    bucket.count += 1;
    const category = event.category || "Veranstaltung";
    bucket.categories.set(category, (bucket.categories.get(category) ?? 0) + 1);
  }

  const monthName = new Intl.DateTimeFormat("de-DE", { month: "short", timeZone: "UTC" });
  const longName = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "UTC" });

  return buckets.map((b, i) => {
    const parts = [...b.categories].sort((x, y) => y[1] - x[1]).map(([name, n]) => `${name} ${n}`);
    return {
      key: b.key,
      label: monthName.format(b.date).replace(/\.$/, ""),
      sublabel: i === 0 || b.date.getUTCMonth() === 0 ? String(b.date.getUTCFullYear()) : undefined,
      value: b.count,
      detail: `${longName.format(b.date)}: ${b.count === 0 ? "keine Termine" : `${plural(b.count, "Termin", "Termine")} (${parts.join(", ")})`}`,
      highlight: i === 0,
    };
  });
};

/** Kommende Termine mit Online-Reservierung (oder schon vorhandenen Anfragen) und ihre Plätze je Status. */
export const seatsPerEvent = (data: CmsData, onOpen: (event: CmsEvent) => void, limit = 8): StackRow[] => {
  const seats = new Map<string, Record<string, number>>();
  for (const ticket of data.tickets) {
    if (ticket.status === "cancelled") continue;
    const values = seats.get(ticket.eventId) ?? {};
    values[ticket.status] = (values[ticket.status] ?? 0) + ticket.quantity;
    seats.set(ticket.eventId, values);
  }

  const events = data.events.filter(
    (e) => e.status === "published" && isUpcoming(e.date) && (e.ticketModes.includes("online") || seats.has(e.id)),
  );

  return sortEventsChronologically(events)
    .slice(0, limit)
    .map((event) => ({
      key: event.id,
      label: event.title || "Ohne Titel",
      sublabel: `${shortDate(event)}${event.time ? ` · ${event.time}` : ""}`,
      values: seats.get(event.id) ?? {},
      onClick: () => onOpen(event),
    }));
};
