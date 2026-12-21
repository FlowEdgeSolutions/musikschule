import type { Metadata } from "next";
import Link from "next/link";
import { contact } from "@/components/schnittke/contact";
import { ContactButton } from "@/components/schnittke/ContactButton";
import { Footer } from "@/components/schnittke/Footer";
import { Header } from "@/components/schnittke/Header";
import { Accent, ClosingCta, Figure, H2, Kicker, PageHero, sectionStyle } from "@/components/schnittke/page-parts";
import { PhotoCarousel } from "@/components/schnittke/PhotoCarousel";
import { roomPhotos } from "@/components/schnittke/room-photos";
import { SiteStyles } from "@/components/schnittke/SiteStyles";
import { tokens } from "@/components/schnittke/theme";

export const metadata: Metadata = {
  title: "Das Haus",
  description:
    "Die Altonaer Villa in der Max-Brauer-Allee 24: Konzertsaal mit Bösendorfer-Flügel, Foyer, Seminarräume und Garten – Geschichte, Ausstattung und Anfahrt.",
  alternates: { canonical: "/haus" },
};

// Texte übernommen von der bisherigen Website (Seiten „Das Haus MBA24“, „Ausstattung“,
// „Konzertreihen“, „Wegbeschreibung“). Fotos: alte Website und Facebook-Seite „mba24 eventlocation“, Bildrechte vor Veröffentlichung klären.

const rooms = [
  {
    title: "Der Saal",
    href: "/raeume/konzertsaal",
    photos: roomPhotos.hall,
    text: "Im Inneren des Gebäudes hat der Saal zentrale Bedeutung. Er bildet mit dem klassizistisch gehaltenen Foyer eine harmonische, würdige Raumfolge für den Konzert- und Veranstaltungsbetrieb. Der Saal hat ein hohes, einsehbares Satteldach und drei verglaste Doppeltüren als Zugang zum 300 m² großen Garten. Er ist mit einem Bösendorfer-Konzertflügel ausgestattet und verfügt über eine Akustik, die für Kammermusik hervorragend ist.",
  },
  {
    title: "Das Foyer",
    href: "/raeume/foyer",
    photos: roomPhotos.foyer,
    text: "Das klassizistisch gehaltene Foyer bildet gemeinsam mit dem Saal eine harmonische Raumfolge und empfängt die Gäste vor dem Konzert. Es kann wie eine Galerie für Ausstellungen eingerichtet werden.",
  },
  {
    title: "Die Seminarräume",
    href: "/raeume/seminarraeume",
    photos: roomPhotos.seminar,
    text: "Über drei Etagen wurden klare Raumformen für Lehrbetrieb und Verwaltung geschaffen: drei Seminarräume, ein Konferenzraum mit Teeküche, drei Übräume, ein kleines helles Gesprächszimmer und eine Studentenküche. Die Räume sind mit insgesamt acht Flügeln und Klavieren ausgestattet.",
  },
  {
    title: "Der Garten",
    href: "/raeume/garten",
    photos: roomPhotos.garden,
    text: "Vom Saal aus öffnet sich ein botanisches Kleinod, eine kleine blühende Oase fernab vom Straßenlärm. Den Garten schmückt ein historisches Gartenhaus aus der Mitte des 19. Jahrhunderts – das älteste erhaltene Zeugnis hanseatischer Gartenkultur seiner Art, in der Nachbarschaft als Heinepavillon bekannt.",
  },
];

const specs: { title: string; items: string[] }[] = [
  {
    title: "Saal",
    items: [
      "Bis zu 160 gepolsterte Stühle",
      "Bösendorfer-Konzertflügel",
      "Rednerpult",
      "14 Bühnenpodeste 2 × 1 m, Höhe 40 oder 60 cm",
      "Tanzboden in 4 Rollen, bis 6 × 4,5 m",
    ],
  },
  {
    title: "Licht",
    items: ["Regelbares Bühnenlicht mit 24 Regelkreisen, erweiterbar", "Aufhängung zusätzlicher Technik am Tragwerk möglich", "Weitere Angaben auf Anfrage"],
  },
  {
    title: "Ton und Projektion",
    items: [
      "6-Kanal-Mischpult, 2 Verstärker, Frequenzweiche, Limiter",
      "4 PA-Boxen und Subwoofer",
      "3 Kabel- und 4 Funkmikrofone, 1 Headset",
      "Fest installierter Beamer, Leinwand",
      "Overhead-Projektor, CD-Player",
    ],
  },
  {
    title: "Strom",
    items: [
      "Saal: 20 Steckdosen 230 V, 2 Stromkreise à 16 A",
      "Beleuchtungsraum: 400 V/63 A, 400 V/32 A und 230 V/16 A, FI-gesichert",
      "Foyer: 10 Steckdosen",
    ],
  },
  {
    title: "Service",
    items: [
      "Erdgeschoss: kleine Küche mit Essplatz, Nebenraum, Sanitäranlage",
      "Keller: geräumige Garderobe und Sanitäranlagen",
      "WLAN im gesamten Haus",
    ],
  },
  {
    title: "Räume",
    items: ["830 m² Fläche", "Parkett in allen Räumen", "Deckenhöhen Hamburger Altbauten", "300 m² Garten mit Heinepavillon"],
  },
];

