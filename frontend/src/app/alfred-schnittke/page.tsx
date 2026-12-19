import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/schnittke/Footer";
import { Header } from "@/components/schnittke/Header";
import { Accent, ClosingCta, Figure, H2, Kicker, PageHero, sectionStyle } from "@/components/schnittke/page-parts";
import { SiteStyles } from "@/components/schnittke/SiteStyles";
import { tokens } from "@/components/schnittke/theme";

export const metadata: Metadata = {
  title: "Alfred Schnittke",
  description:
    "Leben und Werk Alfred Schnittkes (1934–1998), Meister der Polystilistik: Biografie, Auszeichnungen, Werkliste und die Deutsche Alfred-Schnittke-Gesellschaft.",
  alternates: { canonical: "/alfred-schnittke" },
};

// Texte übernommen von der bisherigen Website (Seiten „Alfred Schnittke“, „Werkliste“,
// „Deutsche Alfred-Schnittke-Gesellschaft“); nur Tippfehler korrigiert.

const biography: { title: string; paragraphs: string[] }[] = [
  {
    title: "Die Anfänge",
    paragraphs: [
      "Alfred Garievich Schnittke wurde am 24. November 1934 in Engels, der Hauptstadt der damaligen Wolgadeutschen Republik, als Sohn des aus Frankfurt am Main stammenden Journalisten Harry Schnittke und der Deutschlehrerin Maria Vogel, geboren.",
      "Seine musikalische Ausbildung begann 1946 in Wien, wo sein Vater für zwei Jahre bei der deutschen Zeitung der sowjetischen Besatzungsmacht arbeitete. Er erhielt Klavierunterricht und unternahm bereits in diesen jungen Jahren erste Kompositionsversuche. In Moskau absolvierte er dann eine Ausbildung als Chordirigent. Ab 1953 studierte er am Moskauer Konservatorium Komposition und Kontrapunkt (bei Jewgeni Golubew) sowie Instrumentation (bei Nikolai Rakow). Maßgeblich wurde Schnittkes Schaffen in dieser Zeit von dem in Moskau lebenden Webern-Schüler Philipp Herschkowitsch inspiriert.",
      "Mitte der fünfziger Jahre begann Schnittkes erste fruchtbare Schaffensperiode, die zwar deutlich von Schostakowitsch beeinflusst war, jedoch bereits die Handschrift des späteren Meisters selbst trug. 1958 bis 1961 schrieb er als Diplomarbeit das Oratorium „Nagasaki“, das wegen seiner expressionistischen und modernistischen Haltung scharf kritisiert wurde.",
    ],
  },
  {
    title: "Das musikalische Werk",
    paragraphs: [
      "Nach seinem Studium war er, für ein geringes Stundenhonorar, als Lehrer für Instrumentation am Moskauer Konservatorium tätig. Seit dieser Zeit veröffentlichte er zahlreiche musiktheoretische Arbeiten und wurde auch erstmals als Filmkomponist tätig; damals vorrangig, um seinen Lebensunterhalt zu sichern. Nach seiner Lehrtätigkeit am Konservatorium begann für Schnittke die freie Schaffensphase, die in einem Land kultureller Unfreiheit starken Belastungen ausgesetzt war.",
      "Auf der Suche nach seiner kompositorischen Identität schrieb Schnittke zunächst viel szenische Musik. Schon damals verstand er sich als Gratwanderer zwischen Ost und West und ließ sowohl die russischen Leitfiguren wie Strawinsky, Prokofjew und Schostakowitsch als auch die westlichen Komponisten wie Mozart, Mahler, Webern und Zimmermann in gleich starker Beziehung in seine Werke einfließen.",
      "Wegweisend war 1968 die zweite Violinsonate „quasi una sonata“, mit der er „den bereits überfüllten Zug verlassen“ und von der Zwölftönigkeit zur Polystilistik fand – einem Verfahren, bei dem heterogene Materialien und Stile, Tonales und Atonales, Vergangenes und Gegenwärtiges, Vertrautes und Verfremdetes einander durchdringen und in einen neuen Zusammenhang gebracht werden. Dies ermöglichte, durch bewusste Anspielung der Stilunterschiede, eine fast schon verloren geglaubte musikalische Räumlichkeit neu zu entwickeln und wiederum zu einer dynamischen Formgestaltung zu kommen, die im Laufe der stürmischen Avantgarde-Periode unmöglich geworden war. Alfred Schnittke selbst sagte über seine erste polystilistische Komposition, sie sei ein Bericht über die Unmöglichkeit der Sonate in Form einer Sonate.",
      "Schnittkes 1. Sinfonie (1972–74) definiert einen weiteren Meilenstein in seinem kompositorischen Schaffen. Das von ihm selbst als „Un-Sinfonie“ betitelte Werk behandelt die Suche nach einer zeitgemäßen sinfonischen Form des 20. Jahrhunderts. Traditionelle Formen und Stile, wie amerikanische Marschmusik oder Jazz, finden sich in Schnittkes sinfonischer Apokalypse ebenso wieder wie gestische und theatralische Elemente. Im Westen als „gewaltiges Stück von ungeheuerlicher Dimension“ wahrgenommen, wurde die Uraufführung in Moskau verboten. Der russische Dirigent Gennadi Roshdestwenski wagte jedoch eine sensationelle Aufführung in der Provinzstadt Gorki.",
      "Erste Aufmerksamkeit im Westen erregten Schnittkes Werke schon 1966 bei den Tagen für Neue Musik in Donaueschingen. Sie fanden seitdem ihren Weg in die Programme nicht nur aller wichtigen Festivals für neue Musik, sondern etablierten sich ganz allgemein als „Klassiker“ im internationalen Musikleben. Als 1972 alle Anträge auf Teilnahme Schnittkes an einer Konzertreise des Litauischen Kammerorchesters mit Gidon Kremer und Tatjana Grindenko in die Bundesrepublik und nach Österreich abgelehnt wurden, führte ihn Gidon Kremer kurzerhand als Pianisten des Orchesters – so konnte Schnittke seine erste Reise in den Westen antreten. Die erste Aufführung seines 1. Concerto grosso auf dieser Reise wurde zur Initialzündung für seine Bekanntheit im Westen.",
      "Schnittkes Beziehung zur mitteleuropäischen Herkunft seiner Eltern drückt sich besonders deutlich in seiner 3. Sinfonie aus, die Kurt Masur für das Leipziger Gewandhausorchester in Auftrag gab und 1981 – trotz sowjetischer Proteste – zur Uraufführung brachte. Zu Beginn der 90er Jahre relativierte sich Schnittkes polystilistischer Ansatz. Sein in Hamburg entstandenes Spätwerk trägt herbere, quasi abstraktere Züge, seine Partituren wurden karger und ausgedünnter.",
    ],
  },
  {
    title: "Schnittke und Hamburg",
    paragraphs: [
      "1989 siedelte Schnittke nach Berlin über, wo er als Fellow des Wissenschaftskollegs und als Composer-in-Residence des Berliner Philharmonischen Orchesters arbeitete. 1990 zog er mit seiner Frau Irina und seinem Sohn Andrej nach Hamburg und nahm die deutsche Staatsangehörigkeit an. In der Hansestadt, seit langem Anziehungspunkt für russische Musiker, und bei langjährigen Freunden und Weggefährten – darunter seine Verleger Hans Sikorski und Jürgen Köchel – fand er eine neue Heimat für sein musikalisches Schaffen. Von 1989 bis 1994 leitete er eine Kompositionsklasse an der Hamburger Musikhochschule; die Fürsprache seines Freundes, des Geigers Mark Lubotsky, war für diese Berufung ausschlaggebend.",
      "Sein Wirken befruchtete die Hamburger und die deutsche Kulturwelt: Bereits 1989 kam das Ballett „Peer Gynt“ als Auftragswerk der Hamburgischen Staatsoper für John Neumeier zur Uraufführung. In seiner Zeit in Hamburg komponierte Schnittke 26 seiner wichtigsten Werke, darunter die Oper „Leben mit einem Idioten“ nach einem Libretto von Viktor Jerofejew, die 1992 in Amsterdam uraufgeführt und zu einem großen Erfolg wurde. Im selben Jahr wurde Schnittke mit dem Bach-Preis der Freien und Hansestadt Hamburg ausgezeichnet.",
      "Bereits 1985 erlitt Schnittke einen Schlaganfall. Dieser setzte in ihm nochmals ungeheure Schaffenskräfte frei: Gut die Hälfte seiner wichtigsten Werke entstand in den 13 ihm noch verbleibenden Jahren, in denen ihn drei weitere Schlaganfälle immer wieder an der Arbeit hinderten. 1997 schrieb er – schon halbseitig gelähmt – die Partitur seiner 9. Sinfonie als Rechtshänder mit der linken Hand.",
      "Alfred Schnittke starb im Alter von 63 Jahren am 3. August 1998 in Hamburg und wurde mit einem Staatsbegräbnis auf dem Moskauer Nowodewitschi-Friedhof beigesetzt. Zum Gedenken an den großen zeitgenössischen Komponisten wurde 2009 die Alfred Schnittke Akademie International in Hamburg-Altona gegründet, die es sich zur Aufgabe gemacht hat, junge Künstler musikalisch aus- und weiterzubilden und so den visionären Geist Schnittkes lebendig zu halten.",
    ],
  },
];

