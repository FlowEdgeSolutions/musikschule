import type { Metadata } from "next";
import Image from "next/image";
import type { PropsWithChildren } from "react";
import { contact } from "@/components/schnittke/contact";
import { ContactButton } from "@/components/schnittke/ContactButton";
import { Footer } from "@/components/schnittke/Footer";
import { Header } from "@/components/schnittke/Header";
import { SiteStyles } from "@/components/schnittke/SiteStyles";
import { teachers } from "@/components/schnittke/teachers";
import { fonts, tokens } from "@/components/schnittke/theme";

export const metadata: Metadata = {
  title: "Die Akademie",
  description:
    "Studium in Gesang und Instrumentalspiel mit individuellem Studienplan, Dozentinnen und Dozenten, Leitung und Geschichte der Alfred Schnittke Akademie International in Hamburg-Altona.",
  alternates: { canonical: "/akademie" },
};

// Texte übernommen von der bisherigen Website (Seiten Akademie, Ausbildung,
// Studienaufbau, Leitung, Geschichte). Vor dem Veröffentlichen prüfen lassen.

const goals = [
  "Staatlich anerkannter Gesangspädagoge",
  "Staatlich anerkannter Instrumentalpädagoge",
  "Opern-, Oratorien-, Liedsänger, Performancekünstler",
  "Orchester- und Kammermusiker",
];

const minorSubjects = [
  "Korrepetition",
  "Musikgeschichte",
  "Tonsatz",
  "Sprachlehre",
  "Phänomenologie",
  "Historische Aufführungspraxis",
  "Historischer Tanz",
  "Bühnenpräsenz",
  "Körperschulung",
  "Phonetik",
  "Anatomie",
  "Projektmanagement",
];

const years = [
  { year: "1. Jahr", text: "Praktischer Einstieg, Orientierung, Projekt" },
  { year: "2. Jahr", text: "Projekt, Projekthelfer für das 4. Jahr" },
  { year: "3. Jahr", text: "Konzertreise, Diplomhelfer" },
  { year: "4. Jahr", text: "Diplomprojekt, Einstiegshelfer" },
  { year: "5. Jahr", text: "Bewerbungsprojekt" },
];

const leaders = [
  {
    name: "Olga Gorodkova",
    quote: "Wir sind Wegbegleiter für jeden Studenten, der seinen eigenen Weg und sein wahres Wesen finden will.",
    text: "Olga Gorodkova wächst in Moskau auf. Schon früh beginnt sie zu singen und findet Gefallen daran. 2003 schließt sie ihr Gesangs- und Pädagogikstudium ab und kehrt nach Moskau zurück, wo sie das Gelernte im Theater und an verschiedenen Ausbildungsstätten umsetzt. Seit 2015 unterrichtet sie an der Akademie.",
  },
  {
    name: "Yuriy Pidgorny",
    quote: "Dabei steht die individuelle Potentialentfaltung, die letztlich jeder Mensch braucht, im Vordergrund. Und hier ist das möglich!",
    text: "Yuriy Pidgorny zieht 1998 von seinem Heimatort Krim nach Hamburg, um sein BWL-Studium fortzusetzen. Nach dem Tod von Holger Lampson übernimmt er einen Großteil der Verwaltungstätigkeiten und erarbeitet Schritt für Schritt ein finanzielles Fundament der Akademie.",
  },
];

const Kicker = ({ children, light = false }: PropsWithChildren<{ light?: boolean }>) => (
  <>
    <div className="gold-line" style={{ marginBottom: 20 }} />
    <p
      style={{
        fontFamily: fonts.body,
        fontSize: 12,
        letterSpacing: 3.5,
        textTransform: "uppercase",
        color: light ? tokens.color.mist : "rgba(0,0,0,0.55)",
        marginBottom: 12,
      }}
    >
      {children}
    </p>
  </>
);

