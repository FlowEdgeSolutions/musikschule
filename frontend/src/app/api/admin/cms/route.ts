import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getCmsData, saveCmsData } from "@/lib/cms/store";
import { parseCmsData } from "@/lib/cms/validate";
import { isSameOrigin, readJsonBody } from "@/lib/request-guard";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 5 * 1024 * 1024;
const NO_STORE = { "cache-control": "no-store" };

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
  }

  return NextResponse.json(await getCmsData(), { headers: NO_STORE });
}

export async function PUT(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: NO_STORE });
  }

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
  }

  const data = parseCmsData(await readJsonBody(request, MAX_BODY_BYTES));

  if (!data) {
    return NextResponse.json(
      { error: "Die Daten konnten nicht gespeichert werden (ungültiges Format)." },
      { status: 400, headers: NO_STORE },
    );
  }

  return NextResponse.json(await saveCmsData(data), { headers: NO_STORE });
}
