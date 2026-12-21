import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isSameOrigin, readJsonBody } from "@/lib/request-guard";
import { checkIn, listGuests, undoCheckIn } from "@/lib/tickets/store";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };
const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });

/** Gästeliste einer Veranstaltung. */
export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();

  const eventId = new URL(request.url).searchParams.get("eventId") ?? "";
  return NextResponse.json({ guests: await listGuests(eventId) }, { headers: NO_STORE });
}

/** Karte einlösen ({ scan }) oder einen Einlass zurücknehmen ({ undo }). */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: NO_STORE });
  if (!(await isAdminAuthenticated())) return unauthorized();

  const body = (await readJsonBody(request, 4096)) as Record<string, unknown> | null;

  if (typeof body?.undo === "string") {
    await undoCheckIn(body.undo);
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  }
  if (typeof body?.scan === "string") {
    const eventId = typeof body.eventId === "string" ? body.eventId : undefined;
    return NextResponse.json(await checkIn(body.scan, eventId), { headers: NO_STORE });
  }
  return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400, headers: NO_STORE });
}