const H2 = ({ children, light = false }: PropsWithChildren<{ light?: boolean }>) => (
  <h2
    style={{
      fontFamily: fonts.display,
      fontSize: "clamp(28px, 3.5vw, 42px)",
      fontWeight: 500,
      lineHeight: 1.15,
      color: light ? tokens.color.warmWhite : tokens.color.ink,
      marginBottom: 24,
    }}
  >
    {children}
  </h2>
);

const section = (background: string) => ({ background, padding: "96px 8%" });

export default function AkademiePage() {
  return (
    <>
      <SiteStyles />
      <Header />

      {/* Kopf */}
      <div style={{ background: tokens.color.ink, padding: "170px 8% 80px" }}>
        <div className="page-width">
          <Kicker light>Über uns</Kicker>
          <h1
            style={{
              fontFamily: fonts.display,
              fontSize: "clamp(38px, 6vw, 72px)",
              fontWeight: 500,
              color: tokens.color.warmWhite,
              lineHeight: 1.05,
            }}
          >
            Die <span style={{ fontStyle: "italic", color: tokens.color.gold }}>Akademie</span>
          </h1>
          <p className="lead-text" style={{ color: "rgba(255,255,255,0.78)", marginTop: 28, maxWidth: 720 }}>
            Die Alfred Schnittke Akademie International (ASAI) ist eine in Hamburg-Altona ansässige private
            Musikakademie. Werk und Mission Alfred Schnittkes stehen für ein Studium mit Schwerpunkt Zeitgenössischer
            Musik, moderner Pädagogik und stringenten Anforderungen.
          </p>
        </div>
      </div>

      {/* Studium */}
      <section id="studium" style={section(tokens.color.warmWhite)}>
        <div className="page-width two-col">
          <div>
            <Kicker>Studium</Kicker>
            <H2>
              Ausbildung mit <span style={{ fontStyle: "italic", color: tokens.color.gold }}>individuellem Studienplan</span>
            </H2>
            <p className="body-text">
              Hier beginnt das Musiker-Berufsleben mit dem Studienbeginn. Mit ihrer studentischen Selbstorganisation hebt
              sich der Studiengang an der ASAI von anderen bekannten Akademien ab. Alle Fächer werden unmittelbar an
              aktuellen Projekten abgeleitet. Überwiegend genießen die Studenten Einzelunterricht.
            </p>
            <p className="body-text">
              Der auf die Studenten zugeschnittene Einzelunterricht und kleine Studiengruppen ermöglichen eine persönliche
              und intensive Ausbildung, die die Studierenden optimal auf die fachlichen und konzeptionellen beruflichen
              Herausforderungen vorbereitet.
            </p>
            <p className="body-text">
              Die Ausbildung ist von der Kulturbehörde Hamburg anerkannt. Das umschließt auch die Förderung durch das
              BAföG. Die Ausbildungsdauer kann individuell gestaltet werden, in der Regel wird von fünf Jahren
              ausgegangen.
            </p>
          </div>

          <div className="info-panel">
            <h3 className="panel-title">Studienziele</h3>
            <ul className="check-list">
              {goals.map((goal) => (
                <li key={goal}>{goal}</li>
              ))}
            </ul>
            <h3 className="panel-title" style={{ marginTop: 32 }}>
              Ergänzende Nebenfächer
            </h3>
            <div className="chip-list">
              {minorSubjects.map((subject) => (
                <span key={subject}>{subject}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="page-width" style={{ marginTop: 72 }}>
          <h3 className="panel-title">Studienaufbau</h3>
          <p className="body-text" style={{ maxWidth: 720 }}>
            Jeder Student arbeitet mit einem Mentor zusammen. Das Studienjahr geht von Projekten aus, alle Lehrinhalte
            werden von den Projekten abgeleitet.
          </p>
          <ol className="year-steps">
            {years.map((step) => (
              <li key={step.year}>
                <span>{step.year}</span>
                {step.text}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Dozenten */}
      <section id="dozenten" style={section(tokens.color.parchment)}>
        <div className="page-width">
          <Kicker>Lehrende</Kicker>
          <H2>
            Dozentinnen <span style={{ fontStyle: "italic", color: tokens.color.gold }}>und Dozenten</span>
          </H2>
          <div className="teacher-grid">
            {teachers.map((teacher) => (
              <article key={teacher.name} className="teacher-card">
                <Image src={teacher.photo} alt={teacher.name} width={112} height={112} className="teacher-card__photo" />
                <div>
                  <h3>{teacher.name}</h3>
                  <p className="teacher-card__subject">{teacher.subject}</p>
                  <p className="teacher-card__bio">{teacher.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Leitung */}
      <section id="leitung" style={section(tokens.color.deep)}>
        <div className="page-width">
          <Kicker light>Leitung</Kicker>
          <H2 light>
            Die Menschen <span style={{ fontStyle: "italic", color: tokens.color.gold }}>hinter der Akademie</span>
          </H2>
          <div className="two-col">
            {leaders.map((leader) => (
              <div key={leader.name}>
                <h3 style={{ fontFamily: fonts.display, fontSize: 26, fontWeight: 500, color: tokens.color.warmWhite }}>
                  {leader.name}
                </h3>
                <blockquote className="quote">„{leader.quote}“</blockquote>
                <p className="body-text" style={{ color: "rgba(255,255,255,0.75)" }}>
                  {leader.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Geschichte */}
      <section id="geschichte" style={section(tokens.color.warmWhite)}>
        <div className="page-width two-col">
          <div>
            <Kicker>Geschichte</Kicker>
            <H2>
              Ein Haus für das Werk <span style={{ fontStyle: "italic", color: tokens.color.gold }}>Alfred Schnittkes</span>
            </H2>
            <p className="body-text">
              Alfred Schnittke gehört neben Gubaidulina, Schostakowitsch und Strawinsky zu den bedeutendsten russischen
              Komponisten. Bis zu seinem Tod im Jahre 1998 lebte, arbeitete und wirkte er in seiner Wahlheimat Hamburg.
            </p>
            <p className="body-text">
              Holger Lampson (1951–2014) war der Gründer, Leiter und Ideengeber der Akademie. Er war zentraler
              Mitbegründer des Musikseminars Hamburg im Jahre 1986, dem Vorläufer der ASAI. Seit dem Umzug des
              Musikseminars in die Max-Brauer-Allee 24 im Jahre 2002 stand ihm der optimale Rahmen für ein anspruchsvolles
              Konzertleben zur Verfügung.
            </p>
            <p className="body-text">
              Um das Werk und die kulturellen Impulse Schnittkes für Musikstudenten und junge Berufsmusiker in seiner
              Vielfalt aufzuschließen, gründete Holger Lampson zusammen mit Uwe Harries im Jahre 2009 die Alfred Schnittke
              Akademie International.
            </p>
          </div>
          <blockquote className="quote quote--large">
            „Schaff ein Haus als Heimat für ein gewaltiges Lebenswerk, und lass junge Leute die Kunst eines der führenden
            Komponisten der 2. Hälfte des 20. Jahrhunderts aufgreifen, sich daran entwickeln und sie lebendig
            repräsentieren.“
            <footer>Holger Lampson über seine Intention zur Gründung der Akademie</footer>
          </blockquote>
        </div>
      </section>

      {/* Kontakt */}
      <section style={{ ...section(tokens.color.ink), textAlign: "center" }}>
        <div className="page-width" style={{ maxWidth: 680 }}>
          <H2 light>
            Interesse an einem <span style={{ fontStyle: "italic", color: tokens.color.gold }}>Studium?</span>
          </H2>
          <p className="body-text" style={{ color: "rgba(255,255,255,0.75)", marginBottom: 32 }}>
            Wir beraten Sie gern persönlich zu Studium, Aufnahme und Meisterkursen.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <ContactButton className="btn btn--primary" topic="Studium" title="Anfrage zum Studium">
              Anfrage senden
            </ContactButton>
            <a className="btn btn--outline" href={contact.phoneHref}>
              {contact.phone}
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
