import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/schnittke/PageShell";
import { Accent, H2, Kicker, PageHero, sectionStyle } from "@/components/schnittke/page-parts";
import { RentalSection } from "@/components/schnittke/RentalSection";
import { RoomCards } from "@/components/schnittke/RoomCards";
import { rooms } from "@/components/schnittke/rooms";
import { tokens } from "@/components/schnittke/theme";

export const metadata: Metadata = {
  title: "Räume mieten",
  description:
    "Konzertsaal, Foyer, Seminarräume und Garten einer Altonaer Stadtvilla mieten: für Konzerte, Hochzeiten, Tagungen, Empfänge und Feiern in Hamburg.",
  alternates: { canonical: "/raeume" },
};

export default function RoomsPage() {
  return (
    <PageShell>
      <PageHero
        kicker="Raumvermietung"
        title={
          <>
            Räume <Accent>mieten</Accent>
          </>
        }
        lead="Für Konzerte, Hochzeiten, Tagungen oder Empfänge: Mieten Sie einzelne Räume oder mehrere zusammen, fünf Gehminuten vom Bahnhof Altona."
        image="/Images/Haus/saal-bankett.webp"
      />
      <section style={sectionStyle(tokens.color.warmWhite)}>
        <div className="page-width">
          <Kicker>Unsere Räume</Kicker>
          <H2>
            Welcher Raum <Accent>passt zu Ihnen?</Accent>
          </H2>
          <RoomCards rooms={rooms} />
          <p className="body-text" style={{ marginTop: 32 }}>
            Technik, Grundriss und die Geschichte der Villa finden Sie auf der Seite <Link href="/haus">Das Haus</Link>.
          </p>
        </div>
      </section>
      <RentalSection />
    </PageShell>
  );
}
