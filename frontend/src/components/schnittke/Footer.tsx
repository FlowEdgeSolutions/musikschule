import Image from "next/image";
import Link from "next/link";
import { Envelope, MapPin, Phone } from "./icons";
import { contact } from "./contact";
import { fonts, tokens } from "./theme";

export const Footer = () => (
  <footer
    id="kontakt"
    style={{
      background: tokens.color.deep,
      padding: "var(--section-y, 80px) 8% 40px",
      borderTop: `1px solid rgba(208,0,0,0.20)`,
    }}
  >
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 48,
        marginBottom: 60,
      }}
    >
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
          <Image
            src="/Images/Logo/ASAI_Logo_light.webp"
            alt="Alfred Schnittke Akademie International"
            width={384}
            height={140}
            style={{ height: 64, width: "auto", maxWidth: "100%" }}
          />
        </div>
        <p
          style={{
            fontFamily: fonts.accent,
            fontSize: 15,
            lineHeight: 1.8,
            color: "rgba(255,255,255,0.65)",
            fontStyle: "italic",
            fontWeight: 300,
            maxWidth: 280,
          }}
        >
          Von der Kulturbehörde anerkannte private Musikakademie für zeitgenössische und klassische Musik.
        </p>
      </div>

      <div>
        <h4 style={{ fontFamily: fonts.body, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", color: "#ff6b6b", marginBottom: 20 }}>
          Kontakt
        </h4>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {[
            {
              icon: <MapPin size={16} color={tokens.color.mist} />,
              text: `${contact.street}, ${contact.postalCode} ${contact.city}`,
              href: "https://www.google.com/maps/search/?api=1&query=Max-Brauer-Allee+24+22765+Hamburg",
            },
            { icon: <Phone size={16} color={tokens.color.mist} />, text: contact.phone, href: contact.phoneHref },
            { icon: <Envelope size={16} color={tokens.color.mist} />, text: contact.email, href: `mailto:${contact.email}` },
          ].map((item) => (
            <a
              key={item.text}
              href={item.href}
              className="footer-link"
              {...(item.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: fonts.body, fontSize: 14, color: "rgba(255,255,255,0.70)" }}
            >
              {item.icon}
              {item.text}
            </a>
          ))}
        </div>
      </div>

      <div>
        <h4 style={{ fontFamily: fonts.body, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", color: "#ff6b6b", marginBottom: 20 }}>
          Navigation
        </h4>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "14px 20px" }}>
          {[
            { label: "Die Akademie", href: "/akademie" },
            { label: "Dozenten", href: "/akademie#dozenten" },
            { label: "Alfred Schnittke", href: "/alfred-schnittke" },
            { label: "Das Haus", href: "/haus" },
            { label: "Fördern", href: "/foerdern" },
            { label: "Mediathek", href: "/mediathek" },
            { label: "Veranstaltungen", href: "/veranstaltungen" },
            { label: "Aktuelles", href: "/#aktuelles" },
            { label: "Räume mieten", href: "/raeume" },
            { label: "Kontakt", href: "/kontakt" },
            { label: "Impressum", href: "/impressum" },
            { label: "Datenschutz", href: "/datenschutz" },
          ].map((l) => (
            <Link key={l.label} href={l.href} className="footer-link" style={{ fontFamily: fonts.body, fontSize: 14 }}>
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>

    <div
      style={{
        borderTop: `1px solid rgba(255,255,255,0.08)`,
        paddingTop: 24,
        display: "flex",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      <span style={{ fontFamily: fonts.body, fontSize: 12, color: "rgba(255,255,255,0.65)" }}>
        © {new Date().getFullYear()} Alfred Schnittke Akademie International
      </span>
      <span style={{ fontFamily: fonts.body, fontSize: 12, color: "rgba(255,255,255,0.65)" }}>
        Max-Brauer-Allee 24 · Hamburg-Altona
      </span>
    </div>
  </footer>
);
