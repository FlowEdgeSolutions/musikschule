"use client";

import { useState, type FormEvent } from "react";
import "./rental-form.css";

const OCCASIONS = [
  "Konzert",
  "Hochzeit",
  "Private Feier",
  "Seminar oder Tagung",
  "Empfang",
  "Ausstellung oder Lesung",
  "Unterricht oder Probe",
  "Etwas anderes",
];

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  date: "",
  from: "",
  to: "",
  guests: "",
  occasion: "",
  message: "",
  website: "",
};

const germanDate = (iso: string) => iso.split("-").reverse().join(".");

/**
 * Mietanfrage mit Termin, Personenzahl und Anlass. Geht wie jede Anfrage an /api/contact;
 * die Angaben stehen als Zeilen in der Nachricht und erscheinen im Admin unter „Anfragen“.
 */
export const RentalForm = ({ rooms, selected = [] }: { rooms: string[]; selected?: string[] }) => {
  const [form, setForm] = useState(emptyForm);
  const [chosen, setChosen] = useState(selected);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const set = (key: keyof typeof emptyForm) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const toggle = (room: string) =>
    setChosen((current) => (current.includes(room) ? current.filter((name) => name !== room) : [...current, room]));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (chosen.length === 0) {
      setError("Bitte wählen Sie mindestens einen Raum aus.");
      return;
    }
    setSending(true);
    setError("");

    const time = [form.from && `von ${form.from}`, form.to && `bis ${form.to}`].filter(Boolean).join(" ");
    const picked = rooms.filter((room) => chosen.includes(room)).join(", ");
    const message = [
      `Räume: ${picked}`,
      `Wunschtermin: ${germanDate(form.date)}${time ? `, ${time} Uhr` : ""}`,
      `Personen: ${form.guests}`,
      `Anlass: ${form.occasion}`,
      form.message.trim() && `\n${form.message.trim()}`,
    ]
      .filter(Boolean)
      .join("\n");

    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: `${form.firstName.trim()} ${form.lastName.trim()}`,
        email: form.email,
        phone: form.phone,
        website: form.website,
        topic: `Mietanfrage: ${picked}`,
        message,
      }),
    }).catch(() => null);
    setSending(false);

    if (!response?.ok) {
      const payload = (await response?.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? "Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es später erneut.");
      return;
    }
    setSent(true);
  };

  if (sent) {
    return (
      <div className="rental-form rental-form--sent" role="status">
        <h3>Ihre Anfrage ist bei uns</h3>
        <p>Vielen Dank! Wir prüfen den Termin und melden uns bei Ihnen.</p>
      </div>
    );
  }

  return (
    <form className="rental-form" onSubmit={submit}>
      <fieldset>
        <legend>Welche Räume möchten Sie mieten?</legend>
        <div className="rental-form__rooms">
          {rooms.map((room) => (
            <label key={room}>
              <input type="checkbox" checked={chosen.includes(room)} onChange={() => toggle(room)} />
              <span>{room}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="rental-form__grid">
        <label>
          Wunschtermin
          <input required type="date" value={form.date} onChange={set("date")} />
        </label>
        <div className="rental-form__pair">
          <label>
            Von (optional)
            <input type="time" value={form.from} onChange={set("from")} />
          </label>
          <label>
            Bis (optional)
            <input type="time" value={form.to} onChange={set("to")} />
          </label>
        </div>
        <label>
          Anlass
          <select required value={form.occasion} onChange={set("occasion")}>
            <option value="">Bitte auswählen</option>
            {OCCASIONS.map((occasion) => (
              <option key={occasion}>{occasion}</option>
            ))}
          </select>
        </label>
        <label>
          Personen (ungefähr)
          <input required type="number" inputMode="numeric" min={1} max={999} value={form.guests} onChange={set("guests")} />
        </label>
        <label>
          Vorname
          <input required maxLength={58} autoComplete="given-name" value={form.firstName} onChange={set("firstName")} />
        </label>
        <label>
          Nachname
          <input required maxLength={58} autoComplete="family-name" value={form.lastName} onChange={set("lastName")} />
        </label>
        <label>
          E-Mail
          <input required type="email" maxLength={200} autoComplete="email" value={form.email} onChange={set("email")} />
        </label>
        <label>
          Telefon (optional)
          <input type="tel" maxLength={40} autoComplete="tel" value={form.phone} onChange={set("phone")} />
        </label>
        <label className="rental-form__wide">
          Was sollen wir noch wissen? (optional)
          <textarea rows={4} maxLength={4000} value={form.message} onChange={set("message")} />
        </label>
      </div>

      {/* Fangfeld für Bots, wie im Reservierungsformular. */}
      <input
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="rental-form__trap"
        value={form.website}
        onChange={set("website")}
      />

      {error ? (
        <p className="rental-form__error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="rental-form__footer">
        <button type="submit" className="btn btn--primary" disabled={sending}>
          {sending ? "Wird gesendet …" : "Unverbindlich anfragen"}
        </button>
        <p>
          Wir verwenden Ihre Angaben nur für diese Anfrage. Mehr dazu im <a href="/datenschutz">Datenschutz</a>.
        </p>
      </div>
    </form>
  );
};
