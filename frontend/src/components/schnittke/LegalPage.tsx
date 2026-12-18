import type { PropsWithChildren } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { SiteStyles } from "./SiteStyles";
import { fonts, tokens } from "./theme";

/** Rahmen für Impressum, Datenschutz und ähnliche Textseiten. */
export const LegalPage = ({ title, children }: PropsWithChildren<{ title: string }>) => (
  <>
    <SiteStyles />
    <Header />
    <div style={{ background: tokens.color.ink, padding: "160px 8% 64px" }}>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <div className="gold-line" style={{ marginBottom: 24 }} />
        <h1
          style={{
            fontFamily: fonts.display,
            fontSize: "clamp(34px, 5vw, 56px)",
            fontWeight: 500,
            color: tokens.color.warmWhite,
            lineHeight: 1.1,
          }}
        >
          {title}
        </h1>
      </div>
    </div>
    <main style={{ background: tokens.color.warmWhite, padding: "64px 8% 100px" }}>
      <div className="legal-text">{children}</div>
    </main>
    <Footer />
  </>
);
