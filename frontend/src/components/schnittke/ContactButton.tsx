"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";

const emptyForm = { name: "", email: "", phone: "", message: "", website: "" };

type Props = {
  /** Landet als Betreff im Admin, z. B. "Studium" oder "Mietanfrage: Konzertsaal". */
  topic: string;
  /** Überschrift im Formular. */
  title?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/** Knopf, der ein Kontaktformular öffnet. Die Anfrage erscheint im Admin unter „Anfragen“. */
export const ContactButton = ({
  topic,
  title,
  className,
  style,
  children,
}: Props) => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) =>
      event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const set =
    (key: keyof typeof emptyForm) => (event: { target: { value: string } }) =>
      setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSending(true);
    setStatus("Sendet …");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, topic }),
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatus(payload.error ?? "Die Anfrage konnte nicht gesendet werden.");
        return;
      }

      setSent(true);
      setStatus(
        "Vielen Dank! Ihre Anfrage ist bei uns angekommen. Wir melden uns per E-Mail.",
      );
      setForm(emptyForm);
    } catch {
      setStatus(
        "Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es später erneut.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className={className}
        // Mit Klasse (z. B. "btn btn--primary") bestimmt die Klasse die Schrift.
        style={{
          cursor: "pointer",
          ...(className ? {} : { font: "inherit" }),
          ...style,
        }}
        onClick={() => {
          setOpen(true);
          setSent(false);
          setStatus("");
        }}
      >
        {children}
      </button>

      {/* Direkt an <body>: Ein Eltern-Element mit transform (Animationen, Hover) würde
          position: fixed sonst auf sich selbst beziehen und das Formular in der Karte einsperren. */}
      {open
        ? createPortal(
            <div
              className="ticket-modal"
              role="dialog"
              aria-modal="true"
              aria-label={title ?? topic}
              onClick={(event) =>
                event.target === event.currentTarget && setOpen(false)
              }
            >
              <form
                className="ticket-modal__panel"
                onSubmit={submit}
                style={{ textAlign: "left" }}
              >
                <div>
                  <p>Anfrage</p>
                  <h3>{title ?? topic}</h3>
                </div>
                {sent ? null : (
                  <>
                    <div className="ticket-modal__grid">
                      <input
                        placeholder="Name *"
                        aria-label="Name"
                        required
                        maxLength={120}
                        value={form.name}
                        onChange={set("name")}
                        autoComplete="name"
                      />
                      <input
                        placeholder="E-Mail *"
                        aria-label="E-Mail"
                        type="email"
                        required
                        maxLength={200}
                        value={form.email}
                        onChange={set("email")}
                        autoComplete="email"
                      />
                      <input
                        placeholder="Telefon (optional)"
                        aria-label="Telefon"
                        type="tel"
                        maxLength={40}
                        value={form.phone}
                        onChange={set("phone")}
                        autoComplete="tel"
                      />
                    </div>
                    {/* Fangfeld für Bots, wie im Reservierungsformular. */}
                    <input
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={form.website}
                      onChange={set("website")}
                      style={{
                        position: "absolute",
                        left: "-9999px",
                        width: 1,
                        height: 1,
                        opacity: 0,
                      }}
                    />
                    <textarea
                      placeholder="Ihre Nachricht *"
                      aria-label="Nachricht"
                      required
                      maxLength={5000}
                      rows={5}
                      value={form.message}
                      onChange={set("message")}
                    />
                    <p className="ticket-modal__status">
                      Wir verwenden Ihre Angaben nur, um Ihre Anfrage zu
                      beantworten. Mehr dazu im{" "}
                      <a href="/datenschutz">Datenschutz</a>.
                    </p>
                  </>
                )}
                {status ? (
                  <p className="ticket-modal__status" role="status">
                    {status}
                  </p>
                ) : null}
                <div className="ticket-modal__actions">
                  <button type="button" onClick={() => setOpen(false)}>
                    Schließen
                  </button>
                  {sent ? null : (
                    <button type="submit" disabled={sending}>
                      {sending ? "Sendet …" : "Anfrage senden"}
                    </button>
                  )}
                </div>
              </form>
            </div>,
            document.body,
          )
        : null}
    </>
  );
};
