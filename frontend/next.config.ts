import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content-Security-Policy: Der Browser lädt Skripte, Bilder, Schriften und
 * Verbindungen nur von der eigenen Adresse. Fremde Skripte, eingebettete
 * Fremdseiten und das Einbetten dieser Seite in andere Seiten sind gesperrt.
 *
 * 'unsafe-inline' bei script-src ist nötig, weil Next.js die Seitendaten als
 * Inline-Skript ausliefert; Inline-Styles nutzt die Seite durchgehend.
 * 'unsafe-eval' braucht nur der Entwicklungsserver.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  // Videos der Mediathek: nur über youtube-nocookie.com und erst nach Klick (components/schnittke/VideoEmbed.tsx).
  "frame-src https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Browser merken sich für ein Jahr, die Seite nur noch über HTTPS aufzurufen.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Erzeugt .next/standalone mit eigenem Server — Basis für das Docker-Image.
  output: "standalone",
  // Nicht mitbündeln, sondern nach standalone/node_modules kopieren:
  // scripts/migrate.mjs braucht beide Pakete zur Laufzeit im Container.
  serverExternalPackages: ["drizzle-orm", "postgres"],
  // Verrät sonst per "X-Powered-By: Next.js", womit die Seite gebaut ist.
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Verwaltung und Schnittstellen: nie zwischenspeichern, nie in Suchmaschinen.
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          // Der Einlass-Scanner braucht die Kamera; überall sonst bleibt sie gesperrt.
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=(), usb=()" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      { source: "/api/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