const honours: [string, string][] = [
  ["1980", "Gastprofessur an der Wiener Hochschule für Musik und Darstellende Kunst"],
  ["1981", "Mitgliedschaft in der Akademie der Künste (West-Berlin)"],
  ["1986", "Staatspreis der Russischen Sozialistischen Föderativen Sowjetrepublik"],
  ["1986", "Mitgliedschaft in der Bayerischen Akademie der Schönen Künste, München"],
  ["1987", "Mitgliedschaft in der Königlichen Schwedischen Musikakademie, Stockholm"],
  ["1989", "Russischer Filmpreis „Nika“"],
  ["1989", "Ehrenmitgliedschaft in der Freien Akademie der Künste Hamburg"],
  ["1989", "Professur an der Hamburger Musikhochschule"],
  ["1991", "Österreichischer Staatspreis"],
  ["1992", "Praemium Imperiale, Tokio"],
  ["1992", "Bach-Preis der Freien und Hansestadt Hamburg"],
  ["1993", "Russischer Kulturpreis"],
  ["1993", "Ehrenmitgliedschaft in der Royal Academy of Music, London"],
  ["1994", "Großes Bundesverdienstkreuz mit Stern"],
  ["1994", "Österreichisches Ehrenzeichen für Wissenschaft und Kunst"],
  ["1994", "Ehrenplakette der Freien Akademie der Künste Hamburg"],
  ["1995", "Staatspreis der Russischen Föderation"],
  ["2005", "Preis der deutschen Schallplattenkritik"],
  ["2006", "Preis der deutschen Schallplattenkritik"],
];

