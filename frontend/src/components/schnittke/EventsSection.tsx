"use client";

import Link from "next/link";
import { useMemo } from "react";
import { motion } from "motion/react";
import type { CmsEvent } from "@/lib/cms/types";
import { ArrowRight } from "./icons";
import { Section, StaggerContainer, StaggerItem } from "./motion-wrappers";
import { parseCmsDate } from "@/lib/dates";
import { splitPrice } from "@/lib/price";
import { eventPath } from "@/lib/events";
import { contact } from "./contact";
import { EventImage } from "./EventImage";
import { EventTickets } from "./EventTickets";
import { fonts, tokens } from "./theme";

const MONTHS_SHORT = ["Jan", "Feb", "März", "April", "Mai", "Juni", "Juli", "Aug", "Sept", "Okt", "Nov", "Dez"];
const WEEKDAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

/** Kalenderblatt: Wochentag, großer Tag, Monat und Jahr; darunter die Uhrzeit. */
const DateBox = ({ date, time }: { date: string; time: string }) => {
  const iso = parseCmsDate(date);
  const small = { fontFamily: fonts.body, fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase" as const, color: "rgba(0,0,0,0.55)" };

  if (!iso) {
    return (
      <div>
        <div style={{ fontFamily: fonts.body, fontSize: 14, fontWeight: 500, color: tokens.color.ink }}>{date}</div>
        <div style={{ ...small, marginTop: 4, textTransform: "none", fontSize: 12 }}>{time}</div>
      </div>
    );
  }

  const [y, m, d] = iso.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
      <div
        aria-label={date}
        style={{
          width: 88,
          padding: "10px 4px 12px",
          border: "1px solid rgba(0,0,0,0.16)",
          background: tokens.color.warmWhite,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <span style={small}>{weekday}</span>
        <span style={{ fontFamily: fonts.display, fontSize: 36, lineHeight: 1.1, color: tokens.color.ink }}>{d}</span>
        <span style={small}>
          {MONTHS_SHORT[m - 1]} {y}
        </span>
      </div>
      {time ? <span style={{ fontFamily: fonts.body, fontSize: 12, color: "rgba(0,0,0,0.55)", width: 88, textAlign: "center" }}>{time}</span> : null}
    </div>
  );
};

/** Preis passend zum Datumskasten: kleine Beschriftung, großer Hauptpreis, weitere Preise darunter. */
const PriceBox = ({ label }: { label: string }) => {
  const price = splitPrice(label);
  if (!price) return null;
  const isShort = price.main.length <= 14;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2, maxWidth: 240, marginLeft: "auto" }} className="event-price">
      {price.label ? (
        <span style={{ fontFamily: fonts.body, fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: "rgba(0,0,0,0.55)" }}>
          {price.label}
        </span>
      ) : null}
      <span
        style={{
          fontFamily: isShort ? fonts.display : fonts.body,
          fontSize: isShort ? 28 : 14,
          lineHeight: isShort ? 1.15 : 1.5,
          color: tokens.color.ink,
        }}
      >
        {price.main}
      </span>
      {price.extra.map((line) => (
        <span key={line} style={{ fontFamily: fonts.display, fontSize: 13, lineHeight: 1.5, color: "rgba(0,0,0,0.6)" }}>
          {line}
        </span>
      ))}
    </div>
  );
};

