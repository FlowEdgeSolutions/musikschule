"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import type { CmsEvent, TicketMode } from "@/lib/cms/types";
import { contact } from "./contact";
import { ArrowRight } from "./icons";
import { tokens } from "./theme";

type TicketForm = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  quantity: string;
  note: string;
  /** Fangfeld gegen Bots — bleibt bei echten Besuchern leer. */
  website: string;
};

const emptyTicketForm: TicketForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  quantity: "1",
  note: "",
  website: "",
};

/** Nur http(s)-Links zulassen; "www.…" bekommt ein https:// vorangestellt. */
const safeUrl = (value: string) => {
  const url = value.trim();
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : `https://${url.replace(/^[a-z]+:\/*/i, "")}`;
};

const ReservationDialog = ({ event, onClose }: { event: CmsEvent; onClose: () => void }) => {
  const [form, setForm] = useState(emptyTicketForm);
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const onKey = (key: KeyboardEvent) => key.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (key: keyof TicketForm) => (change: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [key]: change.target.value }));

  const submitTicket = async (submitEvent: FormEvent) => {
    submitEvent.preventDefault();
    setSending(true);
    setStatus("");

    const response = await fetch("/api/tickets", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...form, eventId: event.id, quantity: Number(form.quantity) }),
    }).catch(() => null);
    const payload = (await response?.json().catch(() => null)) as { error?: string; sent?: boolean } | null;
    setSending(false);

    if (!response?.ok) {
      setStatus(payload?.error ?? "Die Reservierung konnte nicht gesendet werden. Bitte versuchen Sie es später erneut.");
      return;
    }

    setSent(true);
    setStatus(
      payload?.sent
        ? `Vielen Dank! Ihre Karten sind unterwegs an ${form.email}. Nichts angekommen? Bitte sehen Sie auch im Spam-Ordner nach.`
        : "Vielen Dank! Ihre Reservierung ist bei uns eingegangen. Ihre Karten bekommen Sie per E-Mail, sobald wir sie bestätigt haben.",
    );
    setForm(emptyTicketForm);
  };

  // Direkt an <body>, sonst sperren Eltern-Elemente mit transform das Formular ein (siehe ContactButton).
  return createPortal(
    <div
      className="ticket-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Karten reservieren: ${event.title}`}
      onClick={(click) => click.target === click.currentTarget && onClose()}
    >
      <form className="ticket-modal__panel" onSubmit={submitTicket}>
        <div>
          <p>Karten reservieren</p>
          <h3>{event.title}</h3>
          <p className="ticket-modal__status">{[event.date, event.time].filter(Boolean).join(", ")}</p>
        </div>
        {sent ? null : (
          <>
            <div className="ticket-modal__grid">
              <label>
                Vorname
                <input required maxLength={80} autoComplete="given-name" value={form.firstName} onChange={set("firstName")} />
              </label>
              <label>
                Nachname
                <input required maxLength={80} autoComplete="family-name" value={form.lastName} onChange={set("lastName")} />
              </label>
              <label className="ticket-modal__wide">
                E-Mail
                <input required type="email" maxLength={200} autoComplete="email" value={form.email} onChange={set("email")} />
              </label>
              <label>
                Telefon (optional)
                <input type="tel" maxLength={40} autoComplete="tel" value={form.phone} onChange={set("phone")} />
              </label>
              <label>
                Anzahl Karten
                <input
                  required
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={Math.min(20, event.seatsLeft ?? 20)}
                  value={form.quantity}
                  onChange={set("quantity")}
                />
              </label>
            </div>
            {/* Fangfeld: per CSS aus dem sichtbaren Bereich geschoben, für Screenreader und Tab-Taste ausgeblendet. */}
            <input
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={form.website}
              onChange={set("website")}
              style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
            />
            <label>
              Nachricht (optional)
              <textarea maxLength={2000} rows={3} value={form.note} onChange={set("note")} />
            </label>
            <p className="ticket-modal__status">
              Wir verwenden Ihre Angaben nur für diese Reservierung. Mehr dazu im <a href="/datenschutz">Datenschutz</a>.
            </p>
          </>
        )}
        {status ? (
          <p className={sent ? "ticket-modal__done" : "ticket-modal__error"} role="status">
            {status}
          </p>
        ) : null}
        <div className="ticket-modal__actions">
          <button type="button" onClick={onClose}>
            Schließen
          </button>
          {sent ? null : (
            <button type="submit" disabled={sending}>
              {sending ? "Sendet …" : "Reservieren"}
            </button>
          )}
        </div>
      </form>
    </div>,
    document.body,
  );
};

/** Alle Wege zu Karten, die im Admin angekreuzt sind: der Reservierungsknopf zuerst, dann Links und Hinweise. */
export const EventTickets = ({ event }: { event: CmsEvent }) => {
  const [open, setOpen] = useState(false);
  const has = (mode: TicketMode) => event.ticketModes.includes(mode);
  if (event.ticketModes.length === 0) return null;

  const phone = event.ticketPhone.trim() || contact.phone;
  const presale = safeUrl(event.ticketLink);
  const seatsLeft = event.seatsLeft ?? null;

  return (
    <div className="event-tickets">
      {has("online") ? (
        seatsLeft === 0 ? (
          <span className="event-tickets__soldout">Online ausgebucht</span>
        ) : (
          <button type="button" className="event-tickets__reserve" onClick={() => setOpen(true)}>
            Karten reservieren
          </button>
        )
      ) : null}
      {has("online") && seatsLeft !== null && seatsLeft > 0 && seatsLeft <= 10 ? (
        <span>{seatsLeft === 1 ? "Nur noch 1 Platz" : `Nur noch ${seatsLeft} Plätze`}</span>
      ) : null}
      {has("vorverkauf") ? (
        presale ? (
          <a href={presale} target="_blank" rel="noopener noreferrer">
            Karten im Vorverkauf <ArrowRight size={14} color={tokens.color.gold} />
          </a>
        ) : (
          <span>Karten im Vorverkauf</span>
        )
      ) : null}
      {has("telefon") ? <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>Telefonisch: {phone}</a> : null}
      {has("abendkasse") ? <span>{event.ticketModes.length > 1 ? "Auch an der Abendkasse" : "Karten an der Abendkasse"}</span> : null}
      {open ? <ReservationDialog event={event} onClose={() => setOpen(false)} /> : null}
    </div>
  );
};
