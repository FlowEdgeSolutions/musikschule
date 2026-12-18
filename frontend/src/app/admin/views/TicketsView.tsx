"use client";

import { useState } from "react";
import type { CmsData, TicketRequest } from "@/lib/cms/types";
import type { Navigate, Route, UpdateData } from "../AdminApp";
import { Badge, EmptyState, PageHeader, Segmented, cx } from "../ui";

type Props = { data: CmsData; update: UpdateData; navigate: Navigate; route: Route };
type Filter = "offen" | "alle";

const STATUS: { value: TicketRequest["status"]; label: string; tone: "red" | "green" | "gray" | "amber" }[] = [
  { value: "new", label: "Neu", tone: "red" },
  { value: "confirmed", label: "Bestätigt", tone: "green" },
  { value: "done", label: "Erledigt", tone: "gray" },
  { value: "cancelled", label: "Abgesagt", tone: "amber" },
];

export function TicketsView({ data, update }: Props) {
  const [filter, setFilter] = useState<Filter>("offen");
  const open = data.tickets.filter((t) => t.status === "new" || t.status === "confirmed");
  const list = filter === "offen" ? open : data.tickets;

  const setStatus = (id: string, status: TicketRequest["status"]) =>
    update((c) => ({ ...c, tickets: c.tickets.map((t) => (t.id === id ? { ...t, status } : t)) }));

  return (
    <>
      <PageHeader
        title="Reservierungen"
        description="Anfragen von Besuchern. Antworten Sie per E-Mail oder Telefon und klicken Sie danach auf „Bestätigt“ oder „Erledigt“."
      />

      <div className="mb-4">
        <Segmented<Filter>
          value={filter}
          onChange={setFilter}
          options={[
            { value: "offen", label: "Offen", count: open.length },
            { value: "alle", label: "Alle", count: data.tickets.length },
          ]}
        />
      </div>

      {list.length === 0 ? (
        <EmptyState
          title={filter === "offen" ? "Keine offenen Anfragen." : "Noch keine Anfragen."}
          text="Online-Anfragen gibt es nur bei Terminen, bei denen unter „Karten“ „Online reservieren“ gewählt ist."
        />
      ) : (
        <ul className="space-y-3">
          {list.map((ticket) => {
            const current = STATUS.find((s) => s.value === ticket.status) ?? STATUS[0];
            return (
              <li key={ticket.id} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-stone-600">
                      {new Date(ticket.createdAt).toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" })} · {ticket.eventTitle}
                    </p>
                    <p className="mt-1 text-lg font-medium text-stone-900">
                      {ticket.name} <span className="text-base font-normal text-stone-500">· {ticket.quantity} {ticket.quantity === 1 ? "Platz" : "Plätze"}</span>
                    </p>
                  </div>
                  <Badge tone={current.tone}>{current.label}</Badge>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-base">
                  <a className="text-[#b00000] underline-offset-2 hover:underline" href={`mailto:${ticket.email}?subject=${encodeURIComponent(`Ihre Reservierung: ${ticket.eventTitle}`)}`}>
                    {ticket.email}
                  </a>
                  {ticket.phone ? (
                    <a className="text-[#b00000] underline-offset-2 hover:underline" href={`tel:${ticket.phone.replace(/[^\d+]/g, "")}`}>
                      {ticket.phone}
                    </a>
                  ) : null}
                </div>

                {ticket.note ? <p className="mt-3 rounded-lg bg-stone-50 px-4 py-3 text-base text-stone-700">{ticket.note}</p> : null}

                <div className="mt-4 flex flex-wrap gap-2">
                  {STATUS.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setStatus(ticket.id, s.value)}
                      className={cx(
                        "rounded-lg border px-4 py-2.5 text-base transition",
                        ticket.status === s.value ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 text-stone-700 hover:bg-stone-50",
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
