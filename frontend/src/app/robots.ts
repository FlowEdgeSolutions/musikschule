import type { MetadataRoute } from "next";
import { siteUrl } from "@/components/schnittke/contact";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/karte"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
