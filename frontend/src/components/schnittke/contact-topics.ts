/**
 * Themen des Kontaktformulars; das Label landet im Admin unter „Anfragen“ als Betreff.
 * Eigene Datei ohne "use client", damit auch Server-Seiten (z. B. /kontakt?thema=…) sie lesen können.
 */
export const CONTACT_TOPICS = [
  { key: "allgemein", label: "Allgemeine Anfrage" },
  { key: "studium", label: "Studium" },
  { key: "raummiete", label: "Mietanfrage" },
  { key: "veranstaltungen", label: "Veranstaltungen und Karten" },
  { key: "foerdern", label: "Fördern und Spenden" },
] as const;

export type ContactTopicKey = (typeof CONTACT_TOPICS)[number]["key"];

export const isContactTopic = (value: unknown): value is ContactTopicKey =>
  CONTACT_TOPICS.some((topic) => topic.key === value);
