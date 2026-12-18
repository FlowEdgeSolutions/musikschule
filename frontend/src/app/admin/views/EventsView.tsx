"use client";

import { useMemo, useState } from "react";
import type { CmsData, CmsEvent } from "@/lib/cms/types";
import { formatGermanDate, parseCmsDate } from "@/lib/dates";
import type { Navigate, Route, UpdateData } from "../AdminApp";
import {
  CATEGORIES,
  TICKET_MODES,
  colorForCategory,
  eventIso,
  isPastEvent,
  newEvent,
  shortDate,
  sortEventsChronologically,
  timeFromInput,
  timeToInput,
} from "../model";
import { contact } from "@/components/schnittke/contact";
import { Badge, Button, Card, EmptyState, Field, PageHeader, SearchInput, Segmented, Toggle, cx } from "../ui";

type Props = { data: CmsData; update: UpdateData; navigate: Navigate; route: Route };
type Filter = "kommend" | "vergangen" | "entwuerfe";

export function EventsView({ data, update, navigate, route }: Props) {
  const event = route.id ? data.events.find((e) => e.id === route.id) : undefined;

  if (route.id && !event) {
    return (
      <EmptyState
        title="Dieser Termin existiert nicht mehr."
        action={<Button onClick={() => navigate({ section: "veranstaltungen" })}>Zur Übersicht</Button>}
      />
    );
  }

  return event ? <EventEditor event={event} update={update} navigate={navigate} /> : <EventList data={data} update={update} navigate={navigate} />;
}

