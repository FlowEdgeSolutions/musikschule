import type { Metadata } from "next";
import Image from "next/image";
import { Footer } from "@/components/schnittke/Footer";
import { Header } from "@/components/schnittke/Header";
import { Accent, ClosingCta, H2, Kicker, PageHero, sectionStyle } from "@/components/schnittke/page-parts";
import { SiteStyles } from "@/components/schnittke/SiteStyles";
import { tokens } from "@/components/schnittke/theme";

export const metadata: Metadata = {
  title: "Fördern und Unterstützen",
  description:
    "Förderverein Alfred Schnittke Akademie e.V., Studienfonds Mittel & Wege und die Stiftungen und Sponsoren, die die Akademie unterstützen.",
  alternates: { canonical: "/foerdern" },
};

// Texte übernommen von der bisherigen Website (Seiten „Förderung und Partnerschaften“,
// „Förderverein“ – Stand 11/2024 –, „Studienfonds Mittel & Wege“ und „Stiftungen und Sponsoren“ – Stand 2017).
// Kontaktdaten des Studienfonds und die Förderer-Liste vor Veröffentlichung bestätigen lassen.

const foerdervereinEmail = "foerderverein@schnittke-akademie.de";

const board = ["Uwe Harries (geschäftsführend)", "Olga Gorodkova", "Dr. Ulrich Lamparter", "Dr. Achim Albrecht"];

const sponsors = [
  "GLS Treuhand, Bochum",
  "Evidenz Stiftung, Arlesheim",
  "Gemeinnützige Treuhandstelle Hamburg",
  "Stiftung Edith Maryon, Basel",
  "Klaus Grathenau Stiftung, Hamburg",
  "Walter und Adeline Ostheimer Stiftung",
  "Hauser Stiftung, Stuttgart",
  "IONA Stichting, Amsterdam",
  "Hamburgische Kulturstiftung",
  "Hamburger Sparkasse",
  "Bezirksamt Hamburg-Altona",
  "Bezirksamt Hamburg-Nord",
  "Naturkost Nord",
];

