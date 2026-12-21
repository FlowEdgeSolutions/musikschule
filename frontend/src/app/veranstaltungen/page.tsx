import type { Metadata } from "next";
import Link from "next/link";
import { contact } from "@/components/schnittke/contact";
import { EventCard } from "@/components/schnittke/EventCard";
import { PageShell } from "@/components/schnittke/PageShell";
import { Accent, ClosingCta, H2, Kicker, PageHero, sectionStyle } from "@/components/schnittke/page-parts";
import { tokens } from "@/components/schnittke/theme";
import { getPublicCmsData } from "@/lib/cms/store";
import type { CmsEvent } from "@/lib/cms/types";
import { isUpcoming, parseCmsDate } from "@/lib/dates";
import { byDate, eventPath } from "@/lib/events";

export const metadata: Metadata = {
  title: "Veranstaltungen",
  description: "Konzerte, Lesungen, Meisterkurse und Vorträge in der Alfred Schnittke Akademie International in Hamburg-Altona.",
  alternates: { canonical: "/veranstaltungen" },
};

export const dynamic = "force-dynamic";

/** So viele vergangene Termine erscheinen mit Bild, alle stehen darunter nach Jahren. */
const RECENT = 6;

export default async function EventsPage() {
  const events = (await getPublicCmsData()).events.sort(byDate);
  const upcoming = events.filter((event) => isUpcoming(event.date));
  const past = events.filter((event) => !isUpcoming(event.date)).reverse();
  const years = new Map<string, CmsEvent[]>();
  for (const event of past) {
    const year = parseCmsDate(event.date)?.slice(0, 4) ?? "";
    years.set(year, [...(years.get(year) ?? []), event]);
  }

  return (
    <PageShell>
      <PageHero
        kicker="Kalender"
        title={
          <>
            Unsere <Accent>Veranstaltungen</Accent>
          </>
        }
        lead="Konzerte, Lesungen, Meisterkurse und Vorträge in der Altonaer Stadtvilla."
        image="/Images/Haus/saal-konzert.webp"
      />

      <section style={sectionStyle(tokens.color.warmWhite)}>
        <div className="page-width">
          <Kicker>Kommende Termine</Kicker>
          <H2>
            Demnächst <Accent>bei uns</Accent>
          </H2>
          {upcoming.length ? (
            <div className="event-cards">
              {upcoming.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <p className="body-text">
              Neue Termine werden in Kürze veröffentlicht. Fragen zum Programm beantworten wir gern unter{" "}
              <a href={`mailto:${contact.email}`}>{contact.email}</a>.
            </p>
          )}
        </div>
      </section>

      {past.length ? (
        <section style={sectionStyle(tokens.color.parchment)}>
          <div className="page-width">
            <Kicker>Rückblick</Kicker>
            <H2>
              Das war <Accent>bei uns zu hören</Accent>
            </H2>
            <div className="event-cards">
              {past.slice(0, RECENT).map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
            <div className="event-years">
              {[...years].map(([year, list]) => (
                <details key={year}>
                  <summary>
                    {year} <span>{list.length === 1 ? "1 Termin" : `${list.length} Termine`}</span>
                  </summary>
                  <ul>
                    {list.map((event) => (
                      <li key={event.id}>
                        {/* Ohne prefetch: Es sind über 200 Links. */}
                        <Link href={eventPath(event)} prefetch={false}>
                          <span>{event.date}</span>
                          <span>{event.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <ClosingCta
        title={
          <>
            Selbst <Accent>veranstalten?</Accent>
          </>
        }
        text="Saal, Foyer und Seminarräume können Sie für Ihre eigene Veranstaltung mieten."
      >
        <Link className="btn btn--primary" href="/raeume">
          Räume ansehen
        </Link>
      </ClosingCta>
    </PageShell>
  );
}