function EventList({ data, update, navigate }: Omit<Props, "route">) {
  const [filter, setFilter] = useState<Filter>("kommend");
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const published = data.events.filter((e) => e.status === "published");
    return {
      kommend: sortEventsChronologically(published.filter((e) => !isPastEvent(e))),
      vergangen: sortEventsChronologically(published.filter((e) => isPastEvent(e))).reverse(),
      entwuerfe: sortEventsChronologically(data.events.filter((e) => e.status === "draft")),
    };
  }, [data.events]);

  const q = query.trim().toLowerCase();
  const list = groups[filter].filter((e) => !q || `${e.title} ${e.category} ${e.date}`.toLowerCase().includes(q));

  const addEvent = () => {
    const created = newEvent();
    update((c) => ({ ...c, events: [created, ...c.events] }));
    navigate({ section: "veranstaltungen", id: created.id });
  };

  return (
    <>
      <PageHeader
        title="Veranstaltungen"
        description="Kommende Termine stehen automatisch auf der Website. Vergangene verschwinden von selbst."
        actions={
          <Button variant="primary" onClick={addEvent}>
            Neue Veranstaltung
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented<Filter>
          value={filter}
          onChange={setFilter}
          options={[
            { value: "kommend", label: "Kommend", count: groups.kommend.length },
            { value: "vergangen", label: "Vergangen", count: groups.vergangen.length },
            { value: "entwuerfe", label: "Nicht sichtbar", count: groups.entwuerfe.length },
          ]}
        />
        <SearchInput value={query} onChange={setQuery} placeholder="Titel suchen …" />
      </div>

      {list.length === 0 ? (
        <EmptyState
          title={q ? "Keine Treffer." : filter === "kommend" ? "Keine kommenden Termine." : filter === "entwuerfe" ? "Alle Termine sind sichtbar." : "Keine vergangenen Termine."}
          text={filter === "kommend" && !q ? "Legen Sie eine neue Veranstaltung an — sie erscheint dann auf der Startseite." : undefined}
          action={filter === "kommend" && !q ? <Button variant="primary" onClick={addEvent}>Neue Veranstaltung</Button> : undefined}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
          <ul className="divide-y divide-stone-100">
            {list.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => navigate({ section: "veranstaltungen", id: e.id })}
                  className="grid w-full grid-cols-1 gap-1 px-6 py-5 text-left transition hover:bg-stone-50 sm:grid-cols-[11rem_1fr_auto] sm:items-center sm:gap-5"
                >
                  <span className="text-base text-stone-600">
                    {shortDate(e)}
                    {e.time ? <span className="block text-sm text-stone-500">{e.time}</span> : null}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium text-stone-900">{e.title || "Ohne Titel"}</span>
                    <span className="text-sm text-stone-500">{e.category}</span>
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    {e.status === "draft" ? <Badge tone="gray">Nicht sichtbar</Badge> : null}
                    {e.ticketMode ? <Badge tone="blue">{TICKET_MODES.find((m) => m.value === e.ticketMode)?.short}</Badge> : null}
                    {!eventIso(e) ? <Badge tone="amber">Datum prüfen</Badge> : null}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

function EventEditor({ event, update, navigate }: { event: CmsEvent; update: UpdateData; navigate: Navigate }) {
  const set = (patch: Partial<CmsEvent>) =>
    update((c) => ({ ...c, events: c.events.map((e) => (e.id === event.id ? { ...e, ...patch } : e)) }));

  const iso = parseCmsDate(event.date);
  const categories = CATEGORIES.includes(event.category) || !event.category ? CATEGORIES : [event.category, ...CATEGORIES];
  const back = () => navigate({ section: "veranstaltungen" });

  const remove = () => {
    if (!window.confirm(`„${event.title || "Ohne Titel"}“ wirklich löschen? Das wird beim Speichern endgültig.`)) return;
    update((c) => ({ ...c, events: c.events.filter((e) => e.id !== event.id) }));
    back();
  };

  return (
    <>
      <PageHeader
        title={event.title || "Neue Veranstaltung"}
        back={{ label: "Alle Veranstaltungen", onClick: back }}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_21rem]">
        <div className="space-y-6">
          <Card title="Angaben">
            <div className="space-y-5">
              <Field label="Titel" value={event.title} onChange={(title) => set({ title })} placeholder="z. B. Klavierabend mit …" />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Datum"
                  type="date"
                  value={iso ?? ""}
                  onChange={(value) => set({ date: value ? formatGermanDate(value) : "" })}
                  hint={!iso && event.date ? `Bisher eingetragen: „${event.date}“ — bitte neu auswählen.` : undefined}
                />
                <Field label="Uhrzeit" type="time" value={timeToInput(event.time)} onChange={(value) => set({ time: timeFromInput(value) })} />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-base font-medium text-stone-800">Art der Veranstaltung</span>
                  <select
                    value={event.category}
                    onChange={(e) => set({ category: e.target.value, color: colorForCategory(e.target.value) })}
                    className="w-full rounded-lg border border-stone-400 bg-white px-4 py-3 text-[17px] focus:border-[#d00000] focus:outline-none focus:ring-2 focus:ring-[#d00000]/15"
                  >
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <Field label="Ort" value={event.location} onChange={(location) => set({ location })} placeholder="leer = Haus der Akademie" hint="Nur ausfüllen, wenn es nicht in der Akademie stattfindet." />
              </div>
              <Field
                label="Eintritt / Hinweis"
                value={event.seatsLabel}
                onChange={(seatsLabel) => set({ seatsLabel })}
                placeholder="z. B. Eintritt: € 20,-, ermäßigt € 15,-"
                hint="Erscheint rechts neben dem Termin."
              />
              <Field label="Beschreibung" rows={6} value={event.description} onChange={(description) => set({ description })} placeholder="Programm, Mitwirkende, kurze Einführung …" />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Sichtbarkeit">
            <div className="divide-y divide-stone-100">
              <Toggle
                label="Auf der Website zeigen"
                description={event.status === "published" ? "Ja — Besucher sehen diesen Termin." : "Nein — der Termin ist versteckt."}
                checked={event.status === "published"}
                onChange={(on) => set({ status: on ? "published" : "draft" })}
              />
            </div>
          </Card>
          <Card title="Karten" description="Wie bekommen Besucher Karten?">
            <fieldset className="space-y-2">
              <legend className="sr-only">Wie bekommen Besucher Karten?</legend>
              {TICKET_MODES.map((mode) => (
                <label
                  key={mode.value || "keine"}
                  className={cx(
                    "flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition",
                    event.ticketMode === mode.value ? "border-[#d00000] bg-red-50/60" : "border-stone-200 hover:bg-stone-50",
                  )}
                >
                  <input
                    type="radio"
                    name={`ticket-${event.id}`}
                    className="mt-1 h-5 w-5 shrink-0 accent-[#d00000]"
                    checked={event.ticketMode === mode.value}
                    onChange={() => set({ ticketMode: mode.value })}
                  />
                  <span>
                    <span className="block text-base font-medium text-stone-900">{mode.label}</span>
                    <span className="block text-sm text-stone-600">{mode.hint}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            {event.ticketMode === "telefon" ? (
              <div className="mt-4">
                <Field
                  label="Telefonnummer"
                  value={event.ticketLink}
                  onChange={(ticketLink) => set({ ticketLink })}
                  placeholder={contact.phone}
                  hint="Leer lassen für die Nummer der Akademie."
                />
              </div>
            ) : null}
            {event.ticketMode === "vorverkauf" ? (
              <div className="mt-4">
                <Field
                  label="Link zum Vorverkauf"
                  value={event.ticketLink}
                  onChange={(ticketLink) => set({ ticketLink })}
                  placeholder="z. B. www.eventim.de/…"
                  hint="Die Internetadresse, unter der man Karten kaufen kann."
                />
              </div>
            ) : null}
          </Card>
          <Card>
            <Button variant="danger" className="w-full" onClick={remove}>
              Veranstaltung löschen
            </Button>
          </Card>
        </div>
      </div>
    </>
  );
}
