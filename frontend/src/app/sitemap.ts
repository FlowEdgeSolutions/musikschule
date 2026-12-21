import type { MetadataRoute } from "next";
import { siteUrl } from "@/components/schnittke/contact";
import { roomPath, rooms } from "@/components/schnittke/rooms";
import { getPublicCmsData } from "@/lib/cms/store";
import { isUpcoming } from "@/lib/dates";
import { eventPath } from "@/lib/events";

// Beiträge kommen aus der Datenbank; beim Bauen des Images ist sie nicht erreichbar.
export const dynamic = "force-dynamic";

const pages: MetadataRoute.Sitemap = [
  { url: siteUrl, changeFrequency: "weekly", priority: 1 },
  { url: `${siteUrl}/akademie`, changeFrequency: "monthly", priority: 0.8 },
  { url: `${siteUrl}/alfred-schnittke`, changeFrequency: "yearly", priority: 0.7 },
  { url: `${siteUrl}/haus`, changeFrequency: "yearly", priority: 0.7 },
  { url: `${siteUrl}/veranstaltungen`, changeFrequency: "weekly", priority: 0.9 },
  { url: `${siteUrl}/raeume`, changeFrequency: "monthly", priority: 0.9 },
  ...rooms.map((room) => ({ url: siteUrl + roomPath(room), changeFrequency: "monthly" as const, priority: 0.8 })),
  { url: `${siteUrl}/foerdern`, changeFrequency: "yearly", priority: 0.6 },
  { url: `${siteUrl}/mediathek`, changeFrequency: "yearly", priority: 0.5 },
  { url: `${siteUrl}/kontakt`, changeFrequency: "yearly", priority: 0.6 },
  { url: `${siteUrl}/impressum`, changeFrequency: "yearly", priority: 0.2 },
  { url: `${siteUrl}/datenschutz`, changeFrequency: "yearly", priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const { posts, events } = await getPublicCmsData();
    const postEntries: MetadataRoute.Sitemap = posts
      .filter((post) => post.status === "published" && post.slug)
      .map((post) => ({ url: `${siteUrl}/aktuelles/${post.slug}`, changeFrequency: "yearly", priority: 0.5 }));
    const eventEntries: MetadataRoute.Sitemap = events.map((event) => ({
      url: siteUrl + eventPath(event),
      changeFrequency: "monthly",
      priority: isUpcoming(event.date) ? 0.8 : 0.3,
    }));
    return [...pages, ...postEntries, ...eventEntries];
  } catch {
    // Ohne Datenbank wenigstens die festen Seiten ausliefern.
    return pages;
  }
}
