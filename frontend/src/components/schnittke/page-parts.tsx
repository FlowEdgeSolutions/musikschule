import Image from "next/image";
import type { PropsWithChildren, ReactNode } from "react";
import { fonts, tokens } from "./theme";

/** Gemeinsame Bausteine der Inhaltsseiten (Akademie, Alfred Schnittke, Das Haus, Fördern, Mediathek, Beiträge). */

export const Accent = ({ children }: PropsWithChildren) => (
  <span style={{ fontStyle: "italic", color: tokens.color.gold }}>{children}</span>
);

export const Kicker = ({ children, light = false }: PropsWithChildren<{ light?: boolean }>) => (
  <>
    <div className="gold-line" style={{ marginBottom: 20 }} />
    <p
      style={{
        fontFamily: fonts.body,
        fontSize: 12,
        letterSpacing: 3.5,
        textTransform: "uppercase",
        color: light ? tokens.color.mist : "rgba(0,0,0,0.55)",
        marginBottom: 12,
      }}
    >
      {children}
    </p>
  </>
);

export const H2 = ({ children, light = false }: PropsWithChildren<{ light?: boolean }>) => (
  <h2
    style={{
      fontFamily: fonts.display,
      fontSize: "clamp(28px, 3.5vw, 42px)",
      fontWeight: 500,
      lineHeight: 1.15,
      color: light ? tokens.color.warmWhite : tokens.color.ink,
      marginBottom: 24,
    }}
  >
    {children}
  </h2>
);

export const sectionStyle = (background: string) => ({ background, padding: "var(--section-y, 96px) 8%" });

/** Dunkler Seitenkopf, wahlweise mit abgedunkeltem Foto im Hintergrund. */
export const PageHero = ({
  kicker,
  title,
  lead,
  image,
  anchors,
}: {
  kicker: string;
  title: ReactNode;
  lead?: ReactNode;
  image?: string;
  /** Sprungmarken zu den Abschnitten der Seite. */
  anchors?: { href: string; label: string }[];
}) => (
  <div className="page-hero">
    {image ? (
      <>
        <Image src={image} alt="" fill priority sizes="100vw" className="page-hero__image" />
        <div className="page-hero__shade" />
      </>
    ) : null}
    <div className="page-width page-hero__content">
      <Kicker light>{kicker}</Kicker>
      <h1
        style={{
          fontFamily: fonts.display,
          fontSize: "clamp(38px, 6vw, 72px)",
          fontWeight: 500,
          color: tokens.color.warmWhite,
          lineHeight: 1.05,
        }}
      >
        {title}
      </h1>
      {lead ? (
        <p className="lead-text" style={{ color: "rgba(255,255,255,0.8)", marginTop: 28, maxWidth: 720 }}>
          {lead}
        </p>
      ) : null}
      {anchors?.length ? (
        <nav aria-label="Abschnitte dieser Seite" className="anchor-nav">
          {anchors.map((anchor) => (
            <a key={anchor.href} href={anchor.href}>
              {anchor.label}
            </a>
          ))}
        </nav>
      ) : null}
    </div>
  </div>
);

/** Abschluss einer Seite: kurze Einladung mit Knöpfen. */
export const ClosingCta = ({ title, text, children }: PropsWithChildren<{ title: ReactNode; text: string }>) => (
  <section style={{ ...sectionStyle(tokens.color.ink), textAlign: "center" }}>
    <div className="page-width" style={{ maxWidth: 680 }}>
      <H2 light>{title}</H2>
      <p className="body-text" style={{ color: "rgba(255,255,255,0.75)", marginBottom: 32 }}>
        {text}
      </p>
      <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>{children}</div>
    </div>
  </section>
);

/** Foto mit Bildunterschrift. */
export const Figure = ({
  src,
  alt,
  width,
  height,
  caption,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}) => (
  <figure className="content-figure">
    <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 900px) 100vw, 50vw" />
    {caption ? <figcaption>{caption}</figcaption> : null}
  </figure>
);