export default function HausPage() {
  return (
    <>
      <SiteStyles />
      <Header />

      <PageHero
        kicker="Max-Brauer-Allee 24 · Hamburg-Altona"
        title={
          <>
            Das <Accent>Haus</Accent>
          </>
        }
        lead="Eine elegante Altonaer Villa von 1902 mit Konzertsaal, Foyer, Seminarräumen und Garten. Auf 830 m² bietet sie Künstlern, Gästen, Studierenden und Dozenten atmosphärische Räume für Studium, Konzerte und Veranstaltungen."
        image="/Images/Haus/saal-garten.webp"
        anchors={[
          { href: "#geschichte", label: "Geschichte" },
          { href: "#raeume", label: "Räume" },
          { href: "#ausstattung", label: "Ausstattung" },
          { href: "#konzerte", label: "Konzerte" },
          { href: "#anfahrt", label: "Anfahrt" },
        ]}
      />

      {/* Geschichte */}
      <section id="geschichte" style={sectionStyle(tokens.color.warmWhite)}>
        <div className="page-width two-col">
          <div>
            <Kicker>Geschichte</Kicker>
            <H2>
              Vom Tanzsaal <Accent>zum Konzertsaal</Accent>
            </H2>
            <p className="body-text">
              Die elegante Altonaer Villa wurde 1902 durch den Bauherrn Dr. Bucerius erbaut und 1927 erstmals umgebaut. 1953
              wurde sie an Lu und Ed Möller verkauft, die bis zum Jahr 2000 eine Tanzschule darin betrieben.
            </p>
            <p className="body-text">
              Im Jahr 2000 erwarb die Edith-Maryon-Stiftung das Gebäude für das damalige Musikseminar Hamburg. Für 613.000
              Euro – finanziert durch die Stiftung, zahlreiche Spenden und Darlehen – wurde es umfassend umgebaut, um ein
              ideales Raumkonzept für Musikausbildung und Konzertbetrieb zu schaffen.
            </p>
            <p className="body-text">
              Nach eingehendem Studium alter Pläne und Fotos erhielt die Villa ihr einstiges Gesicht zurück: eine
              klassizistische, symmetrische Fassade mit Balkon und einem Mitteleingang über eine dreistufige Freitreppe.
              Am 26. Oktober 2002 wurde die Eröffnung gefeiert. 2013/14 wurde die Fassade grundlegend überholt und alle
              Fenster im Stil der alten Fenster und Türen erneuert.
            </p>
          </div>
          <div style={{ display: "grid", gap: 40 }}>
            <blockquote className="quote quote--large" style={{ marginTop: 0 }}>
              „Wo einst Musik nur Mittel war zum Tanze, wird nun Musik zur Seele für das Ganze.“
              <footer>Prof. Klaus Schubert, Architekt, über die frühere Tanzschule im Haus</footer>
            </blockquote>
            <Figure src="/Images/Haus/foyer-buste.webp" alt="Das Foyer mit Büste und Tafelklavier" width={980} height={592} />
          </div>
        </div>
      </section>

      {/* Räume */}
      <section id="raeume" style={sectionStyle(tokens.color.parchment)}>
        <div className="page-width">
          <Kicker>Räume</Kicker>
          <H2>
            Eine Flucht von Räumen <Accent>bis in den Garten</Accent>
          </H2>
          <p className="body-text" style={{ maxWidth: 720, marginBottom: 48 }}>
            Wer von der lebhaften Max-Brauer-Allee kommend das Haus betritt, staunt über die Raumfolge, die durch das
            großzügige Foyer in den Saal und weiter in den Garten führt.
          </p>
          <div className="room-grid">
            {rooms.map((room) => (
              <article key={room.title} className="room-card">
                <div className="room-card__image">
                  <PhotoCarousel label={room.title} photos={room.photos} sizes="(max-width: 900px) 100vw, 50vw" />
                </div>
                <div className="room-card__body">
                  <h3>{room.title}</h3>
                  <p className="body-text">{room.text}</p>
                  <Link className="btn btn--outline-dark" href={room.href} style={{ marginTop: 24 }}>
                    Ansehen und mieten
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Ausstattung */}
      <section id="ausstattung" style={sectionStyle(tokens.color.warmWhite)}>
        <div className="page-width">
          <Kicker>Ausstattung</Kicker>
          <H2>
            Technik <Accent>und Ausstattung</Accent>
          </H2>
          <p className="body-text" style={{ maxWidth: 720, marginBottom: 40 }}>
            Mit der bühnentauglichen Beleuchtung und mobilen Podestböden lässt sich im Saal das Ambiente eines
            Theatersaals mit Portalbühne aufbauen. Beamer und Audioanlage komplettieren die Technik.
          </p>
          <div className="spec-grid">
            {specs.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="two-col" style={{ marginTop: 72, alignItems: "center" }}>
            <div>
              <h3 className="panel-title">Grundriss</h3>
              <p className="body-text">
                Saal, Foyer und Garten liegen im Erdgeschoss auf einer Achse. Den Grundriss können Sie in voller Größe
                öffnen.
              </p>
              <a className="btn btn--outline-dark" href="/Images/Haus/grundriss.webp" target="_blank" rel="noopener" style={{ marginTop: 24 }}>
                Grundriss öffnen
              </a>
            </div>
            <Figure src="/Images/Haus/grundriss.webp" alt="Grundriss des Hauses Max-Brauer-Allee 24" width={1600} height={976} />
          </div>
        </div>
      </section>

      {/* Konzerte */}
      <section id="konzerte" style={sectionStyle(tokens.color.deep)}>
        <div className="page-width two-col" style={{ alignItems: "center" }}>
          <div>
            <Kicker light>Konzerte im Haus</Kicker>
            <H2 light>
              Ein Spiegel der <Accent>Arbeit der Akademie</Accent>
            </H2>
            <p className="body-text" style={{ color: "rgba(255,255,255,0.75)" }}>
              Die Konzerte im Haus sind ein Forum für Freunde und Interessierte. Es treten überwiegend Musikerinnen und
              Musiker auf, die mit der Akademie verbunden sind: Dozenten und Gastdozenten, Studierende und Ehemalige, die
              ihre Laufbahn außerhalb der Akademie fortsetzen.
            </p>
            <p className="body-text" style={{ color: "rgba(255,255,255,0.75)" }}>
              Die Meisterkurse, etwa in Violine oder Klavier, werden stets durch ein Konzert der Teilnehmenden am Ende der
              intensiven musikalischen Arbeit abgerundet.
            </p>
            <Link className="btn btn--primary" href="/veranstaltungen" style={{ marginTop: 32 }}>
              Zum Veranstaltungskalender
            </Link>
          </div>
          <Figure src="/Images/Haus/saal-konzert.webp" alt="Der bestuhlte Saal mit Flügel vor einem Konzert" width={990} height={578} />
        </div>
      </section>

      {/* Anfahrt */}
      <section id="anfahrt" style={sectionStyle(tokens.color.warmWhite)}>
        <div className="page-width two-col">
          <div>
            <Kicker>Anfahrt</Kicker>
            <H2>
              Zentral <Accent>in Altona</Accent>
            </H2>
            <p className="body-text">
              Das Haus liegt zentral und verkehrsgünstig in Hamburg-Altona, in Sichtweite von Altonaer Rathaus und Theater.
            </p>
            <a
              className="btn btn--outline-dark"
              href="https://www.google.com/maps/search/?api=1&query=Max-Brauer-Allee+24+22765+Hamburg"
              target="_blank"
              rel="noopener noreferrer"
              style={{ marginTop: 32 }}
            >
              In Google Maps öffnen
            </a>
          </div>
          <div className="info-panel">
            <dl className="detail-list">
              <dt>Adresse</dt>
              <dd>
                {contact.street}
                <br />
                {contact.postalCode} {contact.city}
              </dd>
              <dt>Bahn</dt>
              <dd>5 Gehminuten vom Bahnhof Altona (Fernbahn, Regionalbahn, S-Bahn, Bus)</dd>
              <dt>Bus</dt>
              <dd>Haltestelle „Altonaer Rathaus“, Linien 36, 112, 115</dd>
              <dt>Parken</dt>
              <dd>Parkhäuser Bahnhof Altona und Mercado</dd>
              <dt>Telefon</dt>
              <dd>
                <a href={contact.phoneHref}>{contact.phone}</a>
              </dd>
            </dl>
          </div>
        </div>
      </section>

      <ClosingCta
        title={
          <>
            Räume <Accent>mieten</Accent>
          </>
        }
        text="Saal, Foyer und Seminarräume stehen für Konzerte, Seminare, Empfänge und Feiern zur Verfügung. Mit Ihrer Miete unterstützen Sie die Arbeit der Akademie. Preise nach Vereinbarung."
      >
        <ContactButton className="btn btn--primary" topic="Mietanfrage" title="Räume mieten">
          Mietanfrage senden
        </ContactButton>
        <Link className="btn btn--outline" href="/raeume">
          Räume im Überblick
        </Link>
      </ClosingCta>

      <Footer />
    </>
  );
}
