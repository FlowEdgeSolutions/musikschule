import { defaultCmsData } from "./default-data";
import type {
  CmsData,
  CmsEvent,
  CmsPost,
  ContactRequest,
  ContactStatus,
  PublishStatus,
  SiteContent,
  TicketMode,
  TicketRequest,
  TicketStatus,
} from "./types";

/**
 * Prüft den Datensatz, den das Admin-UI zum Speichern schickt.
 *
 * TypeScript-Typen gelten nur zur Entwicklungszeit — zur Laufzeit kann in der
 * Anfrage alles stehen. Hier wird deshalb jedes Feld auf Typ, Länge (passend
 * zu den Spalten in db/schema.ts) und erlaubte Werte geprüft. Unbekannte
 * Felder werden verworfen.
 */

const MAX_ITEMS = 1000;
const ID_PATTERN = /^[A-Za-z0-9_-]{1,36}$/;
const TICKET_MODES: TicketMode[] = ["", "abendkasse", "telefon", "vorverkauf", "online"];
const PUBLISH_STATUS: PublishStatus[] = ["draft", "published"];
const TICKET_STATUS: TicketStatus[] = ["new", "confirmed", "cancelled", "done"];
const CONTACT_STATUS: ContactStatus[] = ["new", "done"];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const text = (value: unknown, max: number, fallback = "") =>
  typeof value === "string" ? value.slice(0, max) : fallback;

const oneOf = <T extends string>(value: unknown, allowed: T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback;

/** Bilder dürfen nur von der eigenen Seite kommen (Upload oder mitgelieferte Datei). */
const imagePath = (value: unknown) => {
  const path = text(value, 500).trim();
  return path.startsWith("/") && !path.startsWith("//") ? path : "";
};

/** Verhindert Links mit javascript:, data: und ähnlichen Schemata. */
const ticketLink = (value: unknown) => {
  const link = text(value, 500).trim();
  return /^\s*(javascript|data|vbscript|file|blob):/i.test(link) ? "" : link;
};

const parseSite = (value: unknown): SiteContent => {
  const input = isRecord(value) ? value : {};
  const fallback = defaultCmsData.site;

  return {
    heroEyebrow: text(input.heroEyebrow, 255, fallback.heroEyebrow),
    heroTitleLine1: text(input.heroTitleLine1, 255, fallback.heroTitleLine1),
    heroTitleAccent: text(input.heroTitleAccent, 255, fallback.heroTitleAccent),
    heroTitleLine2: text(input.heroTitleLine2, 255, fallback.heroTitleLine2),
    heroSubtitle: text(input.heroSubtitle, 5000, fallback.heroSubtitle),
    aboutKicker: text(input.aboutKicker, 255, fallback.aboutKicker),
    aboutTitleLine1: text(input.aboutTitleLine1, 255, fallback.aboutTitleLine1),
    aboutTitleAccent: text(input.aboutTitleAccent, 255, fallback.aboutTitleAccent),
    aboutLead: text(input.aboutLead, 5000, fallback.aboutLead),
  };
};

const parseEvent = (value: unknown): CmsEvent | null => {
  if (!isRecord(value) || typeof value.id !== "string" || !ID_PATTERN.test(value.id)) return null;

  const mode = oneOf(value.ticketMode, TICKET_MODES, "");
  const color = text(value.color, 20);

  return {
    id: value.id,
    title: text(value.title, 255),
    category: text(value.category, 100),
    date: text(value.date, 80),
    time: text(value.time, 80),
    location: text(value.location, 255),
    description: text(value.description, 20_000),
    seatsLabel: text(value.seatsLabel, 100),
    color: /^#[0-9a-fA-F]{3,8}$/.test(color) ? color : "#2d2d2d",
    status: oneOf(value.status, PUBLISH_STATUS, "draft"),
    ticketMode: mode,
    ticketLink: ticketLink(value.ticketLink),
  };
};

const parsePost = (value: unknown): CmsPost | null => {
  if (!isRecord(value) || typeof value.id !== "string" || !ID_PATTERN.test(value.id)) return null;

  return {
    id: value.id,
    title: text(value.title, 255),
    slug: text(value.slug, 255),
    category: text(value.category, 100),
    excerpt: text(value.excerpt, 5000),
    body: text(value.body, 100_000),
    imageUrl: imagePath(value.imageUrl),
    imageAlt: text(value.imageAlt, 255),
    publishedAt: text(value.publishedAt, 32),
    status: oneOf(value.status, PUBLISH_STATUS, "draft"),
  };
};

/** Von Tickets übernimmt der Server ohnehin nur id und Status (siehe store.ts). */
const parseTicket = (value: unknown): TicketRequest | null => {
  if (!isRecord(value) || typeof value.id !== "string" || !ID_PATTERN.test(value.id)) return null;
  if (!TICKET_STATUS.includes(value.status as TicketStatus)) return null;

  return {
    id: value.id,
    eventId: "",
    eventTitle: "",
    name: "",
    email: "",
    phone: "",
    quantity: 1,
    note: "",
    status: value.status as TicketStatus,
    createdAt: "",
  };
};

/** Auch von Kontaktanfragen zählt beim Speichern nur id und Status. */
const parseContact = (value: unknown): ContactRequest | null => {
  if (!isRecord(value) || typeof value.id !== "string" || !ID_PATTERN.test(value.id)) return null;
  if (!CONTACT_STATUS.includes(value.status as ContactStatus)) return null;

  return { id: value.id, topic: "", name: "", email: "", phone: "", message: "", status: value.status as ContactStatus, createdAt: "" };
};

const parseList = <T>(value: unknown, parse: (item: unknown) => T | null): T[] | null => {
  if (!Array.isArray(value) || value.length > MAX_ITEMS) return null;

  const items: T[] = [];
  for (const entry of value) {
    const item = parse(entry);
    if (!item) return null;
    items.push(item);
  }
  return items;
};

/** Gibt den bereinigten Datensatz zurück oder null, wenn die Struktur nicht stimmt. */
export const parseCmsData = (input: unknown): CmsData | null => {
  if (!isRecord(input)) return null;

  const events = parseList(input.events, parseEvent);
  const posts = parseList(input.posts, parsePost);
  const tickets = parseList(input.tickets ?? [], parseTicket);
  const contacts = parseList(input.contacts ?? [], parseContact);

  if (!events || !posts || !tickets || !contacts) return null;

  // Doppelte IDs oder Slugs würden beim Speichern an der Datenbank scheitern.
  if (new Set(events.map((item) => item.id)).size !== events.length) return null;
  if (new Set(posts.map((item) => item.id)).size !== posts.length) return null;

  return { site: parseSite(input.site), events, posts, tickets, contacts, updatedAt: "" };
};
