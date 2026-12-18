import { AboutStrip } from "./AboutStrip";
import { EventsSection } from "./EventsSection";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { NewsSection } from "./NewsSection";
import { NewsletterCTA } from "./NewsletterCTA";
import { RoomsSection } from "./RoomsSection";
import { ScrollProgress } from "./ScrollProgress";
import { SiteStyles } from "./SiteStyles";
import type { CmsData } from "@/lib/cms/types";
import { isUpcoming } from "@/lib/dates";

export default function SchnittkeAkademie({ cmsData }: { cmsData: CmsData }) {
  // Läuft auf dem Server bei jedem Aufruf (page.tsx ist force-dynamic).
  const upcomingEvents = cmsData.events.filter((event) => isUpcoming(event.date));

  return (
    <>
      <SiteStyles />

      <ScrollProgress />

      <Header />
      <Hero site={cmsData.site} />
      <AboutStrip site={cmsData.site} />
      <EventsSection events={upcomingEvents} />
      <NewsSection posts={cmsData.posts} />
      <RoomsSection />
      <NewsletterCTA />
      <Footer />
    </>
  );
}