export const EventsSection = ({ events }: { events: CmsEvent[] }) => {
  const publishedEvents = useMemo(
    () => events.filter((event) => event.status === "published"),
    [events],
  );

  return (
    <section
      id="veranstaltungen"
      style={{
        background: `linear-gradient(180deg, ${tokens.color.warmWhite} 0%, ${tokens.color.parchment} 55%, ${tokens.color.warmWhite} 100%)`,
        padding: "var(--section-y, 100px) 8%",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          width: "40%",
          height: "100%",
          opacity: 0.08,
          background: `radial-gradient(circle at 70% 30%, rgba(208,0,0,0.28), transparent 70%)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "-10%",
          bottom: "-35%",
          width: "55%",
          height: "180%",
          opacity: 0.05,
          background: `radial-gradient(circle at 30% 70%, rgba(0,0,0,0.22), transparent 65%)`,
          pointerEvents: "none",
        }}
      />

      <Section>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            marginBottom: 60,
            flexWrap: "wrap",
            gap: 20,
          }}
        >
          <div>
            <div className="gold-line" style={{ marginBottom: 24 }} />
            <p
              style={{
                fontFamily: fonts.body,
                fontSize: 12,
                letterSpacing: 3.5,
                textTransform: "uppercase",
                color: "rgba(0,0,0,0.55)",
                marginBottom: 12,
              }}
            >
              Kalender
            </p>
            <h2
              style={{
                fontFamily: fonts.display,
                fontSize: "clamp(28px, 3.5vw, 46px)",
                fontWeight: 500,
                color: tokens.color.ink,
                lineHeight: 1.15,
              }}
            >
              Kommende <span style={{ fontStyle: "italic", color: tokens.color.gold }}>Veranstaltungen</span>
            </h2>
          </div>

          <Link href="/veranstaltungen" className="btn btn--outline-dark">
            Alle Veranstaltungen <ArrowRight size={14} color={tokens.color.gold} />
          </Link>
        </div>
      </Section>

      {publishedEvents.length === 0 ? (
        <p
          style={{
            fontFamily: fonts.accent,
            fontSize: 19,
            fontStyle: "italic",
            color: "rgba(0,0,0,0.62)",
            borderTop: "1px solid rgba(0,0,0,0.10)",
            borderBottom: "1px solid rgba(0,0,0,0.10)",
            padding: "36px 0",
          }}
        >
          Neue Termine werden in Kürze veröffentlicht. Für Fragen zum Programm erreichen Sie uns unter{" "}
          <a href={`mailto:${contact.email}`} style={{ color: tokens.color.gold }}>
            {contact.email}
          </a>
          .
        </p>
      ) : null}

      <StaggerContainer stagger={0.1}>
        {publishedEvents.map((event) => (
          <StaggerItem key={event.id}>
            <motion.div
              className="event-row"
              whileHover={{ x: 8 }}
              transition={{ duration: 0.3 }}
              // Innenabstand, damit die Hover-Farbe nicht am Inhalt klebt; der negative
              // Außenabstand hält den Inhalt bündig mit der Überschrift.
              style={{ padding: "28px 24px", margin: "0 -24px" }}
            >
              <div className="event-grid">
                <DateBox date={event.date} time={event.time} />
                <Link href={eventPath(event)} className="event-thumb" tabIndex={-1} aria-hidden>
                  <EventImage event={event} sizes="(max-width: 768px) 100vw, 220px" />
                </Link>

                <div className="event-main">
                  <div className="event-head">
                    <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "6px 12px", marginBottom: 6 }}>
                      <span
                        style={{
                          fontFamily: fonts.body,
                          fontSize: 10,
                          letterSpacing: 1.5,
                          textTransform: "uppercase",
                          color: event.color,
                          padding: "3px 10px",
                          border: `1px solid ${event.color}40`,
                          fontWeight: 500,
                        }}
                      >
                        {event.category}
                      </span>
                      {event.location ? (
                        <span style={{ fontFamily: fonts.body, fontSize: 12, color: "rgba(0,0,0,0.45)" }}>
                          {event.location}
                        </span>
                      ) : null}
                    </div>
                    <div
                      style={{
                        fontFamily: fonts.display,
                        fontSize: "clamp(18px, 2vw, 24px)",
                        fontWeight: 500,
                        color: tokens.color.ink,
                      }}
                    >
                      <Link href={eventPath(event)} className="event-title">
                        {event.title}
                      </Link>
                    </div>
                  </div>
                  {event.description ? (
                    <p
                      className="event-description"
                      style={{
                        fontFamily: fonts.accent,
                        fontSize: 15,
                        color: "rgba(0,0,0,0.58)",
                        fontStyle: "italic",
                        lineHeight: 1.6,
                        marginTop: 8,
                      }}
                    >
                      {event.description}
                    </p>
                  ) : null}
                </div>

                <div className="event-actions">
                  <PriceBox label={event.seatsLabel} />
                  <EventTickets event={event} />
                  <Link href={eventPath(event)} className="event-more">
                    Mehr erfahren <ArrowRight size={14} color={tokens.color.gold} />
                  </Link>
                </div>
              </div>
            </motion.div>
          </StaggerItem>
        ))}
      </StaggerContainer>

    </section>
  );
};
