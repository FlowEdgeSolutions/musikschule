"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import type { CmsEvent } from "@/lib/cms/types";
import { ArrowRight } from "./icons";
import { ActionButton, Section, StaggerContainer, StaggerItem } from "./motion-wrappers";
import { parseCmsDate } from "@/lib/dates";
import { splitPrice } from "@/lib/price";
import { contact } from "./contact";
import { fonts, tokens } from "./theme";

type TicketForm = {
  name: string;
  email: string;
  phone: string;
  quantity: string;
  note: string;
  /** Fangfeld gegen Bots — bleibt bei echten Besuchern leer. */
  website: string;
};

const emptyTicketForm: TicketForm = {
  name: "",
  email: "",
  phone: "",
  quantity: "1",
  note: "",
  website: "",
};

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

const actionStyle = {
  fontFamily: fonts.body,
  fontSize: 11,
  letterSpacing: 1.5,
  textTransform: "uppercase" as const,
  marginTop: 10,
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  justifyContent: "flex-end",
  border: "none",
  background: "transparent",
  padding: 0,
  textDecoration: "none",
};

/** Nur http(s)-Links zulassen; "www.…" bekommt ein https:// vorangestellt. */
const safeUrl = (value: string) => {
  const url = value.trim();
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : `https://${url.replace(/^[a-z]+:\/*/i, "")}`;
};

/** Hinweis bzw. Knopf unter dem Preis, je nach gewählter Kartenart. */
const TicketAction = ({ event, onReserve }: { event: CmsEvent; onReserve: () => void }) => {
  switch (event.ticketMode) {
    case "online":
      return (
        <button type="button" className="event-reserve" onClick={onReserve} style={{ ...actionStyle, color: tokens.color.gold, cursor: "pointer" }}>
          Online reservieren <ArrowRight size={12} color={tokens.color.gold} />
        </button>
      );
    case "telefon": {
      const phone = event.ticketLink.trim() || contact.phone;
      return (
        <a className="event-reserve" href={`tel:${phone.replace(/[^\d+]/g, "")}`} style={{ ...actionStyle, color: tokens.color.gold }}>
          Reservierung: {phone}
        </a>
      );
    }
    case "vorverkauf": {
      const url = safeUrl(event.ticketLink);
      return url ? (
        <a className="event-reserve" href={url} target="_blank" rel="noopener noreferrer" style={{ ...actionStyle, color: tokens.color.gold }}>
          Karten im Vorverkauf <ArrowRight size={12} color={tokens.color.gold} />
        </a>
      ) : (
        <span className="event-reserve" style={{ ...actionStyle, color: "rgba(0,0,0,0.6)" }}>
          Karten im Vorverkauf
        </span>
      );
    }
    case "abendkasse":
      return (
        <span className="event-reserve" style={{ ...actionStyle, color: "rgba(0,0,0,0.6)" }}>
          Karten an der Abendkasse
        </span>
      );
    default:
      return null;
  }
};

export const EventsSection = ({ events }: { events: CmsEvent[] }) => {
  const [selectedEvent, setSelectedEvent] = useState<CmsEvent | null>(null);
  const [form, setForm] = useState(emptyTicketForm);
  const [status, setStatus] = useState("");
  const publishedEvents = useMemo(
    () => events.filter((event) => event.status === "published"),
    [events],
  );

  const submitTicket = async () => {
    if (!selectedEvent) return;
    setStatus("Sendet...");

    const response = await fetch("/api/tickets", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...form,
        eventId: selectedEvent.id,
        quantity: Number(form.quantity),
      }),
    });

    const payload = await response.json();
    if (!response.ok) {
      setStatus(payload.error ?? "Die Anfrage konnte nicht gesendet werden.");
      return;
    }

    setStatus("Anfrage gesendet. Wir melden uns per E-Mail.");
    setForm(emptyTicketForm);
  };

  return (
    <section
      id="veranstaltungen"
      style={{
        background: `linear-gradient(180deg, ${tokens.color.warmWhite} 0%, ${tokens.color.parchment} 55%, ${tokens.color.warmWhite} 100%)`,
        padding: "100px 8%",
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

          <ActionButton
            onClick={() => {
              document.getElementById("aktuelles")?.scrollIntoView({ behavior: "smooth" });
            }}
            style={{
              padding: "12px 28px",
              background: "transparent",
              border: `1px solid rgba(0,0,0,0.16)`,
              color: tokens.color.ink,
              fontFamily: fonts.body,
              fontSize: 12,
              letterSpacing: 2,
              textTransform: "uppercase",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            Aktuelles <ArrowRight size={14} color={tokens.color.gold} />
          </ActionButton>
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

                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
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
                    {event.title}
                  </div>
                  {event.description ? (
                    <p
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
                  <TicketAction
                    event={event}
                    onReserve={() => {
                      setSelectedEvent(event);
                      setStatus("");
                    }}
                  />
                </div>
              </div>
            </motion.div>
          </StaggerItem>
        ))}
      </StaggerContainer>

      {selectedEvent ? (
        <div className="ticket-modal" role="dialog" aria-modal="true" aria-label="Reservierungsanfrage">
          <div className="ticket-modal__panel">
            <div>
              <p>Reservierung</p>
              <h3>{selectedEvent.title}</h3>
            </div>
            <div className="ticket-modal__grid">
              <input
                placeholder="Name"
                maxLength={120}
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              />
              <input
                placeholder="E-Mail"
                type="email"
                maxLength={200}
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              />
              <input
                placeholder="Telefon"
                maxLength={40}
                value={form.phone}
                onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
              />
              <input
                placeholder="Anzahl"
                type="number"
                min={1}
                max={20}
                value={form.quantity}
                onChange={(event) => setForm((current) => ({ ...current, quantity: event.target.value }))}
              />
            </div>
            {/* Fangfeld: per CSS aus dem sichtbaren Bereich geschoben, für Screenreader und Tab-Taste ausgeblendet. */}
            <input
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={form.website}
              onChange={(event) => setForm((current) => ({ ...current, website: event.target.value }))}
              style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
            />
            <textarea
              placeholder="Nachricht"
              maxLength={2000}
              rows={4}
              value={form.note}
              onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}
            />
            {status ? <p className="ticket-modal__status">{status}</p> : null}
            <div className="ticket-modal__actions">
              <button type="button" onClick={() => setSelectedEvent(null)}>
                Schließen
              </button>
              <button type="button" onClick={submitTicket}>
                Anfrage senden
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
};
