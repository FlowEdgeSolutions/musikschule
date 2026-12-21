"use client";

import { useMemo, useState } from "react";
import type { CmsData, CmsEvent, TicketMode } from "@/lib/cms/types";
import { formatGermanDate, parseCmsDate } from "@/lib/dates";
import { eventPath } from "@/lib/events";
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
import { EventImages } from "./EventImages";
import { Badge, Button, Card, EmptyState, Field, PageHeader, SearchInput, Segmented, Toggle, cx } from "../ui";
import { DataTable, FilterSelect, type Column, type SortState } from "../table";

type Props = { data: CmsData; update: UpdateData; navigate: Navigate; route: Route };
type Filter = "kommend" | "vergangen" | "entwuerfe" | "alle";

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

const modeLabels = (event: CmsEvent) => TICKET_MODES.filter((m) => event.ticketModes.includes(m.value)).map((m) => m.short);

function EventList({ data, update, navigate }: Omit<Props, "route">) {
  const [filter, setFilter] = useState<Filter>("kommend");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [ticketMode, setTicketMode] = useState("");
  const [sort, setSort] = useState<SortState>({ key: "datum", direction: "asc" });

  const groups = useMemo(() => {
    const published = data.events.filter((e) => e.status === "published");
    return {
      kommend: sortEventsChronologically(published.filter((e) => !isPastEvent(e))),
      vergangen: sortEventsChronologically(published.filter((e) => isPastEvent(e))).reverse(),
      entwuerfe: sortEventsChronologically(data.events.filter((e) => e.status === "draft")),
      alle: sortEventsChronologically(data.events),
    };
  }, [data.events]);

  const requestCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of data.tickets) {
      if (t.status === "cancelled") continue;
      counts.set(t.eventId, (counts.get(t.eventId) ?? 0) + t.quantity);
    }
    return counts;
  }, [data.tickets]);

  const categoryOptions = useMemo(
    () => [...new Set([...CATEGORIES, ...data.events.map((e) => e.category).filter(Boolean)])],
    [data.events],
  );

  // Vergangene zuerst die neuesten, sonst chronologisch.
  const changeFilter = (next: Filter) => {
    setFilter(next);
    setSort({ key: "datum", direction: next === "vergangen" || next === "alle" ? "desc" : "asc" });
  };

  const q = query.trim().toLowerCase();
  const list = groups[filter].filter(
    (e) =>
      (!category || e.category === category) &&
      (ticketMode === "" || (ticketMode === "none" ? e.ticketModes.length === 0 : e.ticketModes.some((m) => m === ticketMode))) &&
      (!q || `${e.title} ${e.category} ${e.date} ${e.location} ${e.description}`.toLowerCase().includes(q)),
  );
  const filtersActive = Boolean(q || category || ticketMode);

  const columns: Column<CmsEvent>[] = [
    {
      key: "datum",
      header: "Datum",
      className: "w-44 whitespace-nowrap",
      sortValue: (e) => `${eventIso(e) ?? "0000"} ${timeToInput(e.time)}`,
      cell: (e) => (
        <>
          <span className="text-stone-800">{shortDate(e)}</span>
          {e.time ? <span className="block text-sm text-stone-500">{e.time}</span> : null}
        </>
      ),
    },
    {
      key: "titel",
      header: "Veranstaltung",
      sortValue: (e) => e.title.toLowerCase(),
      cell: (e) => (
        <>
          <span className="block font-medium text-stone-900">{e.title || "Ohne Titel"}</span>
          {e.location ? <span className="text-sm text-stone-500">{e.location}</span> : null}
        </>
      ),
    },
    { key: "art", header: "Art", className: "whitespace-nowrap", sortValue: (e) => e.category, cell: (e) => e.category },
    {
      key: "karten",
      header: "Karten",
      className: "whitespace-nowrap",
      sortValue: (e) => modeLabels(e).join(" ") || "~",
      cell: (e) =>
        e.ticketModes.length > 0 ? (
          <span className="flex flex-wrap gap-1.5 md:flex-col md:items-start">
            {modeLabels(e).map((label) => (
              <Badge key={label} tone="blue">
                {label}
              </Badge>
            ))}
          </span>
        ) : (
          <span className="text-sm text-stone-400">keine Angabe</span>
        ),
    },
    {
      key: "plaetze",
      header: "Reserviert",
      isEmpty: (e) => !requestCounts.get(e.id),
      className: "whitespace-nowrap text-right",
      sortValue: (e) => requestCounts.get(e.id) ?? 0,
      cell: (e) => {
        const count = requestCounts.get(e.id);
        return count ? <span className="font-medium text-stone-900">{e.capacity > 0 ? `${count} von ${e.capacity}` : `${count} ${count === 1 ? "Platz" : "Plätze"}`}</span> : <span className="text-stone-400">–</span>;
      },
    },
    {
      key: "status",
      header: "Hinweis",
      isEmpty: (e) => e.status !== "draft" && eventIso(e) !== null,
      cell: (e) => (
        <span className="flex flex-wrap gap-1.5">
          {e.status === "draft" ? <Badge tone="gray">Nicht sichtbar</Badge> : null}
          {!eventIso(e) ? <Badge tone="amber">Datum prüfen</Badge> : null}
        </span>
      ),
    },
  ];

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

      <div className="mb-4">
        <Segmented<Filter>
          value={filter}
          onChange={changeFilter}
          options={[
            { value: "kommend", label: "Kommend", count: groups.kommend.length },
            { value: "vergangen", label: "Vergangen", count: groups.vergangen.length },
            { value: "entwuerfe", label: "Nicht sichtbar", count: groups.entwuerfe.length },
            { value: "alle", label: "Alle", count: groups.alle.length },
          ]}
        />
      </div>

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="flex w-full flex-col gap-1 sm:w-auto">
          <span className="text-sm font-medium text-stone-700">Suche</span>
          <SearchInput value={query} onChange={setQuery} placeholder="Titel, Ort, Mitwirkende …" />
        </label>
        <FilterSelect
          label="Art"
          value={category}
          onChange={setCategory}
          options={[{ value: "", label: "Alle Arten" }, ...categoryOptions.map((c) => ({ value: c, label: c }))]}
        />
        <FilterSelect
          label="Karten"
          value={ticketMode}
          onChange={setTicketMode}
          options={[
            { value: "", label: "Alle" },
            ...TICKET_MODES.map((m) => ({ value: m.value, label: m.short })),
            { value: "none", label: "Keine Angabe" },
          ]}
        />
        {filtersActive ? (
          <Button
            variant="ghost"
            onClick={() => {
              setQuery("");
              setCategory("");
              setTicketMode("");
            }}
          >
            Filter zurücksetzen
          </Button>
        ) : null}
      </div>

      {list.length === 0 ? (
        <EmptyState
          title={filtersActive ? "Keine Treffer." : filter === "kommend" ? "Keine kommenden Termine." : filter === "entwuerfe" ? "Alle Termine sind sichtbar." : "Keine Termine."}
          text={filter === "kommend" && !filtersActive ? "Legen Sie eine neue Veranstaltung an — sie erscheint dann auf der Startseite." : undefined}
          action={filter === "kommend" && !filtersActive ? <Button variant="primary" onClick={addEvent}>Neue Veranstaltung</Button> : undefined}
        />
      ) : (
        <DataTable
          rows={list}
          columns={columns}
          rowKey={(e) => e.id}
          sort={sort}
          onSortChange={setSort}
          onRowClick={(e) => navigate({ section: "veranstaltungen", id: e.id })}
          resetKey={`${filter}|${q}|${category}|${ticketMode}`}
        />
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

  const toggleMode = (mode: TicketMode) =>
    set({ ticketModes: event.ticketModes.includes(mode) ? event.ticketModes.filter((m) => m !== mode) : [...event.ticketModes, mode] });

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
        actions={
          event.status === "published" && event.title ? (
            <a href={eventPath(event)} target="_blank" rel="noopener" className="text-base font-medium text-[#b00000] underline underline-offset-4">
              Seite ansehen
            </a>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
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
              <Field label="Kurztext" rows={3} value={event.description} onChange={(description) => set({ description })} hint="Zwei bis drei Sätze für die Startseite und die Übersicht." />
              <Field
                label="Ausführlicher Text"
                rows={14}
                value={event.body}
                onChange={(body) => set({ body })}
                placeholder="Programm, Mitwirkende, Einführung …"
                hint="Steht auf der eigenen Seite der Veranstaltung. Leerzeile = neuer Absatz, ## am Zeilenanfang = Zwischenüberschrift. Leer lassen, dann erscheint dort der Kurztext."
              />
            </div>
          </Card>
          <EventImages images={event.images} onChange={(images) => set({ images })} />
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
          <Card title="Karten" description="Wie bekommen Besucher Karten? Sie können mehreres ankreuzen.">
            <fieldset className="space-y-2">
              <legend className="sr-only">Wie bekommen Besucher Karten?</legend>
              {TICKET_MODES.map((mode) => {
                const checked = event.ticketModes.includes(mode.value);
                return (
                  <div
                    key={mode.value}
                    className={cx("rounded-lg border transition", checked ? "border-[#d00000] bg-red-50/60" : "border-stone-200 hover:bg-stone-50")}
                  >
                    <label className="flex cursor-pointer items-start gap-3 px-4 py-3">
                      <input
                        type="checkbox"
                        className="mt-1 h-5 w-5 shrink-0 accent-[#d00000]"
                        checked={checked}
                        onChange={() => toggleMode(mode.value)}
                      />
                      <span>
                        <span className="block text-base font-medium text-stone-900">{mode.label}</span>
                        <span className="block text-sm text-stone-600">{mode.hint}</span>
                      </span>
                    </label>
                    {checked && mode.value === "telefon" ? (
                      <div className="px-4 pb-4">
                        <Field
                          label="Telefonnummer"
                          type="tel"
                          value={event.ticketPhone}
                          onChange={(ticketPhone) => set({ ticketPhone })}
                          placeholder={contact.phone}
                          hint="Leer lassen für die Nummer der Akademie."
                        />
                      </div>
                    ) : null}
                    {checked && mode.value === "vorverkauf" ? (
                      <div className="px-4 pb-4">
                        <Field
                          label="Link zum Vorverkauf"
                          value={event.ticketLink}
                          onChange={(ticketLink) => set({ ticketLink })}
                          placeholder="z. B. www.eventim.de/…"
                          hint="Die Internetadresse, unter der man Karten kaufen kann."
                        />
                      </div>
                    ) : null}
                    {checked && mode.value === "online" ? (
                      <div className="space-y-3 px-4 pb-4">
                        <Field
                          label="Plätze für Online-Reservierungen"
                          type="number"
                          value={event.capacity ? String(event.capacity) : ""}
                          onChange={(value) => set({ capacity: Math.min(10_000, Math.max(0, Math.floor(Number(value)) || 0)) })}
                          placeholder="unbegrenzt"
                          hint="Sind alle vergeben, zeigt die Website „ausgebucht“."
                        />
                        <Toggle
                          label="Karten sofort senden"
                          description={
                            event.autoTickets
                              ? "Gäste bekommen ihre Karten direkt nach der Reservierung."
                              : "Sie prüfen jede Reservierung und senden die Karten selbst."
                          }
                          checked={event.autoTickets}
                          onChange={(autoTickets) => set({ autoTickets })}
                        />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </fieldset>
            {event.ticketModes.length === 0 ? (
              <p className="mt-3 text-sm text-stone-600">Nichts ausgewählt: Auf der Website erscheint kein Hinweis zu Karten.</p>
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
