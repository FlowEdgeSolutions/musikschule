import type { Metadata } from "next";
import { contact } from "@/components/schnittke/contact";
import { LegalPage } from "@/components/schnittke/LegalPage";

export const metadata: Metadata = {
  title: "Datenschutz",
  alternates: { canonical: "/datenschutz" },
};

// PLATZHALTER: Die bisherige Website hatte keine Datenschutzerklärung.
// Der vollständige Text muss von der Akademie kommen (Generator oder Anwalt) und
// beschreiben, was diese Seite tatsächlich verarbeitet: Reservierungs- und Kontaktanfragen
// (Name, E-Mail, Telefon, Nachricht), Server-Logs beim Hosting (IONOS) und ggf. Cloudflare.
export default function DatenschutzPage() {
  return (
    <LegalPage title="Datenschutz">
      <p>
        Die Datenschutzerklärung dieser Website wird derzeit überarbeitet und hier in Kürze veröffentlicht.
      </p>

      <h2>Verantwortliche Stelle</h2>
      <p>
        {contact.organisation}
        <br />
        {contact.street}, {contact.postalCode} {contact.city}
        <br />
        Telefon: <a href={contact.phoneHref}>{contact.phone}</a>
        <br />
        E-Mail: <a href={`mailto:${contact.email}`}>{contact.email}</a>
      </p>

      <p>
        Wenn Sie Fragen zur Verarbeitung Ihrer personenbezogenen Daten haben, wenden Sie sich bitte an die oben
        genannte Adresse.
      </p>
    </LegalPage>
  );
}
