/**
 * Zerlegt eine frei eingegebene Preisangabe in Teile für die Anzeige.
 *
 *   "Eintritt: € 20,-, ermäßigt € 15,-"  -> { label: "Eintritt", main: "20 €", extra: ["ermäßigt 15 €"] }
 *   "Eintritt: 15,- / 8,- €"             -> { label: "Eintritt", main: "15 €", extra: ["8 €"] }
 *   "Eintritt: „Zahle was Du kannst“"    -> { label: "Eintritt", main: "„Zahle was Du kannst“", extra: [] }
 */
export type PriceParts = { label: string; main: string; extra: string[] };

const CURRENCY = String.raw`(?:€|Euro|EUR(?![a-z]))`;
const DASH = String.raw`\s*,\s*[-–]+`;

// Eine Zahl gilt nur als Geldbetrag, wenn ein € davor steht, ein ",-" folgt
// oder eine Währung folgt — so bleiben "18 Jahre" oder "1 Stunde" unberührt.
const AMOUNT = new RegExp(
  String.raw`€\s*(\d+)(?:,(\d{2}))?(?:${DASH})?(?:\s*${CURRENCY})?` +
    String.raw`|(\d+)(?:,(\d{2}))?(?:${DASH}(?:\s*${CURRENCY})?|\s*${CURRENCY})`,
  "gi",
);

const formatAmount = (euros: string, cents?: string) => `${euros}${cents && cents !== "00" ? `,${cents}` : ""} €`;

const normalizeAmounts = (part: string) =>
  part
    .replace(AMOUNT, (_m, e1?: string, c1?: string, e2?: string, c2?: string) => formatAmount((e1 ?? e2)!, e1 ? c1 : c2))
    .replace(/(^|\/\s*)€\s+(?=[A-Za-zÄÖÜäöü])/g, "$1") // "€ VVK 40 €" -> "VVK 40 €"
    .replace(/\s+/g, " ")
    .trim();

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Trennt an "/" und an Kommas — an Kommas aber nur, wenn davor ein Preis oder "frei" steht. */
const splitParts = (text: string) => {
  const parts: string[] = [];
  for (const chunk of text.split(/\s*\/\s*/)) {
    let current = "";
    for (const piece of chunk.split(/,\s+/)) {
      if (current && /\d\s*€|frei\b/i.test(current)) {
        parts.push(current);
        current = piece;
      } else {
        current = current ? `${current}, ${piece}` : piece;
      }
    }
    if (current) parts.push(current);
  }
  return parts.map((p) => p.trim().replace(/[,;.]+$/, "")).filter(Boolean);
};

export const splitPrice = (raw: string): PriceParts | null => {
  let text = raw.trim();
  if (!text) return null;

  const LABEL = /^(eintritt|preis|kosten|teilnahmegebühr)\s*:?\s*/i;
  const labelMatch = text.match(LABEL);
  const label = labelMatch ? capitalize(labelMatch[1].toLowerCase()) : "";
  // Auch doppelte Beschriftung aus alten Daten entfernen ("Eintritt: Eintritt: 15 €", "Eintritt frei").
  while (LABEL.test(text)) text = text.replace(LABEL, "");

  const parts = splitParts(normalizeAmounts(text)).map((p) => p.replace(/^ermäßigt\b/i, "ermäßigt"));
  if (parts.length === 0) return { label: "", main: label, extra: [] };

  return { label, main: capitalize(parts[0].replace(/^eintrit+t?\s+(?=frei)/i, "")), extra: parts.slice(1) };
};
