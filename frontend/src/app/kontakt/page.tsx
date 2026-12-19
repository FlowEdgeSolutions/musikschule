import type { Metadata } from "next";
import Link from "next/link";
import { contact } from "@/components/schnittke/contact";
import { ContactForm } from "@/components/schnittke/ContactForm";
import { isContactTopic } from "@/components/schnittke/contact-topics";
import { Footer } from "@/components/schnittke/Footer";
import { Header } from "@/components/schnittke/Header";
import { Envelope, MapPin, Phone } from "@/components/schnittke/icons";
import { Accent, PageHero } from "@/components/schnittke/page-parts";
import { SiteStyles } from "@/components/schnittke/SiteStyles";
import "./kontakt.css";

export const metadata: Metadata = {
  title: "Kontakt",
  description:
    "So erreichen Sie die Alfred Schnittke Akademie in Hamburg-Altona: Kontaktformular, Telefon, E-Mail, Adresse und Anfahrt.",
  alternates: { canonical: "/kontakt" },
};

const mapsUrl =
  "https://www.google.com/maps/search/?api=1&query=Max-Brauer-Allee+24+22765+Hamburg";

const shortcuts = [
  {
    title: "Studium",
    text: "Studiengänge, Aufnahme und Dozenten",
    href: "/akademie",
  },
  {
    title: "Räume mieten",
    text: "Konzertsaal, Foyer und Seminarräume",
    href: "/#raeume",
  },
  {
    title: "Veranstaltungen",
    text: "Konzerte, Meisterkurse und Karten",
    href: "/#veranstaltungen",
  },
  {
    title: "Fördern",
    text: "Förderverein, Spenden und Studienfonds",
    href: "/foerdern",
  },
];

type Props = { searchParams: Promise<{ thema?: string }> };

export default async function KontaktPage({ searchParams }: Props) {
  const { thema } = await searchParams;
  const initialTopic = isContactTopic(thema) ? thema : "allgemein";

  return (
    <>
      <SiteStyles />
      <Header />

      <PageHero
        kicker="Kontakt"
        title={
          <>
            Wir freuen uns <Accent>auf Ihre Nachricht</Accent>
          </>
        }
        lead="Fragen zum Studium, zu Veranstaltungen oder zur Raummiete? Schreiben Sie uns über das Formular, rufen Sie an oder besuchen Sie uns in Hamburg-Altona."
        image="/Images/Haus/foyer.webp"
      />

      <section className="contact-page">
        <div className="page-width contact-page__grid">
          <div className="contact-page__form">
            <div className="gold-line" style={{ marginBottom: 20 }} />
            <p className="contact-page__kicker">Schreiben Sie uns</p>
            <h2 className="contact-page__title">Kontaktformular</h2>
            <ContactForm initialTopic={initialTopic} />
          </div>

          <aside className="contact-page__info" aria-label="Kontaktdaten">
            <ul className="contact-channels">
              <li>
                <a href={contact.phoneHref}>
                  <span className="contact-channels__icon">
                    <Phone size={18} color="#d00000" />
                  </span>
                  <span>
                    <span className="contact-channels__label">Telefon</span>
                    <span className="contact-channels__value">
                      {contact.phone}
                    </span>
                  </span>
                </a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`}>
                  <span className="contact-channels__icon">
                    <Envelope size={18} color="#d00000" />
                  </span>
                  <span>
                    <span className="contact-channels__label">E-Mail</span>
                    <span className="contact-channels__value">
                      {contact.email}
                    </span>
                  </span>
                </a>
              </li>
              <li>
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
                  <span className="contact-channels__icon">
                    <MapPin size={18} color="#d00000" />
                  </span>
                  <span>
                    <span className="contact-channels__label">Adresse</span>
                    <span className="contact-channels__value">
                      {contact.street}
                      <br />
                      {contact.postalCode} {contact.city}-Altona
                    </span>
                  </span>
                </a>
              </li>
            </ul>

            <div className="contact-page__travel">
              <h3>Anfahrt</h3>
              <dl className="detail-list">
                <dt>Bahn</dt>
                <dd>5 Gehminuten vom Bahnhof Altona</dd>
                <dt>Bus</dt>
                <dd>„Altonaer Rathaus“, Linien 36, 112, 115</dd>
                <dt>Parken</dt>
                <dd>Parkhäuser Bahnhof Altona und Mercado</dd>
              </dl>
              <a
                className="btn btn--outline-dark"
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ marginTop: 24 }}
              >
                In Google Maps öffnen
              </a>
            </div>

            <p className="contact-page__legal">
              {contact.organisation}
              <br />
              Fax {contact.fax} · <Link href="/impressum">Impressum</Link>
            </p>
          </aside>
        </div>
      </section>

      <section className="contact-shortcuts">
        <div className="page-width">
          <p className="contact-page__kicker">Direkt zum Thema</p>
          <div className="contact-shortcuts__grid">
            {shortcuts.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="contact-shortcuts__card"
              >
                <span className="contact-shortcuts__title">{item.title}</span>
                <span className="contact-shortcuts__text">{item.text}</span>
                <span className="contact-shortcuts__arrow" aria-hidden>
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
