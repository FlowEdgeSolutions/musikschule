import type { Metadata } from "next";
import { contact } from "@/components/schnittke/contact";
import { LegalPage } from "@/components/schnittke/LegalPage";

export const metadata: Metadata = {
  title: "Impressum",
  alternates: { canonical: "/impressum" },
};

// Angaben aus dem Impressum der bisherigen Website (Stand Oktober 2024).
// Vor dem Veröffentlichen von der Akademie prüfen lassen.
export default function ImpressumPage() {
  return (
    <LegalPage title="Impressum">
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>
        {contact.organisation}
        <br />
        {contact.street}
        <br />
        {contact.postalCode} {contact.city}
      </p>

      <h2>Vertreten durch</h2>
      <p>Geschäftsführung: {contact.management.join(", ")}</p>

      <h2>Kontakt</h2>
      <p>
        Telefon: <a href={contact.phoneHref}>{contact.phone}</a>
        <br />
        Fax: {contact.fax}
        <br />
        E-Mail: <a href={`mailto:${contact.email}`}>{contact.email}</a>
      </p>

      <h2>Registereintrag</h2>
      <p>{contact.register}</p>
    </LegalPage>
  );
}
