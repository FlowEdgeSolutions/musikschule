import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { asc, eq, notInArray } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { contactRequests, events, mediaAssets, posts, siteContent, ticketRequests } from "@/lib/db/schema";
import { defaultCmsData } from "./default-data";
import { MEDIA_URL_PREFIX, UPLOAD_DIR } from "./uploads";
import type { CmsData, CmsEvent, CmsPost, ContactRequest, TicketRequest } from "./types";

const cloneDefaultData = (): CmsData =>
  JSON.parse(JSON.stringify(defaultCmsData)) as CmsData;

export const getCmsData = async (): Promise<CmsData> => {
  const [siteRows, eventRows, postRows, ticketRows, contactRows] = await Promise.all([
    getDb().select().from(siteContent).where(eq(siteContent.id, 1)).limit(1),
    getDb().select().from(events).orderBy(asc(events.sortOrder)),
    getDb().select().from(posts).orderBy(asc(posts.sortOrder)),
    getDb().select().from(ticketRequests).orderBy(asc(ticketRequests.createdAt)),
    getDb().select().from(contactRequests).orderBy(asc(contactRequests.createdAt)),
  ]);

  return {
    ...combineWithDefaults(siteRows[0], eventRows, postRows),
    tickets: ticketRows.map(toTicketRequest).reverse(),
    contacts: contactRows.map(toContactRequest).reverse(),
  };
};

/**
 * Fehlt der Datensatz mit den Seitentexten (Seed nie gelaufen), gelten für die
 * Texte die Standardinhalte — Termine und Beiträge kommen trotzdem aus der
 * Datenbank, sobald dort welche stehen. Früher wurden in diesem Fall die
 * Demo-Termine gezeigt und die eingespielten Termine ignoriert; ein Speichern im
 * Admin hätte die echten Termine dann sogar durch die Demo-Termine ersetzt.
 */
const combineWithDefaults = (
  site: typeof siteContent.$inferSelect | undefined,
  eventRows: (typeof events.$inferSelect)[],
  postRows: (typeof posts.$inferSelect)[],
): Omit<CmsData, "tickets" | "contacts"> => {
  const fallback = cloneDefaultData();
  const databaseIsEmpty = !site && eventRows.length === 0 && postRows.length === 0;

  if (databaseIsEmpty) {
    return { site: fallback.site, events: fallback.events, posts: fallback.posts, updatedAt: fallback.updatedAt };
  }

  return {
    site: site
      ? {
          heroEyebrow: site.heroEyebrow,
          heroTitleLine1: site.heroTitleLine1,
          heroTitleAccent: site.heroTitleAccent,
          heroTitleLine2: site.heroTitleLine2,
          heroSubtitle: site.heroSubtitle,
          aboutKicker: site.aboutKicker,
          aboutTitleLine1: site.aboutTitleLine1,
          aboutTitleAccent: site.aboutTitleAccent,
          aboutLead: site.aboutLead,
        }
      : fallback.site,
    events: eventRows.map(toCmsEvent),
    posts: postRows.map(toCmsPost),
    updatedAt: site ? site.updatedAt.toISOString() : fallback.updatedAt,
  };
};

/**
 * Daten für die öffentliche Website: nur Veröffentlichtes und keine
 * Ticketanfragen. Entwürfe und Kundendaten (Namen, E-Mail-Adressen) dürfen
 * gar nicht erst in die Nähe der Seite kommen, die an Besucher ausgeliefert wird.
 */
export const getPublicCmsData = async (): Promise<CmsData> => {
  const [siteRows, eventRows, postRows] = await Promise.all([
    getDb().select().from(siteContent).where(eq(siteContent.id, 1)).limit(1),
    getDb().select().from(events).where(eq(events.status, "published")).orderBy(asc(events.sortOrder)),
    getDb().select().from(posts).where(eq(posts.status, "published")).orderBy(asc(posts.sortOrder)),
  ]);

  const data = combineWithDefaults(siteRows[0], eventRows, postRows);

  return {
    ...data,
    events: data.events.filter((item) => item.status === "published"),
    posts: data.posts.filter((item) => item.status === "published"),
    tickets: [],
    contacts: [],
  };
};

/**
 * Das Admin-UI schickt den kompletten Datensatz zurück. Events und Posts werden
 * deshalb abgeglichen (fehlende löschen, vorhandene upserten).
 *
 * Tickets und Kontaktanfragen werden bewusst NUR im Status aktualisiert und nie gelöscht: zwischen
 * dem Laden des Dashboards und dem Speichern können neue Anfragen eingehen,
 * die sonst verloren gingen.
 */
export const saveCmsData = async (data: CmsData): Promise<CmsData> => {
  const now = new Date();

  await getDb().transaction(async (tx) => {
    const site = { ...cloneDefaultData().site, ...data.site };

    await tx
      .insert(siteContent)
      .values({ id: 1, ...site, updatedAt: now })
      .onConflictDoUpdate({
        target: siteContent.id,
        set: { ...site, updatedAt: now },
      });

    const eventList = Array.isArray(data.events) ? data.events : [];
    const eventIds = eventList.map((item) => item.id);

    if (eventIds.length > 0) {
      await tx.delete(events).where(notInArray(events.id, eventIds));
    } else {
      await tx.delete(events);
    }

    for (const [index, event] of eventList.entries()) {
      const values = { ...fromCmsEvent(event), sortOrder: index, updatedAt: now };
      await tx
        .insert(events)
        .values(values)
        .onConflictDoUpdate({ target: events.id, set: values });
    }

    const postList = Array.isArray(data.posts) ? data.posts : [];
    const postIds = postList.map((item) => item.id);

    if (postIds.length > 0) {
      await tx.delete(posts).where(notInArray(posts.id, postIds));
    } else {
      await tx.delete(posts);
    }

    for (const [index, post] of postList.entries()) {
      const values = { ...fromCmsPost(post), sortOrder: index, updatedAt: now };
      await tx
        .insert(posts)
        .values(values)
        .onConflictDoUpdate({ target: posts.id, set: values });
    }

    for (const ticket of Array.isArray(data.tickets) ? data.tickets : []) {
      await tx
        .update(ticketRequests)
        .set({ status: ticket.status, updatedAt: now })
        .where(eq(ticketRequests.id, ticket.id));
    }

    for (const request of Array.isArray(data.contacts) ? data.contacts : []) {
      await tx
        .update(contactRequests)
        .set({ status: request.status, updatedAt: now })
        .where(eq(contactRequests.id, request.id));
    }
  });

  return getCmsData();
};

