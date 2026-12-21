import Link from "next/link";
import type { CmsEvent } from "@/lib/cms/types";
import { eventPath } from "@/lib/events";
import { EventImage } from "./EventImage";
import "./events.css";

/** Karte eines Termins mit Bild; die ganze Karte führt zur Terminseite. */
export const EventCard = ({ event }: { event: CmsEvent }) => (
  <article className="event-card">
    <Link href={eventPath(event)}>
      <div className="event-card__image">
        <EventImage event={event} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" />
      </div>
      <div className="event-card__body">
        <p className="event-card__date">{[event.date, event.time].filter(Boolean).join(" · ")}</p>
        <h3>{event.title}</h3>
        {event.description ? <p className="event-card__text">{event.description}</p> : null}
        <span className="event-card__more">Mehr erfahren →</span>
      </div>
    </Link>
  </article>
);
