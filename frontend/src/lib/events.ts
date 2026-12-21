import type { CmsEvent } from "./cms/types";
import { parseCmsDate } from "./dates";
import { makeSlug } from "./slug";

/**
 * Adresse der Terminseite. Die ID am Ende hält Links gültig, auch wenn der Titel
 * später geändert wird oder derselbe Titel mehrmals vorkommt.
 */
export const eventPath = (event: Pick<CmsEvent, "id" | "title">) =>
  `/veranstaltungen/${[makeSlug(event.title), event.id].filter(Boolean).join("-")}`;

export const findEventBySlug = <T extends Pick<CmsEvent, "id">>(events: T[], slug: string) =>
  events
    .filter((event) => slug === event.id || slug.endsWith(`-${event.id}`))
    // Endet eine ID auf eine andere, gilt die längere.
    .sort((a, b) => b.id.length - a.id.length)[0];

const WEEKDAYS = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

/** "22. Dezember 2026" -> "Dienstag, 22. Dezember 2026" */
export const dateWithWeekday = (date: string) => {
  const iso = parseCmsDate(date);
  return iso ? `${WEEKDAYS[new Date(`${iso}T00:00:00Z`).getUTCDay()]}, ${date}` : date;
};

/** Chronologisch; Termine ohne lesbares Datum ans Ende. */
export const byDate = (a: CmsEvent, b: CmsEvent) =>
  `${parseCmsDate(a.date) ?? "9999"} ${a.time}`.localeCompare(`${parseCmsDate(b.date) ?? "9999"} ${b.time}`);
