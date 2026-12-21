"use client";

import { useMemo, useState } from "react";
import type { CmsData, TicketRequest } from "@/lib/cms/types";
import type { ApplySaved, Navigate, Route, UpdateData } from "../AdminApp";
import { eventIso, shortDate } from "../model";
import { DataTable, FilterSelect, downloadCsv, type Column, type SortState } from "../table";
import { Button, EmptyState, PageHeader, SearchInput, Segmented, cx } from "../ui";

type Props = { data: CmsData; update: UpdateData; navigate: Navigate; route: Route; applySaved: ApplySaved };
type Filter = "offen" | TicketRequest["status"] | "alle";

const STATUS: { value: TicketRequest["status"]; label: string; className: string }[] = [
  { value: "new", label: "Neu", className: "border-red-300 bg-red-50 text-red-800" },
  { value: "confirmed", label: "Bestätigt", className: "border-emerald-300 bg-emerald-50 text-emerald-800" },
  { value: "done", label: "Erledigt", className: "border-stone-300 bg-stone-100 text-stone-700" },
  { value: "cancelled", label: "Abgesagt", className: "border-amber-300 bg-amber-50 text-amber-900" },
];

const statusLabel = (status: TicketRequest["status"]) => STATUS.find((s) => s.value === status)?.label ?? status;
const isOpen = (t: TicketRequest) => t.status === "new" || t.status === "confirmed";
const formatCreated = (iso: string) =>
  new Date(iso).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function TicketsView({ data, update, navigate, applySaved }: Props) {
  const [filter, setFilter] = useState<Filter>("offen");
  const [eventId, setEventId] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortState>({ key: "eingang", direction: "desc" });

  const [sending, setSending] = useState("");
  const [sendError, setSendError] = useState("");

  const eventsById = useMemo(() => new Map(data.events.map((e) => [e.id, e])), [data.events]);

  // Nur Veranstaltungen, zu denen es Anfragen gibt — sonst wird die Auswahl endlos lang.
  const eventOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const t of data.tickets) {
      if (seen.has(t.eventId)) continue;
      const event = eventsById.get(t.eventId);
      seen.set(t.eventId, event ? `${shortDate(event)} · ${event.title}` : t.eventTitle);
    }
    return [...seen].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label, "de"));
  }, [data.tickets, eventsById]);

  const counts = useMemo(() => {
    const byStatus = (s: TicketRequest["status"]) => data.tickets.filter((t) => t.status === s).length;
    return {
      offen: data.tickets.filter(isOpen).length,
      new: byStatus("new"),
      confirmed: byStatus("confirmed"),
      done: byStatus("done"),
      cancelled: byStatus("cancelled"),
      alle: data.tickets.length,
    };
  }, [data.tickets]);

  const q = query.trim().toLowerCase();
  const list = data.tickets.filter(
    (t) =>
      (filter === "alle" || (filter === "offen" ? isOpen(t) : t.status === filter)) &&
      (!eventId || t.eventId === eventId) &&
      (!q || `${t.name} ${t.email} ${t.phone} ${t.note} ${t.eventTitle}`.toLowerCase().includes(q)),
  );
  const seats = list.filter((t) => t.status !== "cancelled").reduce((sum, t) => sum + t.quantity, 0);

  const setStatus = (id: string, status: TicketRequest["status"]) =>
    update((c) => ({ ...c, tickets: c.tickets.map((t) => (t.id === id ? { ...t, status } : t)) }));

  const sendTickets = async (request: TicketRequest) => {
    setSending(request.id);
    setSendError("");
    const response = await fetch("/api/admin/tickets", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ requestId: request.id }),
    }).catch(() => null);

    if (response?.ok) {
      const { ticket, error } = (await response.json()) as { ticket: TicketRequest | null; error: string | null };
      if (ticket) applySaved((c) => ({ ...c, tickets: c.tickets.map((t) => (t.id === ticket.id ? ticket : t)) }));
      if (error) setSendError(`${request.name}: ${error}`);
    } else {
      setSendError(
        response?.status === 401
          ? "Ihre Sitzung ist abgelaufen. Bitte melden Sie sich neu an."
          : "Die Karten konnten nicht gesendet werden. Bitte versuchen Sie es erneut.",
      );
    }
    setSending("");
  };

  const exportCsv = () =>
    downloadCsv(
      `reservierungen-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Eingang", "Veranstaltung", "Termin", "Vorname", "Nachname", "Plätze", "E-Mail", "Telefon", "Nachricht", "Status"],
      list.map((t) => {
        const event = eventsById.get(t.eventId);
        return [
          formatCreated(t.createdAt),
          event?.title ?? t.eventTitle,
          event ? `${shortDate(event)} ${event.time}`.trim() : "",
          t.firstName,
          t.lastName || t.name,
          t.quantity,
          t.email,
          t.phone,
          t.note,
          statusLabel(t.status),
        ];
      }),
    );

  const columns: Column<TicketRequest>[] = [
    {
      key: "eingang",
      header: "Eingang",
      className: "w-40 whitespace-nowrap",
      sortValue: (t) => t.createdAt,
      cell: (t) => <span className="text-stone-700">{formatCreated(t.createdAt)}</span>,
    },
    {
      key: "veranstaltung",
      header: "Veranstaltung",
      sortValue: (t) => {
        const event = eventsById.get(t.eventId);
        return event ? `${eventIso(event) ?? "9999"} ${event.title}` : `9999 ${t.eventTitle}`;
      },
      cell: (t) => {
        const event = eventsById.get(t.eventId);
        return (
          <>
            {event ? (
              <button
                type="button"
                onClick={() => navigate({ section: "veranstaltungen", id: event.id })}
                className="text-left font-medium text-stone-900 underline-offset-2 hover:text-[#b00000] hover:underline"
              >
                {event.title}
              </button>
            ) : (
              <span className="font-medium text-stone-900">{t.eventTitle}</span>
            )}
            {event ? (
              <span className="block text-sm text-stone-500">
                {shortDate(event)}
                {event.time ? ` · ${event.time}` : ""}
              </span>
            ) : null}
          </>
        );
      },
    },
    {
      key: "name",
      header: "Name",
      sortValue: (t) => `${t.lastName} ${t.name}`.trim().toLowerCase(),
      cell: (t) => (
        <>
          <span className="block font-medium text-stone-900">{t.name}</span>
          {t.note ? (
            <span className="mt-1 block max-w-xs text-sm text-stone-600" title={t.note}>
              „{t.note.length > 90 ? `${t.note.slice(0, 90)} …` : t.note}“
            </span>
          ) : null}
        </>
      ),
    },
    {
      key: "plaetze",
      header: "Plätze",
      className: "text-right whitespace-nowrap",
      sortValue: (t) => t.quantity,
      cell: (t) => <span className="font-medium text-stone-900">{t.quantity}</span>,
    },
    {
      key: "kontakt",
      header: "Kontakt",
      cell: (t) => (
        <span className="flex flex-col gap-0.5">
          <a
            className="text-[#b00000] underline-offset-2 hover:underline"
            href={`mailto:${t.email}?subject=${encodeURIComponent(`Ihre Reservierung: ${t.eventTitle}`)}`}
          >
            {t.email}
          </a>
          {t.phone ? (
            <a className="text-[#b00000] underline-offset-2 hover:underline" href={`tel:${t.phone.replace(/[^\d+]/g, "")}`}>
              {t.phone}
            </a>
          ) : null}
        </span>
      ),
    },
    {
      key: "karten",
      header: "Karten",
      sortValue: (t) => t.sentAt ?? "",
      cell: (t) => (
        <span className="flex flex-col items-start gap-1.5">
          {t.mailError ? <span className="text-sm text-red-700">{t.mailError}</span> : null}
          {t.sentAt ? <span className="text-sm text-stone-600">Gesendet {formatCreated(t.sentAt)}</span> : null}
          {t.checkedIn > 0 ? (
            <span className="text-sm text-emerald-700">
              {t.checkedIn} von {t.quantity} eingelassen
            </span>
          ) : null}
          {isOpen(t) ? (
            <Button
              variant={t.sentAt ? "secondary" : "primary"}
              className="!px-3.5 !py-2 whitespace-nowrap"
              disabled={sending !== ""}
              onClick={() => sendTickets(t)}
            >
              {sending === t.id ? "Sendet …" : t.sentAt ? "Erneut senden" : "Karten senden"}
            </Button>
          ) : null}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      className: "whitespace-nowrap",
      sortValue: (t) => STATUS.findIndex((s) => s.value === t.status),
      cell: (t) => (
        <select
          aria-label={`Status der Anfrage von ${t.name}`}
          value={t.status}
          onChange={(event) => setStatus(t.id, event.target.value as TicketRequest["status"])}
          className={cx(
            "rounded-lg border px-3 py-2 text-base font-medium focus:outline-none focus:ring-2 focus:ring-[#d00000]/20",
            STATUS.find((s) => s.value === t.status)?.className,
          )}
        >
          {STATUS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Reservierungen"
        description="„Karten senden“ bestätigt die Reservierung und schickt die Karten mit QR-Code sofort per E-Mail. Bei „Abgesagt“ werden die Karten ungültig, sobald Sie unten auf „Speichern“ klicken."
        actions={list.length > 0 ? <Button onClick={exportCsv}>Als Excel-Liste herunterladen</Button> : undefined}
      />

      <div className="mb-4">
        <Segmented<Filter>
          value={filter}
          onChange={setFilter}
          options={[
            { value: "offen", label: "Offen", count: counts.offen },
            { value: "new", label: "Neu", count: counts.new },
            { value: "confirmed", label: "Bestätigt", count: counts.confirmed },
            { value: "done", label: "Erledigt", count: counts.done },
            { value: "cancelled", label: "Abgesagt", count: counts.cancelled },
            { value: "alle", label: "Alle", count: counts.alle },
          ]}
        />
      </div>

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="flex w-full flex-col gap-1 sm:w-auto">
          <span className="text-sm font-medium text-stone-700">Suche</span>
          <SearchInput value={query} onChange={setQuery} placeholder="Name, E-Mail, Telefon …" />
        </label>
        <FilterSelect
          label="Veranstaltung"
          value={eventId}
          onChange={setEventId}
          options={[{ value: "", label: "Alle Veranstaltungen" }, ...eventOptions]}
        />
        {q || eventId ? (
          <Button
            variant="ghost"
            onClick={() => {
              setQuery("");
              setEventId("");
            }}
          >
            Filter zurücksetzen
          </Button>
        ) : null}
        {list.length > 0 ? (
          <p className="ml-auto self-center text-base text-stone-700">
            <span className="font-semibold text-stone-900">{list.length}</span> {list.length === 1 ? "Anfrage" : "Anfragen"} ·{" "}
            <span className="font-semibold text-stone-900">{seats}</span> {seats === 1 ? "Platz" : "Plätze"}
          </p>
        ) : null}
      </div>

      {sendError ? (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">
          {sendError}
        </p>
      ) : null}

      {list.length === 0 ? (
        <EmptyState
          title={q || eventId ? "Keine Treffer." : filter === "offen" ? "Keine offenen Anfragen." : "Keine Anfragen."}
          text="Online-Anfragen gibt es nur bei Terminen, bei denen unter „Karten“ „Online reservieren“ gewählt ist."
        />
      ) : (
        <DataTable rows={list} columns={columns} rowKey={(t) => t.id} sort={sort} onSortChange={setSort} resetKey={`${filter}|${q}|${eventId}`} />
      )}
    </>
  );
}
