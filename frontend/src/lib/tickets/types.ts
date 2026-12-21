/** Von Server und Einlass-Ansicht gemeinsam benutzt. */

export type Guest = {
  code: string;
  name: string;
  /** "Nachname, Vorname" für die Gästeliste. */
  listName: string;
  number: number;
  total: number;
  checkedInAt: string | null;
};

export type CheckInResult = {
  result: "ok" | "already" | "cancelled" | "wrong-event" | "unknown";
  name?: string;
  number?: number;
  total?: number;
  eventTitle?: string;
  checkedInAt?: string;
};

/** "K7Q49XMP" -> "K7Q4-9XMP" */
export const formatCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;
