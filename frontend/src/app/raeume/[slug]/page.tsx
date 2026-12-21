import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { contact } from "@/components/schnittke/contact";
import { Crumbs } from "@/components/schnittke/Crumbs";
import { PageShell } from "@/components/schnittke/PageShell";
import { Accent, H2, Kicker, sectionStyle } from "@/components/schnittke/page-parts";
import { RentalSection } from "@/components/schnittke/RentalSection";
import { RoomCards } from "@/components/schnittke/RoomCards";
import { roomPath, rooms } from "@/components/schnittke/rooms";
import { tokens } from "@/components/schnittke/theme";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => rooms.map(({ slug }) => ({ slug }));

const findRoom = (slug: string) => rooms.find((room) => room.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = findRoom((await params).slug);
  if (!room) return {};
  return {
    title: `${room.name} mieten`,
    description: `${room.summary} Zu mieten in Hamburg-Altona.`,
    alternates: { canonical: roomPath(room) },
    openGraph: { title: `${room.name} mieten`, description: room.summary, images: [room.photos[0].src] },
  };
}

export default async function RoomPage({ params }: Props) {
  const room = findRoom((await params).slug);
  if (!room) notFound();

  return (
    <PageShell>
      <header className="room-hero">
        <Image src={room.photos[0].src} alt={room.photos[0].alt} fill priority sizes="100vw" />
        <div className="room-hero__shade" />
        <div className="page-width room-hero__content">
          <Crumbs links={[{ href: "/raeume", label: "Räume mieten" }]} />
          <h1>{room.name}</h1>
          <p className="room-hero__lead">{room.summary}</p>
          <div className="room-hero__actions">
            <a className="btn btn--primary" href="#anfrage">
              Termin anfragen
            </a>
            <a className="btn btn--outline" href={contact.phoneHref}>
              {contact.phone}
            </a>
          </div>
        </div>
      </header>

      <section style={sectionStyle(tokens.color.warmWhite)}>
        <div className="page-width room-intro">
          <div>
            {room.text.map((paragraph) => (
              <p key={paragraph} className="body-text">
                {paragraph}
              </p>
            ))}
            <ul className="room-uses" aria-label="Geeignet für">
              {room.uses.map((use) => (
                <li key={use}>{use}</li>
              ))}
            </ul>
          </div>
          <dl className="room-facts">
            {room.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-label="Fotos" style={{ background: tokens.color.warmWhite, padding: "0 8% var(--section-y, 96px)" }}>
        <div className="page-width room-photos">
          {room.photos.map((photo) => (
            <a key={photo.src} href={photo.src} target="_blank" rel="noopener">
              <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 760px) 100vw, 50vw" />
            </a>
          ))}
        </div>
      </section>

      <section style={sectionStyle(tokens.color.parchment)}>
        <div className="page-width">
          <Kicker>Ausstattung</Kicker>
          <H2>
            Was Sie <Accent>hier vorfinden</Accent>
          </H2>
          <div className="room-equipment">
            {room.equipment.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <ul className="check-list">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RentalSection selected={[room.name]} />

      <section style={sectionStyle(tokens.color.warmWhite)}>
        <div className="page-width">
          <Kicker>Weitere Räume</Kicker>
          <H2>
            Gut <Accent>zu kombinieren</Accent>
          </H2>
          <RoomCards rooms={rooms.filter((other) => other.slug !== room.slug)} />
        </div>
      </section>
    </PageShell>
  );
}
