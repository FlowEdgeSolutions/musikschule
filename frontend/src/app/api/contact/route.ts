import { NextResponse } from "next/server";
import { createContactRequest } from "@/lib/cms/store";
import { createRateLimiter } from "@/lib/rate-limit";
import { clientIpFrom, isSameOrigin, readJsonBody } from "@/lib/request-guard";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16 * 1024;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Gleicher Spam-Schutz wie bei den Reservierungen (api/tickets).
const perIp = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });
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
    return NextResponse.json({ error: "Bitte Name, E-Mail und Nachricht prüfen." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;

  // Fangfeld für Bots, siehe api/tickets.
  if (field(input.website, 200)) {
    return NextResponse.json({ ok: true });
  }

  const name = field(input.name, 120);
  const email = field(input.email, 200);
  const message = field(input.message, 5000);

  if (!name || !EMAIL_PATTERN.test(email) || !message) {
    return NextResponse.json({ error: "Bitte Name, E-Mail und Nachricht prüfen." }, { status: 400 });
  }

  await createContactRequest({
    topic: field(input.topic, 120) || "Allgemeine Anfrage",
    name,
    email,
    phone: field(input.phone, 40),
    message,
  });

  return NextResponse.json({ ok: true });
}
