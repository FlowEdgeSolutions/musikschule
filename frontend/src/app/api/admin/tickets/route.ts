import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getCmsData } from "@/lib/cms/store";
import { isSameOrigin, readJsonBody } from "@/lib/request-guard";
import { issueAndSendTickets } from "@/lib/tickets/store";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

/** Reservierung bestätigen und Karten (erneut) verschicken. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: NO_STORE });
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });

  const body = (await readJsonBody(request, 1024)) as { requestId?: unknown } | null;
  if (typeof body?.requestId !== "string") {
    return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400, headers: NO_STORE });
  }

  const outcome = await issueAndSendTickets(body.requestId);
  const ticket = (await getCmsData()).tickets.find((item) => item.id === body.requestId) ?? null;
  return NextResponse.json({ ticket, error: outcome.ok ? null : outcome.error }, { headers: NO_STORE });
}