export default function FoerdernPage() {
  return (
    <>
      <SiteStyles />
      <Header />

      <PageHero
        kicker="Förderung und Partnerschaften"
        title={
          <>
            Fördern <Accent>und Unterstützen</Accent>
          </>
        }
        lead="Die Alfred Schnittke Akademie wird von einer Reihe engagierter Persönlichkeiten aus Deutschland und Russland, von Stiftungen und Institutionen unterstützt. Hier erfahren Sie mehr über den Förderverein, die Fördermöglichkeiten für Studierende und unsere Förderer."
        image="/Images/Haus/saal-fluegel.webp"
        anchors={[
          { href: "#foerderverein", label: "Förderverein" },
          { href: "#studienfonds", label: "Studienfonds" },
          { href: "#foerderer", label: "Förderer" },
        ]}
      />

      {/* Förderverein */}
      <section id="foerderverein" style={sectionStyle(tokens.color.warmWhite)}>
        <div className="page-width two-col">
          <div>
            <Kicker>Förderverein</Kicker>
            <H2>
              Förderverein Alfred Schnittke <Accent>Akademie e.V.</Accent>
            </H2>
            <p className="body-text">
              Im Förderverein treffen sich Freunde und Förderer der Akademie. Der Verein ist gemeinnützig tätig: Er fördert
              die Akademie durch Spenden und Sachleistungen und organisiert besondere Veranstaltungen für Mitglieder,
              Förderer und Freunde.
            </p>
            <p className="body-text">
              Ein weiterer Schwerpunkt ist die Unterstützung von Studierenden – mit finanziellen Zuwendungen, Hilfe und
              Darlehen bei Visum-Angelegenheiten, Patenprogrammen und der Suche nach Wohnraum.
            </p>
            <h3 className="panel-title" style={{ marginTop: 40 }}>
              Vorstand
            </h3>
            <ul className="name-list">
              {board.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
          <div className="info-panel">
            <Image
              src="/Images/Foerderung/foerderverein-logo.webp"
              alt="Logo des Fördervereins Alfred Schnittke Akademie e.V."
              width={300}
              height={158}
              style={{ width: 200, height: "auto", marginBottom: 28 }}
            />
            <h3 className="panel-title">Spenden</h3>
            <dl className="detail-list">
              <dt>Bank</dt>
              <dd>GLS Bank</dd>
              <dt>IBAN</dt>
              <dd>DE32 4306 0967 2002 4405 00</dd>
              <dt>BIC</dt>
              <dd>GENODEM1GLS</dd>
            </dl>
            <h3 className="panel-title" style={{ marginTop: 32 }}>
              Mitglied werden
            </h3>
            <p className="body-text" style={{ fontSize: 15, marginBottom: 16 }}>
              Informationen über Beitritt, Fördermöglichkeiten und Aktivitäten erhalten Sie hier:
            </p>
            <dl className="detail-list">
              <dt>E-Mail</dt>
              <dd>
                <a href={`mailto:${foerdervereinEmail}`}>{foerdervereinEmail}</a>
              </dd>
              <dt>Telefon</dt>
              <dd>
                <a href="tel:+4917641586238">+49 176 415 86 238</a> (Uwe Harries)
              </dd>
            </dl>
          </div>
        </div>
      </section>

      {/* Studienfonds */}
      <section id="studienfonds" style={sectionStyle(tokens.color.parchment)}>
        <div className="page-width two-col">
          <div>
            <Kicker>Für Studierende</Kicker>
            <H2>
              Studienfonds <Accent>Mittel &amp; Wege</Accent>
            </H2>
            <p className="body-text">
              Der Studienfonds Mittel &amp; Wege gewährt Darlehen zur Deckung der Studienkosten an privaten, nicht von anderer
              Seite subventionierten Ausbildungsstätten.
            </p>
            <p className="body-text">
              Der Fonds wird von Studierenden verwaltet und ist eine Einrichtung der Gemeinnützigen Treuhandstelle Hamburg.
            </p>
            <p className="body-text">
              Die Ausbildung an der Akademie ist zudem von der Kulturbehörde Hamburg anerkannt und damit grundsätzlich
              BAföG-fähig.
            </p>
          </div>
          <div className="info-panel">
            <h3 className="panel-title">Anträge richten Sie an</h3>
            <dl className="detail-list">
              <dt>Anschrift</dt>
              <dd>
                Studienfonds Mittel &amp; Wege
                <br />
                Mittelweg 147
                <br />
                20148 Hamburg
              </dd>
              <dt>Telefon</dt>
              <dd>
                <a href="tel:+494055619893">+49 40 556 198 93</a>
              </dd>
              <dt>E-Mail</dt>
              <dd>
                <a href="mailto:mittel-und-wege@gmx.de">mittel-und-wege@gmx.de</a>
              </dd>
            </dl>
          </div>
        </div>
      </section>

      {/* Förderer */}
      <section id="foerderer" style={sectionStyle(tokens.color.warmWhite)}>
        <div className="page-width">
          <Kicker>Stiftungen und Sponsoren</Kicker>
          <H2>
            Wir danken <Accent>unseren Förderern</Accent>
          </H2>
          <ul className="name-list" style={{ marginTop: 32 }}>
            {sponsors.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      </section>

      <ClosingCta
        title={
          <>
            Die Akademie <Accent>unterstützen</Accent>
          </>
        }
        text="Ob Mitgliedschaft, Spende oder Patenschaft für Studierende – sprechen Sie uns gern an."
      >
        <a className="btn btn--primary" href={`mailto:${foerdervereinEmail}?subject=${encodeURIComponent("Förderverein")}`}>
          Förderverein schreiben
        </a>
        <a className="btn btn--outline" href="#foerderverein">
          Spendenkonto
        </a>
      </ClosingCta>

      <Footer />
    </>
  );
}
