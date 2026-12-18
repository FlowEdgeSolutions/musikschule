import type { Metadata } from "next";
import "./local-fonts.css";
import "./globals.css";
import { siteUrl } from "@/components/schnittke/contact";

export const metadata: Metadata = {
  title: {
    default: "Alfred Schnittke Akademie International",
    template: "%s | Alfred Schnittke Akademie",
  },
  description:
    "Private Musikakademie in Hamburg-Altona: Studium, Konzerte und Meisterkurse seit 1987.",
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "de_DE",
    siteName: "Alfred Schnittke Akademie International",
    url: "/",
    images: [
      {
        url: "/Images/WebsiteBilder/ASAI_Saal_5-980x408.jpg",
        width: 980,
        height: 408,
        alt: "Konzertsaal der Alfred Schnittke Akademie",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body className="antialiased">{children}</body>
    </html>
  );
}
