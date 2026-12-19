import path from "node:path";

/**
 * Uploads liegen bewusst NICHT unter public/: der Standalone-Server von Next
 * baut das Verzeichnis beim Build in ein Manifest und liefert später
 * hinzugefügte Dateien nicht aus (404). Ausgeliefert wird deshalb über
 * /api/media, gelesen wird aus diesem Verzeichnis.
 *
 * In Produktion ist es ein Docker-Volume (UPLOAD_DIR=/app/uploads).
 */
export const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(process.cwd(), "uploads");

export const MEDIA_URL_PREFIX = "/api/media";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

/** null bei unbekannter Endung — solche Dateien werden nicht ausgeliefert. */
export const contentTypeFor = (filename: string) =>
  CONTENT_TYPES[path.extname(filename).toLowerCase()] ?? null;

/**
 * Erkennt das Bildformat an den ersten Bytes der Datei. Dateiname und der vom
 * Browser gemeldete Typ sind frei wählbar und deshalb nicht vertrauenswürdig —
 * sonst ließe sich etwa eine HTML-Datei als "bild.png" hochladen.
 */
export const detectImageType = (bytes: Uint8Array) => {
  const startsWith = (signature: number[], offset = 0) =>
    signature.every((byte, index) => bytes[offset + index] === byte);

  if (startsWith([0xff, 0xd8, 0xff])) return { extension: ".jpg", contentType: "image/jpeg" };
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { extension: ".png", contentType: "image/png" };
  if (startsWith([0x47, 0x49, 0x46, 0x38])) return { extension: ".gif", contentType: "image/gif" };
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) {
    return { extension: ".webp", contentType: "image/webp" };
  }

  return null;
};

/**
 * Löst einen angefragten Pfad innerhalb von UPLOAD_DIR auf und gibt null
 * zurück, sobald er ausbrechen würde ("../", absolute Pfade, Nullbytes).
 */
export const resolveUploadPath = (segments: string[]) => {
  if (segments.length === 0) return null;
  if (segments.some((segment) => !segment || segment.includes("\0"))) return null;

  const resolved = path.resolve(UPLOAD_DIR, ...segments);
  const base = UPLOAD_DIR.endsWith(path.sep) ? UPLOAD_DIR : UPLOAD_DIR + path.sep;

  return resolved.startsWith(base) ? resolved : null;
};
