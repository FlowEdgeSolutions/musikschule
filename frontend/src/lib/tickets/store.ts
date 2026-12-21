import crypto from "node:crypto";
import { and, asc, eq, isNull, ne, sql, sum } from "drizzle-orm";
import { siteUrl } from "@/components/schnittke/contact";
import { isUpcoming } from "@/lib/dates";
import { getDb } from "@/lib/db/client";
import { events, ticketRequests, tickets } from "@/lib/db/schema";
import { sendTicketMail } from "./mail";
import type { CheckInResult, Guest } from "./types";

/** Adresse einer Karte. Steht auch im QR-Code: Jede Handykamera öffnet damit die Karte. */
export const ticketUrl = (token: string) => `${(process.env.SITE_URL || siteUrl).replace(/\/$/, "")}/karte/${token}`;

// Ohne 0/O, 1/I/L: Die Nummer wird am Einlass auch vorgelesen und abgetippt.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from({ length: 8 }, () => CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)]).join("");
const newToken = () => crypto.randomBytes(16).toString("base64url");

type ReservationInput = {
  eventId: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  quantity: number;
  note: string;
};

export type ReservationResult =
  | { ok: true; requestId: string; autoTickets: boolean }
  | { ok: false; error: string };

/**
 * Legt eine Reservierung an. Die Zeile der Veranstaltung bleibt dabei gesperrt,
 * damit zwei gleichzeitige Anfragen nicht beide den letzten Platz bekommen.
 */
export const createReservation = async (input: ReservationInput): Promise<ReservationResult> =>
  getDb().transaction(async (tx) => {
    const [event] = await tx.select().from(events).where(eq(events.id, input.eventId)).limit(1).for("update");

    if (!event || event.status !== "published" || !event.ticketEnabled || !isUpcoming(event.date)) {
      return { ok: false, error: "Diese Veranstaltung ist nicht reservierbar." };
    }

    if (event.capacity > 0) {
      const [row] = await tx
        .select({ seats: sum(ticketRequests.quantity).mapWith(Number) })
        .from(ticketRequests)
        .where(and(eq(ticketRequests.eventId, event.id), ne(ticketRequests.status, "cancelled")));
      const left = Math.max(0, event.capacity - (row?.seats ?? 0));

      if (left === 0) return { ok: false, error: "Diese Veranstaltung ist online leider ausgebucht." };
      if (input.quantity > left) {
        return { ok: false, error: left === 1 ? "Es ist nur noch 1 Platz frei." : `Es sind nur noch ${left} Plätze frei.` };
      }
    }

    const requestId = crypto.randomUUID();
    await tx.insert(ticketRequests).values({
      ...input,
      id: requestId,
      eventTitle: event.title,
      status: event.autoTickets ? "confirmed" : "new",
    });

    return { ok: true, requestId, autoTickets: event.autoTickets };
  });

/**
 * Stellt die Karten einer Reservierung aus und verschickt sie. Schon vorhandene
 * Karten bleiben gültig und werden erneut verschickt, es entstehen keine doppelten.
 */
export const issueAndSendTickets = async (requestId: string): Promise<{ ok: true } | { ok: false; error: string }> => {
  const issued = await getDb().transaction(async (tx) => {
    const [request] = await tx.select().from(ticketRequests).where(eq(ticketRequests.id, requestId)).limit(1).for("update");
    if (!request || request.status === "cancelled") return null;

    await tx
      .insert(tickets)
      .values(
        Array.from({ length: request.quantity }, (_, index) => ({
          id: crypto.randomUUID(),
          requestId,
          number: index + 1,
          token: newToken(),
          code: newCode(),
        })),
      )
      .onConflictDoNothing({ target: [tickets.requestId, tickets.number] });

    if (request.status === "new") {
      await tx.update(ticketRequests).set({ status: "confirmed", updatedAt: new Date() }).where(eq(ticketRequests.id, requestId));
    }

    const [event] = await tx.select().from(events).where(eq(events.id, request.eventId)).limit(1);
    const rows = await tx.select().from(tickets).where(eq(tickets.requestId, requestId)).orderBy(asc(tickets.number));
    return { request, event, rows };
  });

  if (!issued) return { ok: false, error: "Diese Reservierung ist abgesagt oder nicht mehr vorhanden." };

  const { request, event, rows } = issued;
  // Versand erst nach der Transaktion: Ein langsamer Mailserver soll keine Datenbankzeilen sperren.
  const error = await sendTicketMail({
    to: { name: request.name, address: request.email },
    event: {
      title: event?.title ?? request.eventTitle,
      date: event?.date ?? "",
      time: event?.time ?? "",
      location: event?.location ?? "",
      price: event?.seatsLabel ?? "",
    },
    tickets: rows.map((row) => ({ number: row.number, code: row.code, url: ticketUrl(row.token) })),
  });

  await getDb()
    .update(ticketRequests)
    .set(error ? { mailError: error.slice(0, 300) } : { mailError: "", ticketsSentAt: new Date() })
    .where(eq(ticketRequests.id, requestId));

  return error ? { ok: false, error } : { ok: true };
};

