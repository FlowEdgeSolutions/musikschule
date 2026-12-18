import type { CmsData, CmsEvent, CmsPost, TicketMode } from "@/lib/cms/types";
import { parseCmsDate, todayInHamburg } from "@/lib/dates";

export const TICKET_MODES: { value: TicketMode; label: string; hint: string; short: string }[] = [
  { value: "abendkasse", label: "An der Abendkasse", hint: "Besucher kaufen Karten vor Ort.", short: "Abendkasse" },
  { value: "telefon", label: "Telefonisch reservieren", hint: "Besucher rufen an und reservieren.", short: "Telefon" },
  { value: "vorverkauf", label: "Vorverkauf (Link)", hint: "Karten gibt es bei einem anderen Anbieter.", short: "Vorverkauf" },
  { value: "online", label: "Online reservieren", hint: "Besucher schicken über die Website eine Anfrage.", short: "Online-Reservierung" },
  { value: "", label: "Keine Angabe", hint: "Es erscheint kein Hinweis zu Karten.", short: "" },
];

export const CATEGORIES = ["Konzert", "Meisterkurs", "Workshop", "Lesung", "Vortrag", "Ausstellung", "Veranstaltung"];

const CATEGORY_COLORS: Record<string, string> = {
  Konzert: "#7A0000",
  Meisterkurs: "#D00000",
  Workshop: "#262626",
  Lesung: "#0A0A0A",
  Vortrag: "#0A0A0A",
};

export const colorForCategory = (category: string) => CATEGORY_COLORS[category] ?? "#2D2D2D";

export const makeId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const makeSlug = (value: string) =>
  value
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);

export const newEvent = (): CmsEvent => ({
  id: makeId("event"),
  title: "",
  category: "Konzert",
  date: "",
  time: "",
  location: "",
  description: "",
  seatsLabel: "",
  color: colorForCategory("Konzert"),
  status: "draft",
  ticketMode: "abendkasse",
  ticketLink: "",
});

export const newPost = (): CmsPost => ({
  id: makeId("post"),
  title: "",
  slug: "",
  category: "Aktuelles",
  excerpt: "",
  body: "",
  imageUrl: "",
  imageAlt: "",
  publishedAt: todayInHamburg(),
  status: "draft",
});

/** "19:30 Uhr" -> "19:30" für <input type="time"> und zurück. */
export const timeToInput = (time: string) => time.match(/(\d{1,2})[:.](\d{2})/)?.slice(1, 3).map((p) => p.padStart(2, "0")).join(":") ?? "";
export const timeFromInput = (value: string) => (value ? `${value} Uhr` : "");

export const eventIso = (event: CmsEvent) => parseCmsDate(event.date);

export const isPastEvent = (event: CmsEvent, today = todayInHamburg()) => {
  const iso = eventIso(event);
  return iso !== null && iso < today;
};

/** Chronologisch, Termine ohne lesbares Datum ans Ende. Bestimmt die Reihenfolge auf der Website. */
export const sortEventsChronologically = (events: CmsEvent[]) =>
  [...events].sort((a, b) => {
    const ai = eventIso(a) ?? "9999";
    const bi = eventIso(b) ?? "9999";
    return ai === bi ? a.time.localeCompare(b.time) : ai.localeCompare(bi);
  });

/** Kurzform für Listen: "Sa, 22.12.2026". */
export const shortDate = (event: CmsEvent) => {
  const iso = eventIso(event);
  if (!iso) return event.date || "Ohne Datum";
  const [y, m, d] = iso.split("-").map(Number);
  const weekday = new Intl.DateTimeFormat("de-DE", { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
  return `${weekday}, ${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}.${y}`;
};

/** Bereitet den Datensatz fürs Speichern vor: Termine sortieren, Slugs eindeutig machen. */
export const prepareForSave = (data: CmsData): CmsData => {
  const used = new Set<string>();
  const posts = data.posts.map((post) => {
    const base = makeSlug(post.slug || post.title) || post.id;
    let slug = base;
    for (let n = 2; used.has(slug); n += 1) slug = `${base}-${n}`;
    used.add(slug);
    // Bildbeschreibung und Rubrik pflegt niemand von Hand: aus dem Titel bzw. fest.
    return { ...post, slug, imageAlt: post.imageUrl ? post.imageAlt || post.title : "", category: post.category || "Aktuelles" };
  });

  return { ...data, events: sortEventsChronologically(data.events), posts };
};
