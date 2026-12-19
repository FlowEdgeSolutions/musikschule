"use client";

import Image from "next/image";
import Link from "next/link";
import type { SiteContent } from "@/lib/cms/types";
import { ArrowRight } from "./icons";
import { Section } from "./motion-wrappers";
import { fonts, tokens } from "./theme";

// Eckdaten: alle drei stehen so im Text der Akademie, nichts davon ist neu.
const facts = [
  { title: "Seit 1987", text: "in Hamburg-Altona" },
  { title: "Anerkannt", text: "von der Kulturbehörde Hamburg" },
  { title: "Einzelunterricht", text: "mit individuellem Studienplan" },
];

export const AboutStrip = ({ site }: { site: SiteContent }) => (
  <Section
    style={{
      background: tokens.color.parchment,
      padding: "100px 8%",
    }}
  >
    <div id="akademie" className="two-col" style={{ alignItems: "center" }}>
      <figure style={{ margin: 0 }}>
        <div
          style={{
            position: "relative",
            aspectRatio: "3 / 2",
            maxWidth: 560,
            overflow: "hidden",
            boxShadow: "0 24px 60px rgba(0,0,0,0.14)",
          }}
        >
          {/* Das Foto liegt nur in 445 × 290 px vor — daher nicht breiter als nötig anzeigen. */}
          <Image
            src="/Images/WebsiteBilder/Pescia6_copyright_UweNeumann.jpg"
            alt="Cédric Pescia, Dozent für Klavier, am Flügel"
            fill
            sizes="(max-width: 900px) 100vw, 560px"
            style={{ objectFit: "cover" }}
          />
        </div>
        <figcaption
          style={{
            maxWidth: 560,
            marginTop: 12,
            fontFamily: fonts.body,
            fontSize: 13,
            color: "rgba(0,0,0,0.5)",
          }}
        >
          Cédric Pescia, Dozent für Klavier · Foto: Uwe Neumann
        </figcaption>
      </figure>

      <div>
        <div className="gold-line" style={{ marginBottom: 24 }} />
        <p
          style={{
            fontFamily: fonts.body,
            fontSize: 12,
            letterSpacing: 3.5,
            textTransform: "uppercase",
            color: "rgba(0,0,0,0.55)",
            marginBottom: 16,
            fontWeight: 500,
          }}
        >
          {site.aboutKicker}
        </p>
        <h2
          style={{
            fontFamily: fonts.display,
            fontSize: "clamp(28px, 3.5vw, 46px)",
            fontWeight: 500,
            color: tokens.color.ink,
            lineHeight: 1.15,
            marginBottom: 24,
          }}
        >
          {site.aboutTitleLine1}
          <br />
          <span style={{ fontStyle: "italic", color: tokens.color.gold }}>{site.aboutTitleAccent}</span>
        </h2>
        <p className="body-text" style={{ maxWidth: 560 }}>
          {site.aboutLead}
        </p>

        <div className="fact-row fact-row--light">
          {facts.map((fact) => (
            <div key={fact.title}>
              <strong>{fact.title}</strong>
              <span>{fact.text}</span>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 40 }}>
          <Link className="btn btn--primary" href="/akademie">
            Die Akademie kennenlernen <ArrowRight size={16} color={tokens.color.warmWhite} />
          </Link>
          <Link className="btn btn--outline-dark" href="/#kontakt">
            Kontakt
          </Link>
        </div>
      </div>

    </div>
  </Section>
);
