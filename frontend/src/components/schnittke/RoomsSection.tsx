"use client";

import Link from "next/link";
import { contact } from "./contact";
import { ContactButton } from "./ContactButton";
import { PhotoCarousel } from "./PhotoCarousel";
import { roomPhotos } from "./room-photos";
import { Section, StaggerContainer, StaggerItem } from "./motion-wrappers";
import "./rooms.css";

// Zahlen und Ausstattung wie auf der Seite „Das Haus“ (/haus).
const facts = [
  { value: "160", label: "Plätze im Konzertsaal" },
  { value: "830 m²", label: "Fläche in der Stadtvilla" },
  { value: "300 m²", label: "Garten direkt am Saal" },
  { value: "5 Min.", label: "zu Fuß vom Bahnhof Altona" },
];

const offers = [
  {
    title: "Konzertsaal",
    href: "/raeume/konzertsaal",
    topic: "Mietanfrage: Konzertsaal",
    cta: "Saal anfragen",
    photos: roomPhotos.concert,
    text: "Hoher Saal mit einer Akustik, die für Kammermusik hervorragend ist, und drei Glastüren zum Garten.",
    details: [
      "Bis zu 160 Stühle",
      "Bösendorfer-Konzertflügel",
      "Bühnenlicht, Podeste, Beamer",
    ],
    uses: ["Konzerte", "Vorträge", "Theater"],
  },
  {
    title: "Seminare und Tagungen",
    href: "/raeume/seminarraeume",
    topic: "Mietanfrage: Seminar oder Tagung",
    cta: "Seminarraum anfragen",
    photos: roomPhotos.seminar,
    text: "Der Saal mit Tischen oder einer der Seminarräume, mit Beamer, Leinwand und Mikrofonen für Präsentationen.",
    details: [
      "Drei Seminarräume",
      "Konferenzraum mit Teeküche",
      "WLAN im ganzen Haus",
    ],
    uses: ["Seminare", "Workshops", "Unterricht"],
  },
  {
    title: "Empfänge und Feiern",
    href: "/raeume/foyer",
    topic: "Mietanfrage: Empfang oder Feier",
    cta: "Feier anfragen",
    photos: roomPhotos.reception,
    text: "Das klassizistische Foyer empfängt Ihre Gäste, der Saal mit Blick in den Garten wird zur festlichen Tafel.",
    details: [
      "Foyer, auch als Galerie nutzbar",
      "Kleine Küche im Erdgeschoss",
      "Garderobe im Keller",
    ],
    uses: ["Empfänge", "Lesungen", "Private Anlässe"],
  },
];

export const RoomsSection = () => (
  <section id="raeume" className="rent">
    <div className="rent__glow" aria-hidden />

    <Section className="page-width rent__intro">
      <div>
        <div className="gold-line" style={{ marginBottom: 24 }} />
        <p className="rent__kicker">Raumvermietung</p>
        <h2 className="rent__title">
          Räume mieten <span>in unserer Stadtvilla</span>
        </h2>
        <p className="rent__lead">
          Konzertsaal, Foyer und Seminarräume können Sie für Ihre eigene
          Veranstaltung mieten: für Konzerte, Tagungen, Empfänge und Feiern. Mit
          Ihrer Miete unterstützen Sie die Arbeit der Akademie.
        </p>
        <div className="rent__actions">
          <ContactButton
            className="btn btn--primary"
            topic="Mietanfrage"
            title="Räume mieten"
          >
            Mietanfrage senden
          </ContactButton>
          <Link className="btn btn--outline" href="/raeume">
            Alle Räume ansehen
          </Link>
        </div>
        <p className="rent__phone">
          Lieber telefonieren? <a href={contact.phoneHref}>{contact.phone}</a>
        </p>
      </div>

      <dl className="rent__facts">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
    </Section>

    <StaggerContainer stagger={0.12} className="page-width rent__grid">
      {offers.map((offer) => (
        <StaggerItem key={offer.title} className="rent__item">
          <div className="rent-card">
            <div className="rent-card__image">
              <PhotoCarousel
                label={offer.title}
                photos={offer.photos}
                sizes="(max-width: 1000px) 100vw, 33vw"
              />
              <span className="rent-card__badge">Zu mieten</span>
            </div>
            <div className="rent-card__body">
              <h3>
                <Link href={offer.href}>{offer.title}</Link>
              </h3>
              <p className="rent-card__text">{offer.text}</p>
              <ul className="rent-card__details">
                {offer.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
              <p className="rent-card__uses">
                <span>Geeignet für</span> {offer.uses.join(" · ")}
              </p>
              <Link href={offer.href} className="rent-card__more">
                Mehr Fotos und Ausstattung
              </Link>
              <ContactButton
                className="rent-card__cta"
                topic={offer.topic}
                title={`${offer.title} mieten`}
              >
                {offer.cta} <span aria-hidden>→</span>
              </ContactButton>
            </div>
          </div>
        </StaggerItem>
      ))}
    </StaggerContainer>

    <p className="page-width rent__note">
      Preise nach Vereinbarung. Wir beraten Sie gern zu Bestuhlung, Technik und
      Ablauf.
    </p>
  </section>
);
