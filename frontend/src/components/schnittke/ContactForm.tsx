"use client";

import { useState, type FormEvent } from "react";
import { CONTACT_TOPICS, type ContactTopicKey } from "./contact-topics";

const emptyForm = { name: "", email: "", phone: "", message: "", website: "" };

/** Kontaktformular direkt auf der Seite (/kontakt). Sendet an /api/contact wie der ContactButton. */
export const ContactForm = ({
  initialTopic = "allgemein",
}: {
  initialTopic?: ContactTopicKey;
}) => {
  const [topic, setTopic] = useState<ContactTopicKey>(initialTopic);
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);
  const [sending, setSending] = useState(false);

  const set =
    (key: keyof typeof emptyForm) => (event: { target: { value: string } }) =>
      setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSending(true);
    setStatus(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...form,
          topic: CONTACT_TOPICS.find((t) => t.key === topic)?.label,
        }),
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatus({
          tone: "error",
          text: payload.error ?? "Die Nachricht konnte nicht gesendet werden.",
        });
        return;
      }

      setForm(emptyForm);
      setStatus({
        tone: "ok",
        text: "Vielen Dank! Ihre Nachricht ist bei uns angekommen. Wir melden uns per E-Mail.",
      });
    } catch {
      setStatus({
        tone: "error",
        text: "Die Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es später erneut.",
      });
    } finally {
      setSending(false);
    }
  };

  if (status?.tone === "ok") {
    return (
      <div className="contact-form contact-form--sent" role="status">
        <span className="contact-form__check" aria-hidden />
        <h3>Nachricht gesendet</h3>
        <p>{status.text}</p>
        <button
          type="button"
          className="contact-form__again"
          onClick={() => setStatus(null)}
        >
          Weitere Nachricht schreiben
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      <fieldset className="contact-form__topics">
        <legend>Worum geht es?</legend>
        <div>
          {CONTACT_TOPICS.map((option) => (
            <label key={option.key}>
              <input
                type="radio"
                name="topic"
                value={option.key}
                checked={topic === option.key}
                onChange={() => setTopic(option.key)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="contact-form__row">
        <label>
          <span>Name *</span>
          <input
            required
            maxLength={120}
            value={form.name}
            onChange={set("name")}
            autoComplete="name"
          />
        </label>
        <label>
          <span>E-Mail *</span>
          <input
            type="email"
            required
            maxLength={200}
            value={form.email}
            onChange={set("email")}
            autoComplete="email"
          />
        </label>
      </div>
      <label>
        <span>Telefon (optional)</span>
        <input
          type="tel"
          maxLength={40}
          value={form.phone}
          onChange={set("phone")}
          autoComplete="tel"
        />
      </label>
      <label>
        <span>Ihre Nachricht *</span>
        <textarea
          required
          maxLength={5000}
          rows={6}
          value={form.message}
          onChange={set("message")}
        />
      </label>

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

      {status ? (
        <p className="contact-form__error" role="alert">
          {status.text}
        </p>
      ) : null}

      <div className="contact-form__footer">
        <p>
          Wir verwenden Ihre Angaben nur, um Ihre Anfrage zu beantworten. Mehr
          dazu im <a href="/datenschutz">Datenschutz</a>.
        </p>
        <button type="submit" className="btn btn--primary" disabled={sending}>
          {sending ? "Wird gesendet …" : "Nachricht senden"}
        </button>
      </div>
    </form>
  );
};