const ticketWithRequest = () =>
  getDb()
    .select({ ticket: tickets, request: ticketRequests, event: events })
    .from(tickets)
    .innerJoin(ticketRequests, eq(tickets.requestId, ticketRequests.id))
    .leftJoin(events, eq(ticketRequests.eventId, events.id));

export const findTicketByToken = async (token: string) => {
  const [row] = await ticketWithRequest().where(eq(tickets.token, token)).limit(1);
  return row ?? null;
};

/** Erkennt den Inhalt des QR-Codes (Adresse der Karte) oder die abgetippte Kartennummer. */
const findScanned = async (input: string) => {
  const token = input.match(/\/karte\/([A-Za-z0-9_-]{22})(?:[/?#]|$)/)?.[1];
  if (token) return findTicketByToken(token);

  const code = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length !== 8) return null;
  const [row] = await ticketWithRequest().where(eq(tickets.code, code)).limit(1);
  return row ?? null;
};

/** Bucht einen Gast ein. Jede Karte lässt sich nur einmal einlösen, auch bei zwei Geräten am Eingang. */
export const checkIn = async (input: string, eventId?: string): Promise<CheckInResult> => {
  const found = await findScanned(input);
  if (!found) return { result: "unknown" };

  const { ticket, request, event } = found;
  const guest = {
    name: request.name,
    number: ticket.number,
    total: request.quantity,
    eventTitle: event?.title ?? request.eventTitle,
  };

  if (request.status === "cancelled") return { result: "cancelled", ...guest };
  if (eventId && request.eventId !== eventId) return { result: "wrong-event", ...guest };

  const [updated] = await getDb()
    .update(tickets)
    .set({ checkedInAt: new Date(), updatedAt: new Date() })
    .where(and(eq(tickets.id, ticket.id), isNull(tickets.checkedInAt)))
    .returning();
  if (updated) return { result: "ok", ...guest };

  const [current] = await getDb().select().from(tickets).where(eq(tickets.id, ticket.id)).limit(1);
  return { result: "already", ...guest, checkedInAt: current?.checkedInAt?.toISOString() };
};

export const undoCheckIn = async (code: string) => {
  await getDb().update(tickets).set({ checkedInAt: null, updatedAt: new Date() }).where(eq(tickets.code, code));
};

/** Gästeliste einer Veranstaltung: alle ausgestellten, nicht abgesagten Karten. */
export const listGuests = async (eventId: string): Promise<Guest[]> => {
  const rows = await getDb()
    .select({
      code: tickets.code,
      number: tickets.number,
      checkedInAt: tickets.checkedInAt,
      name: ticketRequests.name,
      firstName: ticketRequests.firstName,
      lastName: ticketRequests.lastName,
      total: ticketRequests.quantity,
    })
    .from(tickets)
    .innerJoin(ticketRequests, eq(tickets.requestId, ticketRequests.id))
    .where(and(eq(ticketRequests.eventId, eventId), ne(ticketRequests.status, "cancelled")))
    .orderBy(
      asc(sql`lower(coalesce(nullif(${ticketRequests.lastName}, ''), ${ticketRequests.name}))`),
      asc(ticketRequests.firstName),
      asc(tickets.requestId),
      asc(tickets.number),
    );

  return rows.map(({ firstName, lastName, ...row }) => ({
    ...row,
    listName: lastName ? `${lastName}, ${firstName}` : row.name,
    checkedInAt: row.checkedInAt?.toISOString() ?? null,
  }));
};
