"use client";

import { useMemo, useState } from "react";
import type { CmsData, ContactRequest } from "@/lib/cms/types";
import type { Navigate, Route, UpdateData } from "../AdminApp";
import { DataTable, downloadCsv, type Column, type SortState } from "../table";
import { Button, EmptyState, PageHeader, SearchInput, Segmented, cx } from "../ui";

type Props = { data: CmsData; update: UpdateData; navigate: Navigate; route: Route };
type Filter = ContactRequest["status"] | "alle";

const STATUS: { value: ContactRequest["status"]; label: string; className: string }[] = [
  { value: "new", label: "Neu", className: "border-red-300 bg-red-50 text-red-800" },
  { value: "done", label: "Erledigt", className: "border-stone-300 bg-stone-100 text-stone-700" },
];

const statusLabel = (status: ContactRequest["status"]) => STATUS.find((s) => s.value === status)?.label ?? status;
const formatCreated = (iso: string) =>
  new Date(iso).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function ContactsView({ data, update }: Props) {
  const [filter, setFilter] = useState<Filter>("new");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortState>({ key: "eingang", direction: "desc" });
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const counts = useMemo(
    () => ({
      new: data.contacts.filter((c) => c.status === "new").length,
      done: data.contacts.filter((c) => c.status === "done").length,
      alle: data.contacts.length,
    }),
    [data.contacts],
  );

  const q = query.trim().toLowerCase();
  const list = data.contacts.filter(
    (c) =>
      (filter === "alle" || c.status === filter) &&
      (!q || `${c.topic} ${c.name} ${c.email} ${c.phone} ${c.message}`.toLowerCase().includes(q)),
  );

  const setStatus = (id: string, status: ContactRequest["status"]) =>
    update((current) => ({ ...current, contacts: current.contacts.map((c) => (c.id === id ? { ...c, status } : c)) }));

  const toggle = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const exportCsv = () =>
    downloadCsv(
      `anfragen-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Eingang", "Betreff", "Name", "E-Mail", "Telefon", "Nachricht", "Status"],
      list.map((c) => [formatCreated(c.createdAt), c.topic, c.name, c.email, c.phone, c.message, statusLabel(c.status)]),
    );

  const columns: Column<ContactRequest>[] = [
    {
      key: "eingang",
      header: "Eingang",
      className: "w-40 whitespace-nowrap",
      sortValue: (c) => c.createdAt,
      cell: (c) => <span className="text-stone-700">{formatCreated(c.createdAt)}</span>,
    },
    {
      key: "betreff",
      header: "Betreff",
      sortValue: (c) => c.topic.toLowerCase(),
      cell: (c) => <span className="font-medium text-stone-900">{c.topic}</span>,
    },
    {
      key: "nachricht",
      header: "Name und Nachricht",
      sortValue: (c) => c.name.toLowerCase(),
      cell: (c) => {
        const long = c.message.length > 160;
        const open = expanded.has(c.id);
        return (
          <>
            <span className="block font-medium text-stone-900">{c.name}</span>
            <span className="mt-1 block max-w-md whitespace-pre-line text-sm text-stone-600">
              {long && !open ? `${c.message.slice(0, 160)} …` : c.message}
            </span>
            {long ? (
              <button type="button" onClick={() => toggle(c.id)} className="mt-1 text-sm text-[#b00000] underline-offset-2 hover:underline">
                {open ? "Weniger anzeigen" : "Ganze Nachricht lesen"}
              </button>
            ) : null}
          </>
        );
      },
    },
    {
      key: "kontakt",
      header: "Kontakt",
      cell: (c) => (
        <span className="flex flex-col gap-0.5">
          <a
            className="text-[#b00000] underline-offset-2 hover:underline"
            href={`mailto:${c.email}?subject=${encodeURIComponent(`Ihre Anfrage: ${c.topic}`)}`}
          >
            {c.email}
          </a>
          {c.phone ? (
            <a className="text-[#b00000] underline-offset-2 hover:underline" href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>
              {c.phone}
            </a>
          ) : null}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      className: "whitespace-nowrap",
      sortValue: (c) => STATUS.findIndex((s) => s.value === c.status),
      cell: (c) => (
        <select
          aria-label={`Status der Anfrage von ${c.name}`}
          value={c.status}
          onChange={(event) => setStatus(c.id, event.target.value as ContactRequest["status"])}
          className={cx(
            "rounded-lg border px-3 py-2 text-base font-medium focus:outline-none focus:ring-2 focus:ring-[#d00000]/20",
            STATUS.find((s) => s.value === c.status)?.className,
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
        title="Anfragen"
        description="Nachrichten aus dem Kontaktformular der Website (Studium, Raummiete). Antworten Sie per E-Mail oder Telefon und stellen Sie danach den Status auf „Erledigt“. Danach unten auf „Speichern“ klicken."
        actions={list.length > 0 ? <Button onClick={exportCsv}>Als Excel-Liste herunterladen</Button> : undefined}
      />

      <div className="mb-4">
        <Segmented<Filter>
          value={filter}
          onChange={setFilter}
          options={[
            { value: "new", label: "Neu", count: counts.new },
            { value: "done", label: "Erledigt", count: counts.done },
            { value: "alle", label: "Alle", count: counts.alle },
          ]}
        />
      </div>

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="flex w-full flex-col gap-1 sm:w-auto">
          <span className="text-sm font-medium text-stone-700">Suche</span>
          <SearchInput value={query} onChange={setQuery} placeholder="Name, E-Mail, Betreff …" />
        </label>
        {q ? (
          <Button variant="ghost" onClick={() => setQuery("")}>
            Suche zurücksetzen
          </Button>
        ) : null}
      </div>

      {list.length === 0 ? (
        <EmptyState
          title={q ? "Keine Treffer." : filter === "new" ? "Keine neuen Anfragen." : "Keine Anfragen."}
          text="Anfragen kommen über die Knöpfe „Anfrage senden“ und „Mietanfrage senden“ auf der Website."
        />
      ) : (
        <DataTable rows={list} columns={columns} rowKey={(c) => c.id} sort={sort} onSortChange={setSort} resetKey={`${filter}|${q}`} />
      )}
    </>
  );
}
