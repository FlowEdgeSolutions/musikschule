import type { Metadata } from "next";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { contact } from "@/components/schnittke/contact";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { venue } from "@/lib/tickets/mail";
import { findTicketByToken, ticketUrl } from "@/lib/tickets/store";
import { formatCode } from "@/lib/tickets/types";
import { CheckInButton, PrintButton } from "./TicketButtons";
import "./karte.css";

export const dynamic = "force-dynamic";

// Wer die Adresse kennt, hat die Karte: nicht in Suchmaschinen und nicht als Herkunft an andere Seiten weitergeben.
export const metadata: Metadata = {
  title: "Eintrittskarte",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const TOKEN = /^[A-Za-z0-9_-]{22}$/;

export default async function KartePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const found = TOKEN.test(token) ? await findTicketByToken(token) : null;
  if (!found) notFound();

  const { ticket, request, event } = found;
  const cancelled = request.status === "cancelled";
  const [qr, isAdmin] = await Promise.all([QRCode.toString(ticketUrl(token), { type: "svg", margin: 1 }), isAdminAuthenticated()]);

  return (
    <main className="karte">
      <article className="karte__sheet">
        <p className="karte__brand">Alfred Schnittke Akademie International</p>
        <h1>{event?.title ?? request.eventTitle}</h1>
        <dl>
          {event?.date ? (
            <div>
              <dt>Wann</dt>
              <dd>{[event.date, event.time].filter(Boolean).join(", ")}</dd>
            </div>
          ) : null}
          <div>
            <dt>Wo</dt>
            <dd>{venue(event?.location ?? "")}</dd>
          </div>
          <div>
            <dt>Reserviert für</dt>
            <dd>
              {request.name}, Karte {ticket.number} von {request.quantity}
            </dd>
          </div>
          {event?.seatsLabel ? (
            <div>
              <dt>Preis</dt>
              <dd>{event.seatsLabel}</dd>
            </div>
          ) : null}
        </dl>

        {cancelled ? (
          <p className="karte__state">Diese Karte ist abgesagt und gilt nicht mehr.</p>
        ) : (
          <>
            {/* Selbst erzeugtes SVG aus der Adresse der Karte, keine Nutzereingaben. */}
            <div className="karte__qr" role="img" aria-label="QR-Code für den Einlass" dangerouslySetInnerHTML={{ __html: qr }} />
            <p className="karte__code">{formatCode(ticket.code)}</p>
            {ticket.checkedInAt ? <p className="karte__state">Diese Karte wurde bereits eingelöst.</p> : <PrintButton />}
          </>
        )}
        {isAdmin && !cancelled && !ticket.checkedInAt ? <CheckInButton code={ticket.code} /> : null}
        <p className="karte__contact">
          Fragen? <a href={contact.phoneHref}>{contact.phone}</a>
        </p>
      </article>
    </main>
  );
}