const works: { title: string; items: string[] }[] = [
  { title: "Opern", items: ["Leben mit einem Idioten (Libretto: Viktor Jerofejew)", "Gesualdo (Libretto: Richard Bletschacher)", "Historia von D. Johann Fausten"] },
  { title: "Ballett", items: ["Peer Gynt"] },
  {
    title: "Sinfonien und Orchesterwerke",
    items: [
      "0. Sinfonie (1956–57)",
      "1. Sinfonie (1972–74)",
      "2. Sinfonie „St. Florian“ (1979/80)",
      "3. Sinfonie (1981)",
      "4. Sinfonie (1984) für Countertenor, Tenor, Kammerchor und Kammerorchester",
      "5. Sinfonie (1988) = 4. Concerto grosso",
      "6. Sinfonie (1992)",
      "7. Sinfonie (1993)",
      "8. Sinfonie (1994)",
      "9. Sinfonie (1996–97), Rekonstruktion von Alexander Raskatov, UA 2007 in Dresden",
      "Vier Aphorismen für Orchester",
      "Pianissimo für großes Orchester",
      "(K)ein Sommernachtstraum",
      "For Liverpool (1994)",
    ],
  },
  { title: "Concerti grossi", items: ["6 Concerti grossi (Nr. 4 = 5. Sinfonie)"] },
  {
    title: "Solokonzerte",
    items: [
      "4 Violinkonzerte",
      "2 Violakonzerte (1985 und 1996/97)",
      "2 Cellokonzerte",
      "Poème für Klavier und Orchester (1953)",
      "Konzert für Klavier und Orchester (1960)",
      "Musik für Klavier und Kammerorchester (1964)",
      "Konzert für Klavier und Streicher (1979)",
      "Konzert für Klavier vierhändig und Kammerorchester (1988)",
    ],
  },
  {
    title: "Chormusik",
    items: [
      "Kantate „Lieder von Krieg und Frieden“ (1960)",
      "Requiem, Bühnenmusik zu Schillers „Don Karlos“ (1974/75)",
      "Konzert für Chor (1984/85), Text: Gregor von Narek",
      "12 Bußpsalmen (1988)",
    ],
  },
  {
    title: "Kammermusik",
    items: [
      "3 Klaviersonaten",
      "3 Violinsonaten",
      "3 Violoncellosonaten",
      "A Paganini für Violine solo (1983)",
      "Streichtrio (1985)",
      "Klaviertrio",
      "Klavierquintett",
      "Suite im alten Stil",
      "4 Streichquartette",
    ],
  },
  {
    title: "Filmmusik (Auswahl)",
    items: [
      "Die Kommissarin (Regie: Alexander Askoldow)",
      "Die Geschichte eines unbekannten Schauspielers",
      "Die letzten Tage von St. Petersburg",
      "Agonie",
      "Clowns und Kinder",
      "Der Meister und Margarita (Regie: Yuri Kara, 1993)",
    ],
  },
];

