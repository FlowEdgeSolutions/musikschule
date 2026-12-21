import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { contact, siteUrl } from "@/components/schnittke/contact";
import { Crumbs } from "@/components/schnittke/Crumbs";
import { EventCard } from "@/components/schnittke/EventCard";
import { EventImage } from "@/components/schnittke/EventImage";
import { EventTickets } from "@/components/schnittke/EventTickets";
import { PageShell } from "@/components/schnittke/PageShell";
import { Accent, H2, Kicker, sectionStyle } from "@/components/schnittke/page-parts";
import { RichText, plainText } from "@/components/schnittke/RichText";
import { tokens } from "@/components/schnittke/theme";
import { getPublicCmsData } from "@/lib/cms/store";
import type { CmsEvent } from "@/lib/cms/types";
import { isUpcoming, parseCmsDate } from "@/lib/dates";
import { byDate, dateWithWeekday, eventPath, findEventBySlug } from "@/lib/events";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const load = async (slug: string) => {
  const { events } = await getPublicCmsData();
  return { event: findEventBySlug(events, slug), events };
};

const summaryOf = (event: CmsEvent) =>
  plainText(event.description || event.body).replace(/\s+/g, " ").slice(0, 160) || `${event.title} am ${event.date} in der Alfred Schnittke Akademie International.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { event } = await load((await params).slug);
  if (!event) return { title: "Veranstaltung nicht gefunden" };

  const description = summaryOf(event);
  return {
    title: `${event.title}, ${event.date}`,
    description,
    alternates: { canonical: eventPath(event) },
    openGraph: { title: event.title, description, ...(event.images[0] ? { images: [event.images[0]] } : {}) },
  };
}

/** Termin-Daten für Suchmaschinen (Google zeigt sie als Veranstaltung an). */
const structuredData = (event: CmsEvent, iso: string) => {
  const time = event.time.match(/(\d{1,2})[:.](\d{2})/);
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: summaryOf(event),
    startDate: time ? `${iso}T${time[1].padStart(2, "0")}:${time[2]}` : iso,
    url: siteUrl + eventPath(event),
    ...(event.images.length ? { image: event.images.map((src) => siteUrl + src) } : {}),
    location: event.location.trim()
      ? { "@type": "Place", name: event.location, address: event.location }
      : {
          "@type": "Place",
          name: "Alfred Schnittke Akademie International",
          address: {
            "@type": "PostalAddress",
            streetAddress: contact.street,
            postalCode: contact.postalCode,
            addressLocality: contact.city,
            addressCountry: "DE",
          },
        },
    organizer: { "@type": "Organization", name: "Alfred Schnittke Akademie International", url: siteUrl },
  };
};

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  const { event, events } = await load(slug);
  if (!event) notFound();
  if (`/veranstaltungen/${slug}` !== eventPath(event)) permanentRedirect(eventPath(event));

  const iso = parseCmsDate(event.date);
  const upcoming = isUpcoming(event.date);
  const [cover, ...gallery] = event.images;
  const atHome = !event.location.trim();
  const others = events
    .filter((other) => other.id !== event.id && isUpcoming(other.date))
    .sort(byDate)
    .slice(0, 3);

  return (
    <PageShell>
      {iso ? (
        <script
          type="application/ld+json"
          // Texte stammen aus dem Admin: „<“ maskieren, damit nichts aus dem Skript ausbricht.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(event, iso)).replace(/</g, "\\u003c") }}
        />
      ) : null}

      <header className="event-hero">
        <Image src={cover ?? "/Images/Haus/saal-konzert.webp"} alt="" fill sizes="50vw" className="event-hero__backdrop" />
        <div className="event-hero__shade" />
        <div className="page-width event-hero__grid">
          <div>
            <Crumbs links={[{ href: "/veranstaltungen", label: "Veranstaltungen" }]} />
            {event.category ? <span className="event-hero__tag">{event.category}</span> : null}
            <h1 lang="de">{event.title}</h1>
            <p className="event-hero__when">
              <time dateTime={iso ?? undefined}>{dateWithWeekday(event.date)}</time>
              {event.time ? (
                <>
                  <br />
                  {event.time}
                </>
              ) : null}
            </p>
          </div>
          <div className="event-hero__image">
            <Image
              src={cover ?? "/Images/Haus/saal-konzert.webp"}
              alt={cover ? `Bild zur Veranstaltung: ${event.title}` : "Der bestuhlte Konzertsaal mit Flügel"}
              // Die echte Größe ist nicht bekannt; das CSS richtet sich nach dem Bild selbst.
              width={1200}
              height={1500}
              priority
              sizes="(max-width: 960px) 100vw, 45vw"
            />
          </div>
        </div>
      </header>

      <section className="event-body">
        <div className="page-width event-body__grid">
          <div>
            {event.body || event.description ? (
              <RichText text={event.body || event.description} />
            ) : (
              <p className="body-text">Alle Angaben zu dieser Veranstaltung finden Sie auf dem Plakat. Fragen beantworten wir gern.</p>
            )}
            {gallery.length ? (
              <div className="event-gallery">
                {gallery.map((src, index) => (
                  <a key={src} href={src} target="_blank" rel="noopener" aria-label={`Bild ${index + 2} in voller Größe öffnen`}>
                    <EventImage event={{ images: [src], title: event.title }} sizes="(max-width: 700px) 100vw, 360px" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <aside className="event-facts" aria-label="Termin und Karten">
            <dl>
              <div>
                <dt>Wann</dt>
                <dd>
                  {dateWithWeekday(event.date)}
                  {event.time ? `, ${event.time}` : ""}
                </dd>
              </div>
              <div>
                <dt>Wo</dt>
                <dd>
                  {atHome ? (
                    <>
                      Alfred Schnittke Akademie International
                      <br />
                      {contact.street}, {contact.postalCode} {contact.city}
                      <br />
                      <Link href="/haus#anfahrt">Anfahrt</Link>
                    </>
                  ) : (
                    event.location
                  )}
                </dd>
              </div>
              {event.seatsLabel ? (
                <div>
                  <dt>Eintritt</dt>
                  <dd>{event.seatsLabel.replace(/^Eintritt:?\s*/i, "")}</dd>
                </div>
              ) : null}
            </dl>
            {upcoming ? (
              <EventTickets event={event} />
            ) : (
              <p className="event-facts__past">
                Diese Veranstaltung hat schon stattgefunden. <Link href="/veranstaltungen">Zu den kommenden Terminen</Link>
              </p>
            )}
          </aside>
        </div>
      </section>

      {upcoming && atHome ? (
        <section style={sectionStyle(tokens.color.parchment)}>
          <div className="page-width event-venue">
            <div className="event-venue__image">
              <Image src="/Images/Haus/saal-garten.webp" alt="Der Saal mit Flügel und Blick in den Garten" fill sizes="(max-width: 960px) 100vw, 50vw" />
            </div>
            <div>
              <Kicker>Veranstaltungsort</Kicker>
              <H2>
                Eine Altonaer Villa <Accent>von 1902</Accent>
              </H2>
              <p className="body-text">
                Das Haus liegt fünf Gehminuten vom Bahnhof Altona. Durch das klassizistische Foyer geht es in den Saal, und von dort
                in den Garten.
              </p>
              <Link className="btn btn--outline-dark" href="/haus" style={{ marginTop: 28 }}>
                Das Haus ansehen
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {others.length ? (
        <section style={sectionStyle(tokens.color.warmWhite)}>
          <div className="page-width">
            <Kicker>Kalender</Kicker>
            <H2>
              Weitere <Accent>Termine</Accent>
            </H2>
            <div className="event-cards">
              {others.map((other) => (
                <EventCard key={other.id} event={other} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </PageShell>
  );
}
