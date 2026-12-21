import { NextResponse } from "next/server";
import { createRateLimiter } from "@/lib/rate-limit";
import { clientIpFrom, isSameOrigin, readJsonBody } from "@/lib/request-guard";
import { createReservation, issueAndSendTickets } from "@/lib/tickets/store";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16 * 1024;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Schutz gegen Formular-Spam: 5 Anfragen je Adresse in 10 Minuten …
const perIp = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });
// … und insgesamt höchstens 200 pro Stunde, damit niemand die Datenbank flutet.
const overall = createRateLimiter({ limit: 200, windowMs: 60 * 60 * 1000 });

const field = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const limit = perIp.consume(clientIpFrom(request.headers));

  if (!limit.allowed || !overall.consume("alle").allowed) {
    return NextResponse.json(
      { error: "Zu viele Anfragen. Bitte versuchen Sie es später erneut." },
      { status: 429, headers: { "retry-after": String(limit.retryAfterSeconds) } },
    );
  }

  const body = await readJsonBody(request, MAX_BODY_BYTES);

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "Bitte Vorname, Nachname, E-Mail und Anzahl prüfen." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;

  // Fangfeld: für Menschen unsichtbar, Bots füllen es aus. Erfolg vortäuschen,
  // damit der Bot keinen Anlass hat, es anders zu versuchen.
  if (field(input.website, 200)) {
    return NextResponse.json({ ok: true });
  }

  const firstName = field(input.firstName, 80);
  const lastName = field(input.lastName, 80);
  const name = `${firstName} ${lastName}`;
  const email = field(input.email, 200);
  const quantity = Number(input.quantity ?? 1);

  if (!firstName || !lastName || !EMAIL_PATTERN.test(email) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    return NextResponse.json({ error: "Bitte Vorname, Nachname, E-Mail und Anzahl prüfen." }, { status: 400 });
  }

  // Der Name steht in der E-Mail mit den Karten. Links darin würden das Formular
  // zum Verschicken von Werbung an fremde Adressen taugen lassen.
  if (/:\/\/|www\./i.test(name)) {
    return NextResponse.json({ error: "Bitte prüfen Sie den Namen." }, { status: 400 });
  }

  const reservation = await createReservation({
    eventId: field(input.eventId, 36),
    name,
    firstName,
    lastName,
    email,
    phone: field(input.phone, 40),
    quantity,
    note: field(input.note, 2000),
  });

  if (!reservation.ok) {
    return NextResponse.json({ error: reservation.error }, { status: 400 });
  }

  // Scheitert der Versand, bleibt die Reservierung bestehen und der Admin sieht den Fehler.
  const sent = reservation.autoTickets && (await issueAndSendTickets(reservation.requestId)).ok;

  return NextResponse.json({ ok: true, sent });
}