const literature = [
  "Jürgen Köchel: Schnittke, Alfred. In: Neue Deutsche Biographie, Band 23, Berlin 2007, S. 328–330.",
  "Alexander Ivashkin: Alfred Schnittke. London 1996.",
  "Alexander Ivashkin: A Schnittke Reader. Bloomington und Indianapolis 2002.",
  "Jürgen Köchel (Hrsg.): Alfred Schnittke zum 60. Geburtstag. Eine Festschrift. Hamburg 1994.",
  "Maria Kostakeva: Im Strom der Zeiten und der Welten. Das Spätwerk von Alfred Schnittke. Saarbrücken 2005.",
  "Alfred Schnittke: Über das Leben und die Musik. Gespräche mit Alexander Iwaschkin. München und Düsseldorf 1998.",
];

const societyGoals = [
  "Veranstaltung von Konzerten, Festivals und Symposien",
  "Förderung der wissenschaftlichen Schnittke-Forschung",
  "Förderung der authentischen Aufführungspraxis seiner Werke",
  "Herausgabe von Literatur über Alfred Schnittke in deutscher Sprache",
  "Einrichtung einer Schnittke-Bibliothek",
  "Förderung des Verständnisses seiner Bedeutung für die internationale, insbesondere die russische und deutsche Kultur",
];

const societyBoard = [
  "Prof. Elmar Lampson",
  "Irina Schnittke",
  "Irene Überwolf",
  "Prof. Michail Bialik",
  "Prof. Anatoli Konotop",
  "Prof. Dr. Reinhard Flender",
  "Prof. Dr. Jörg Ostermeier",
  "Prof. Dr. Wolf Schmid",
  "Dr. Christian Storch",
  "Georg Borchardt",
];

