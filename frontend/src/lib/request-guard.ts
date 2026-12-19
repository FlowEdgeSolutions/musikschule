/**
 * Adresse des Besuchers.
 *
 * Caddy setzt X-Real-IP bei jeder Anfrage selbst (siehe infra/ionos/Caddyfile)
 * und überschreibt damit, was der Besucher mitschickt — der Wert ist also nicht
 * fälschbar. X-Forwarded-For dient nur als Rückfall für die lokale Entwicklung.
 */
export const clientIpFrom = (headers: Headers) => {
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  return forwarded || "unbekannt";
};

/**
 * Schreibende Anfragen müssen von der eigenen Seite kommen. Browser senden bei
 * POST/PUT immer einen Origin-Header; weicht er vom Host ab, stammt die Anfrage
 * von einer fremden Seite (CSRF) und wird abgelehnt.
 */
export const isSameOrigin = (request: Request) => {
  const origin = request.headers.get("origin");
  if (!origin) return request.headers.get("sec-fetch-site") !== "cross-site";

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
};

/**
 * Liest den Anfragetext als JSON und bricht bei Übergröße ab, bevor etwas
 * verarbeitet wird. Gibt null zurück, wenn der Text zu groß oder kein JSON ist.
 */
export const readJsonBody = async (request: Request, maxBytes: number): Promise<unknown | null> => {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > maxBytes) return null;

  const text = await request.text();
  if (Buffer.byteLength(text, "utf8") > maxBytes) return null;

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};
