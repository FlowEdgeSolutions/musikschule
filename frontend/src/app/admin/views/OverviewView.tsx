"use client";

import { isUpcoming } from "@/lib/dates";
import type { CmsData } from "@/lib/cms/types";
import type { Navigate, Route, UpdateData } from "../AdminApp";
import { ColumnChart, StackedBars, type StackSegment } from "../charts";
import { newEvent, newPost, shortDate, sortEventsChronologically } from "../model";
import { eventsPerMonth, seatsPerEvent, seatsPerWeek } from "../stats";
import { Badge, Button, Card, PageHeader } from "../ui";

const SEAT_SEGMENTS: StackSegment[] = [
  { key: "new", label: "Neu", color: "#d00000" },
  { key: "confirmed", label: "Bestätigt", color: "#059669" },
  { key: "done", label: "Erledigt", color: "#a8a29e" },
];

type Props = {
  data: CmsData;
  update: UpdateData;
  navigate: Navigate;
  route: Route;
  counts: { upcoming: number; newTickets: number; newContacts: number };
};

export function OverviewView({ data, update, navigate, counts }: Props) {
  const next = sortEventsChronologically(data.events.filter((e) => e.status === "published" && isUpcoming(e.date))).slice(0, 5);
  const drafts = data.events.filter((e) => e.status === "draft").length + data.posts.filter((p) => p.status === "draft").length;

  const addEvent = () => {
    const event = newEvent();
    update((c) => ({ ...c, events: [event, ...c.events] }));
    navigate({ section: "veranstaltungen", id: event.id });
  };

  const addPost = () => {
    const post = newPost();
    update((c) => ({ ...c, posts: [post, ...c.posts] }));
    navigate({ section: "beitraege", id: post.id });
  };

  const stats = [
    { label: "Kommende Termine", value: counts.upcoming, hint: "auf der Website sichtbar", onClick: () => navigate({ section: "veranstaltungen" }) },
    { label: "Neue Reservierungen", value: counts.newTickets, hint: "noch nicht bearbeitet", onClick: () => navigate({ section: "reservierungen" }), highlight: counts.newTickets > 0 },
    { label: "Neue Anfragen", value: counts.newContacts, hint: "aus dem Kontaktformular", onClick: () => navigate({ section: "anfragen" }), highlight: counts.newContacts > 0 },
    { label: "Nicht sichtbar", value: drafts, hint: "versteckte Termine und Beiträge", onClick: () => navigate({ section: "veranstaltungen" }) },
  ];

  return (
    <>
      <PageHeader
        title="Willkommen"
        description="Was möchten Sie tun? Wählen Sie im Menü einen Bereich oder legen Sie hier direkt etwas Neues an."
        actions={
          <>
            <Button onClick={addPost}>Neuer Beitrag</Button>
            <Button variant="primary" onClick={addEvent}>
              Neue Veranstaltung
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={stat.onClick}
            className="rounded-xl border border-stone-200 bg-white p-4 text-left sm:p-5 shadow-sm transition hover:border-stone-300 hover:shadow"
          >
            <span className={stat.highlight ? "text-3xl font-semibold text-[#d00000]" : "text-3xl font-semibold text-stone-900"}>{stat.value}</span>
            <span className="mt-1 block text-base font-medium text-stone-800">{stat.label}</span>
            <span className="block text-sm text-stone-600">{stat.hint}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Reservierte Plätze pro Woche" description="Online-Anfragen der letzten 12 Wochen, ohne abgesagte. Rot ist die laufende Woche.">
          <ColumnChart
            data={seatsPerWeek(data)}
            caption="Reservierte Plätze pro Woche"
            labelHeader="Woche ab"
            valueHeader="Plätze und Anfragen"
            empty="In den letzten 12 Wochen sind keine Reservierungen eingegangen."
          />
        </Card>
        <Card title="Termine pro Monat" description="Veröffentlichte Termine der nächsten 12 Monate. So sehen Sie, wo das Programm noch Lücken hat.">
          <ColumnChart
            data={eventsPerMonth(data)}
            caption="Veröffentlichte Termine pro Monat"
            labelHeader="Monat"
            valueHeader="Termine"
            empty="Für die nächsten 12 Monate sind noch keine Termine veröffentlicht."
          />
        </Card>
      </div>

      <Card
        title="Reservierungen je Veranstaltung"
        description="Kommende Termine mit Online-Reservierung. Abgesagte Anfragen zählen nicht mit."
        className="mt-6"
      >
        <StackedBars
          segments={SEAT_SEGMENTS}
          rows={seatsPerEvent(data, (event) => navigate({ section: "veranstaltungen", id: event.id }))}
          unit={["Platz", "Plätze"]}
          empty="Zurzeit gibt es keine kommenden Termine mit Online-Reservierung."
        />
        {data.tickets.length > 0 ? (
          <div className="mt-6 border-t border-stone-100 pt-4">
            <Button variant="ghost" onClick={() => navigate({ section: "reservierungen" })}>
              Alle Reservierungen ansehen <span aria-hidden>→</span>
            </Button>
          </div>
        ) : null}
      </Card>

      <Card title="Die nächsten Termine" className="mt-6">
        {next.length === 0 ? (
          <p className="text-base text-stone-600">Zurzeit stehen keine Termine auf der Website. Legen Sie eine neue Veranstaltung an.</p>
        ) : (
          <ul className="-mx-2 divide-y divide-stone-100">
            {next.map((event) => (
              <li key={event.id}>
                <button
                  type="button"
                  onClick={() => navigate({ section: "veranstaltungen", id: event.id })}
                  className="flex w-full flex-col items-start gap-x-4 gap-y-1 rounded-lg px-2 py-3 sm:flex-row sm:items-center text-left hover:bg-stone-50"
                >
                  <span className="shrink-0 text-base sm:w-36 text-stone-600">{shortDate(event)}</span>
                  <span className="flex-1 font-medium text-stone-900">{event.title || "Ohne Titel"}</span>
                  {event.ticketModes.includes("online") ? <Badge tone="blue">Online-Reservierung</Badge> : null}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
