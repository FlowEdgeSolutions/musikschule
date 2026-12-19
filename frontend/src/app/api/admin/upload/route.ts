import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { uploadCmsFile } from "@/lib/cms/store";
import { detectImageType } from "@/lib/cms/uploads";
import { isSameOrigin } from "@/lib/request-guard";

export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 8 * 1024 * 1024;

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Übergroße Anfragen ablehnen, bevor sie in den Arbeitsspeicher gelesen werden.
  if (Number(request.headers.get("content-length") ?? 0) > MAX_FILE_SIZE + 64 * 1024) {
    return NextResponse.json({ error: "Die Datei darf maximal 8 MB groß sein." }, { status: 413 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Keine Datei übermittelt." }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "Die Datei darf maximal 8 MB groß sein." }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const type = detectImageType(bytes);

  if (!type) {
    return NextResponse.json({ error: "Nur JPG, PNG, WebP und GIF sind erlaubt." }, { status: 400 });
  }

  return NextResponse.json(await uploadCmsFile(file, bytes, type));
}
