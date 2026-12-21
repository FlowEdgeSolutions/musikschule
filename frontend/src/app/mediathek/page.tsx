import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/schnittke/Footer";
import { Header } from "@/components/schnittke/Header";
import { Accent, ClosingCta, PageHero, sectionStyle } from "@/components/schnittke/page-parts";
import { SiteStyles } from "@/components/schnittke/SiteStyles";
import { tokens } from "@/components/schnittke/theme";
import { VideoEmbed } from "@/components/schnittke/VideoEmbed";

export const metadata: Metadata = {
  title: "Mediathek",
  description: "Videos aus der Alfred Schnittke Akademie International: Konzerte, Meisterkurse und Projekte.",
  alternates: { canonical: "/mediathek" },
};

// Alle vom YouTube-Kanal der Akademie; das erste erscheint groß über die ganze Breite.
const videos = [
  { id: "UNAhJ6s_Jco", title: "Alfred Schnittke Akademie International" },
  { id: "H2Y-FnYfg3M", title: "Stadtklang II „HÖReinBLICK“ – Showreel" },
  { id: "68ezDHUFcjE", title: "Alfred Schnittke: Klaviertrio – Teil 2" },
  { id: "_VvOqS9qZcY", title: "Meisterkurs mit Elena Prokina (2010)" },
  { id: "vaeFhIaB_S4", title: "sALTONAte" },
];

export default function MediathekPage() {
  return (
    <>
      <SiteStyles />
      <Header />

      <PageHero
        kicker="Impressionen"
        title={<Accent>Mediathek</Accent>}
        lead="Einblicke in Konzerte, Meisterkurse und Projekte der Alfred Schnittke Akademie International."
        image="/Images/Haus/saal-bestuhlung.webp"
      />

      <section style={sectionStyle(tokens.color.warmWhite)}>
        <div className="page-width video-grid">
          {videos.map((video) => (
            <article key={video.id}>
              <VideoEmbed id={video.id} title={video.title} />
              <h2 className="video-title">{video.title}</h2>
            </article>
          ))}
        </div>
      </section>

      <ClosingCta
        title={
          <>
            Live erleben <Accent>im Saal</Accent>
          </>
        }
        text="Am schönsten klingt Musik im Konzert. Alle kommenden Termine finden Sie im Veranstaltungskalender."
      >
        <Link className="btn btn--primary" href="/veranstaltungen">
          Veranstaltungen
        </Link>
      </ClosingCta>

      <Footer />
    </>
  );
}
