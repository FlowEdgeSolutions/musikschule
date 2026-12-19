import type { MetadataRoute } from "next";
import { siteUrl } from "@/components/schnittke/contact";
import { getPublicCmsData } from "@/lib/cms/store";

// Beiträge kommen aus der Datenbank; beim Bauen des Images ist sie nicht erreichbar.
export const dynamic = "force-dynamic";

const pages: MetadataRoute.Sitemap = [
  { url: siteUrl, changeFrequency: "weekly", priority: 1 },
  { url: `${siteUrl}/akademie`, changeFrequency: "monthly", priority: 0.8 },
  { url: `${siteUrl}/alfred-schnittke`, changeFrequency: "yearly", priority: 0.7 },
  { url: `${siteUrl}/haus`, changeFrequency: "yearly", priority: 0.7 },
  { url: `${siteUrl}/foerdern`, changeFrequency: "yearly", priority: 0.6 },
  { url: `${siteUrl}/mediathek`, changeFrequency: "yearly", priority: 0.5 },
  { url: `${siteUrl}/kontakt`, changeFrequency: "yearly", priority: 0.6 },
  { url: `${siteUrl}/impressum`, changeFrequency: "yearly", priority: 0.2 },
  { url: `${siteUrl}/datenschutz`, changeFrequency: "yearly", priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const { posts } = await getPublicCmsData();
    const postEntries: MetadataRoute.Sitemap = posts
      .filter((post) => post.status === "published" && post.slug)
      .map((post) => ({ url: `${siteUrl}/aktuelles/${post.slug}`, changeFrequency: "yearly", priority: 0.5 }));
    return [...pages, ...postEntries];
  } catch {
    // Ohne Datenbank wenigstens die festen Seiten ausliefern.
    return pages;
  }
}