export default function AlfredSchnittkePage() {
  return (
    <>
      <SiteStyles />
      <Header />

      <PageHero
        kicker="Namensgeber der Akademie · 1934–1998"
        title={
          <>
            Alfred <Accent>Schnittke</Accent>
          </>
        }
        lead="Einer der größten Komponisten der zweiten Hälfte des 20. Jahrhunderts. Vier Jahrzehnte lang prägte er mit seinen Klängen und Konzepten die europäische Musiklandschaft – als Meister der Polystilistik, Professor an der Hamburger Musikhochschule und Ehrenmitglied der Royal Academy of Music."
        image="/Images/Schnittke/kollage.webp"
        anchors={[
          { href: "#biografie", label: "Biografie" },
          { href: "#auszeichnungen", label: "Auszeichnungen" },
          { href: "#werke", label: "Werke" },
          { href: "#gesellschaft", label: "Schnittke-Gesellschaft" },
        ]}
      />

      {/* Biografie */}
      <section id="biografie" style={sectionStyle(tokens.color.warmWhite)}>
        <div className="page-width two-col">
          <div>
            <Kicker>Biografie</Kicker>
            <H2>
              Der Meister der <Accent>Polystilistik</Accent>
            </H2>
            {biography.slice(0, 1).map((part) => (
              <div key={part.title}>
                <h3 className="panel-title" style={{ marginTop: 8 }}>
                  {part.title}
                </h3>
                {part.paragraphs.map((p) => (
                  <p key={p.slice(0, 40)} className="body-text">
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gap: 40 }}>
            <Figure
              src="/Images/Schnittke/kollage.webp"
              alt="Fotocollage: Alfred Schnittke in verschiedenen Lebensphasen"
              width={980}
              height={408}
              caption="Alfred Schnittke in verschiedenen Lebensphasen"
            />
            <blockquote className="quote quote--large" style={{ marginTop: 0 }}>
              „In dieses Stück habe ich alles hereingeschrieben, was ich mal komponieren werde.“
              <footer>Alfred Schnittke über seine 1. Sinfonie</footer>
            </blockquote>
          </div>
        </div>

        <div className="page-width" style={{ marginTop: 64, maxWidth: 820 }}>
          {biography.slice(1).map((part) => (
            <div key={part.title} style={{ marginTop: 48 }}>
              <h3 className="panel-title">{part.title}</h3>
              {part.paragraphs.map((p) => (
                <p key={p.slice(0, 40)} className="body-text">
                  {p}
                </p>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Auszeichnungen */}
      <section id="auszeichnungen" style={sectionStyle(tokens.color.deep)}>
        <div className="page-width two-col">
          <div>
            <Kicker light>Ehrungen</Kicker>
            <H2 light>
              Mitgliedschaften <Accent>und Auszeichnungen</Accent>
            </H2>
            <p className="body-text" style={{ color: "rgba(255,255,255,0.75)" }}>
              Nur wenigen Komponisten war es gegeben, bereits zu Lebzeiten nahezu in allen Teilen der Welt begeisterte
              Akzeptanz bei Kritik und Publikum zu finden. Ebenso einmalig sind die bedeutenden Ehrungen, mit denen
              Alfred Schnittke ausgezeichnet wurde – darunter die Mitgliedschaft in der American Academy of Arts and
              Letters, New York.
            </p>
          </div>
          <ol className="timeline">
            {honours.map(([year, text]) => (
              <li key={`${year}-${text}`}>
                <strong>{year}</strong> {text}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Werke */}
      <section id="werke" style={sectionStyle(tokens.color.parchment)}>
        <div className="page-width">
          <div className="two-col" style={{ alignItems: "end", marginBottom: 56 }}>
            <div>
              <Kicker>Werkliste</Kicker>
              <H2>
                Die <Accent>Kompositionen</Accent>
              </H2>
              <p className="body-text">
                Eine Auswahl aus dem umfangreichen Œuvre – von der Oper über neun Sinfonien und zahlreiche Solokonzerte
                bis zur Kammer- und Filmmusik.
              </p>
            </div>
            <Figure src="/Images/Schnittke/manuskript.webp" alt="Notenmanuskript von Alfred Schnittke" width={980} height={408} />
          </div>
          <div className="work-grid">
            {works.map((group) => (
              <div key={group.title} className="work-group">
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 40, maxWidth: 820 }}>
            <h3 className="panel-title">Literatur (Auswahl)</h3>
            <ul className="check-list" style={{ display: "grid", gap: 8 }}>
              {literature.map((entry) => (
                <li key={entry}>{entry}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Gesellschaft */}
      <section id="gesellschaft" style={sectionStyle(tokens.color.warmWhite)}>
        <div className="page-width two-col">
          <div>
            <Kicker>Partner</Kicker>
            <H2>
              Deutsche Alfred-Schnittke-<Accent>Gesellschaft</Accent>
            </H2>
            <p className="body-text">
              Die Deutsche Alfred-Schnittke-Gesellschaft e.V. wurde 2007 gegründet, um der Beschäftigung mit Leben und
              Werk Alfred Schnittkes ein öffentliches Zentrum zu schaffen. Sie pflegt sein Werk in Konzerten, Symposien
              und Studienveranstaltungen und möchte es in seiner ganzen Vielfalt für eine weit gefächerte Hörerschaft
              aufschließen.
            </p>
            <p className="body-text">
              Dabei steht die Aktualität seines Œuvres im Mittelpunkt: Sein philosophisch und kulturell tiefgreifendes
              Gedankengut, das sich außer im kompositorischen Schaffen auch in zahlreichen Schriften und Interviews
              manifestiert, weist weit über seine Epoche hinaus und kann für junge Musiker auch in Zukunft richtungweisend
              sein.
            </p>
            <p className="body-text">
              Deshalb arbeitet die Gesellschaft eng mit der Alfred Schnittke Akademie und dem Sikorski Verlag in Hamburg,
              dem Schnittke-Zentrum in Moskau und dem Schnittke-Archiv in London zusammen. Sie ist dem Schnittke-Zentrum
              in Saratow und dem Schostakowitsch-Zentrum in Paris freundschaftlich verbunden.
            </p>
            <p className="body-text">
              Mitglieder können bei entsprechender Qualifikation an der Umsetzung der Ziele mitwirken – etwa in der
              Veranstaltungsorganisation, bei Übersetzungen oder der Herausgabe von Büchern. Die Mitgliedschaft
              beinhaltet die kostenlose Teilnahme an allen Konzerten und Studienabenden sowie Vergünstigungen beim Bezug
              der Publikationen.
            </p>
          </div>
          <div className="info-panel">
            <Image
              src="/Images/Schnittke/dasg-logo.webp"
              alt="Logo der Deutschen Alfred-Schnittke-Gesellschaft"
              width={500}
              height={391}
              style={{ width: 180, height: "auto", marginBottom: 28 }}
            />
            <h3 className="panel-title">Ziele</h3>
            <ul className="check-list">
              {societyGoals.map((goal) => (
                <li key={goal}>{goal}</li>
              ))}
            </ul>
            <h3 className="panel-title" style={{ marginTop: 32 }}>
              Präsidium
            </h3>
            <ul className="name-list">
              {societyBoard.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <ClosingCta
        title={
          <>
            Schnittkes Geist <Accent>lebendig halten</Accent>
          </>
        }
        text="Die Akademie bildet junge Musikerinnen und Musiker im Sinne Alfred Schnittkes aus – mit Schwerpunkt auf zeitgenössischer Musik."
      >
        <Link className="btn btn--primary" href="/akademie">
          Die Akademie
        </Link>
        <Link className="btn btn--outline" href="/#veranstaltungen">
          Veranstaltungen
        </Link>
      </ClosingCta>

      <Footer />
    </>
  );
}
