"use client";

import { isUpcoming } from "@/lib/dates";
import type { CmsData } from "@/lib/cms/types";
import type { Navigate, Route, UpdateData } from "../AdminApp";
import { newEvent, newPost, shortDate, sortEventsChronologically } from "../model";
import { Badge, Button, Card, PageHeader } from "../ui";

type Props = {
  data: CmsData;
  update: UpdateData;
  navigate: Navigate;
  route: Route;
  counts: { upcoming: number; newTickets: number };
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
    { label: "Nicht sichtbar", value: drafts, hint: "versteckte Termine und Beiträge", onClick: () => navigate({ section: "veranstaltungen" }) },
  ];

  return (
    <>
      <PageHeader
        title="Willkommen"
        description="Was möchten Sie tun? Wählen Sie links einen Bereich oder legen Sie hier direkt etwas Neues an."
        actions={
          <>
            <Button onClick={addPost}>Neuer Beitrag</Button>
            <Button variant="primary" onClick={addEvent}>
              Neue Veranstaltung
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={stat.onClick}
            className="rounded-xl border border-stone-200 bg-white p-5 text-left shadow-sm transition hover:border-stone-300 hover:shadow"
          >
            <span className={stat.highlight ? "text-3xl font-semibold text-[#d00000]" : "text-3xl font-semibold text-stone-900"}>{stat.value}</span>
            <span className="mt-1 block text-base font-medium text-stone-800">{stat.label}</span>
            <span className="block text-sm text-stone-600">{stat.hint}</span>
          </button>
        ))}
      </div>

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
                  className="flex w-full items-center gap-4 rounded-lg px-2 py-3 text-left hover:bg-stone-50"
                >
                  <span className="w-36 shrink-0 text-base text-stone-600">{shortDate(event)}</span>
                  <span className="flex-1 font-medium text-stone-900">{event.title || "Ohne Titel"}</span>
                  {event.ticketMode === "online" ? <Badge tone="blue">Online-Reservierung</Badge> : null}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