/**
 * Legt eine Ticketanfrage als einzelnes INSERT an — kein Lesen-Ändern-Schreiben
 * des gesamten Datensatzes, damit parallele Admin-Speicherungen nichts überschreiben.
 */
export const createTicketRequest = async (
  input: Omit<TicketRequest, "id" | "status" | "createdAt">,
): Promise<TicketRequest> => {
  const row = {
    id: crypto.randomUUID(),
    ...input,
    status: "new" as const,
  };

  await getDb().insert(ticketRequests).values(row);

  return { ...row, createdAt: new Date().toISOString() };
};

/** Legt eine Anfrage aus dem Kontaktformular an (einzelnes INSERT, wie bei Tickets). */
export const createContactRequest = async (
  input: Omit<ContactRequest, "id" | "status" | "createdAt">,
): Promise<void> => {
  await getDb().insert(contactRequests).values({ id: crypto.randomUUID(), ...input, status: "new" });
};

export const findBookableEvent = async (eventId: string) => {
  const rows = await getDb().select().from(events).where(eq(events.id, eventId)).limit(1);
  const event = rows[0];

  if (!event || event.status !== "published" || !event.ticketEnabled) return null;

  return event;
};

/**
 * `extension` und `contentType` kommen aus der Inhaltsprüfung (detectImageType),
 * nicht aus dem Dateinamen — siehe api/admin/upload/route.ts.
 */
export const uploadCmsFile = async (
  file: File,
  bytes: Buffer,
  { extension, contentType }: { extension: string; contentType: string },
) => {
  const safeBase = path
    .basename(file.name, path.extname(file.name))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 64);
  const filename = `${Date.now()}-${safeBase || "datei"}${extension}`;

  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, filename), bytes);

  const url = `${MEDIA_URL_PREFIX}/${filename}`;

  await getDb().insert(mediaAssets).values({
    id: crypto.randomUUID(),
    filename: file.name.slice(0, 255),
    contentType,
    path: filename,
    url,
    size: file.size,
  });

  return { pathname: filename, url };
};

type EventRow = typeof events.$inferSelect;
type PostRow = typeof posts.$inferSelect;
type TicketRow = typeof ticketRequests.$inferSelect;
type ContactRow = typeof contactRequests.$inferSelect;

const toCmsEvent = (row: EventRow): CmsEvent => ({
  id: row.id,
  title: row.title,
  category: row.category,
  date: row.date,
  time: row.time,
  location: row.location,
  description: row.description,
  seatsLabel: row.seatsLabel,
  color: row.color,
  status: row.status as CmsEvent["status"],
  // Ältere Termine haben nur das Reservierungs-Häkchen, noch keinen Modus.
  ticketMode: (row.ticketMode || (row.ticketEnabled ? "online" : "")) as CmsEvent["ticketMode"],
  ticketLink: row.ticketLink,
});

const fromCmsEvent = (event: CmsEvent) => ({
  id: event.id,
  title: event.title,
  category: event.category ?? "",
  date: event.date ?? "",
  time: event.time ?? "",
  location: event.location ?? "",
  description: event.description ?? "",
  seatsLabel: event.seatsLabel ?? "",
  color: event.color ?? "#2d2d2d",
  status: event.status ?? "draft",
  ticketMode: event.ticketMode ?? "",
  ticketLink: event.ticketLink ?? "",
  ticketEnabled: event.ticketMode === "online",
});

const toCmsPost = (row: PostRow): CmsPost => ({
  id: row.id,
  title: row.title,
  slug: row.slug,
  category: row.category,
  excerpt: row.excerpt,
  body: row.body,
  imageUrl: row.imageUrl,
  imageAlt: row.imageAlt,
  publishedAt: row.publishedAt,
  status: row.status as CmsPost["status"],
});

const fromCmsPost = (post: CmsPost) => ({
  id: post.id,
  title: post.title,
  slug: post.slug,
  category: post.category ?? "",
  excerpt: post.excerpt ?? "",
  body: post.body ?? "",
  imageUrl: post.imageUrl ?? "",
  imageAlt: post.imageAlt ?? "",
  publishedAt: post.publishedAt ?? "",
  status: post.status ?? "draft",
});

const toTicketRequest = (row: TicketRow): TicketRequest => ({
  id: row.id,
  eventId: row.eventId,
  eventTitle: row.eventTitle,
  name: row.name,
  email: row.email,
  phone: row.phone,
  quantity: row.quantity,
  note: row.note,
  status: row.status as TicketRequest["status"],
  createdAt: row.createdAt.toISOString(),
});

const toContactRequest = (row: ContactRow): ContactRequest => ({
  id: row.id,
  topic: row.topic,
  name: row.name,
  email: row.email,
  phone: row.phone,
  message: row.message,
  status: row.status as ContactRequest["status"],
  createdAt: row.createdAt.toISOString(),
});
