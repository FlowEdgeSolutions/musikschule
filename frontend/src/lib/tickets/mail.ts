import nodemailer from "nodemailer";
import QRCode from "qrcode";
import { contact } from "@/components/schnittke/contact";
import { formatCode } from "./types";

type TicketMail = {
  to: { name: string; address: string };
  event: { title: string; date: string; time: string; location: string; price: string };
  tickets: { number: number; code: string; url: string }[];
};

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const venue = (location: string) => location.trim() || `${contact.street}, ${contact.postalCode} ${contact.city}`;

/**
 * Verschickt die Karten. Gibt null zurück oder den Grund, warum es nicht ging —
 * die Reservierung selbst bleibt davon unberührt und lässt sich im Admin erneut senden.
 */
export const sendTicketMail = async ({ to, event, tickets }: TicketMail): Promise<string | null> => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM } = process.env;
  if (!SMTP_HOST) return "Der E-Mail-Versand ist auf dem Server noch nicht eingerichtet.";

  const port = Number(SMTP_PORT || 587);
  const from = MAIL_FROM || SMTP_USER || contact.email;
  const when = [event.date, event.time].filter(Boolean).join(", ");
  const where = venue(event.location);
  const many = tickets.length > 1;
  const intro = many
    ? `hier sind Ihre ${tickets.length} Eintrittskarten. Jede Person braucht eine eigene Karte.`
    : "hier ist Ihre Eintrittskarte.";
  const hint = "Zeigen Sie den QR-Code am Einlass auf dem Handy oder ausgedruckt vor.";
  const details = [event.title, when, where, event.price].filter(Boolean);

  try {
    // Als angehängte Bilder (cid:), denn eingebettete data:-Bilder zeigt Gmail nicht an.
    const images = await Promise.all(tickets.map((ticket) => QRCode.toBuffer(ticket.url, { width: 440, margin: 2 })));

    const cards = tickets
      .map(
        (ticket, index) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #dddddd;margin-top:20px"><tr><td align="center" style="padding:24px">
<p style="margin:0 0 4px;font-size:13px;color:#666666">Karte ${ticket.number} von ${tickets.length}</p>
<img src="cid:karte-${index + 1}@schnittke-akademie.de" width="220" height="220" alt="QR-Code der Karte ${formatCode(ticket.code)}" style="display:block;margin:0 auto">
<p style="margin:8px 0 12px;font-size:20px;letter-spacing:2px;font-weight:bold">${formatCode(ticket.code)}</p>
<a href="${ticket.url}" style="color:#b00000">Karte öffnen und drucken</a>
</td></tr></table>`,
      )
      .join("");

    const html = `<!doctype html><html lang="de"><body style="margin:0;background:#f4f4f4">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-top:4px solid #d00000;font-family:Arial,Helvetica,sans-serif;color:#1a1a1a"><tr><td style="padding:28px 24px;font-size:16px;line-height:1.55">
<p style="margin:0 0 20px;font-weight:bold">Alfred Schnittke Akademie International</p>
<p style="margin:0 0 12px">Guten Tag ${escapeHtml(to.name)},</p>
<p style="margin:0 0 20px">${intro} ${hint}</p>
<h1 style="margin:0 0 8px;font-family:Georgia,serif;font-size:24px;line-height:1.25;font-weight:normal">${escapeHtml(event.title)}</h1>
<p style="margin:0">${details.slice(1).map(escapeHtml).join("<br>")}</p>
${cards}
<p style="margin:24px 0 0">Sie können doch nicht kommen? Antworten Sie einfach auf diese E-Mail oder rufen Sie an: ${contact.phone}. Dann geben wir Ihren Platz weiter.</p>
<p style="margin:20px 0 0;font-size:13px;color:#666666">${contact.organisation}<br>${contact.street}, ${contact.postalCode} ${contact.city}</p>
</td></tr></table></td></tr></table></body></html>`;

    const text = [
      `Guten Tag ${to.name},`,
      `${intro} ${hint}`,
      details.join("\n"),
      ...tickets.map((ticket) => `Karte ${ticket.number} von ${tickets.length}: ${formatCode(ticket.code)}\n${ticket.url}`),
      `Sie können doch nicht kommen? Antworten Sie einfach auf diese E-Mail oder rufen Sie an: ${contact.phone}.`,
      `${contact.organisation}\n${contact.street}, ${contact.postalCode} ${contact.city}`,
    ].join("\n\n");

    const transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      // 465 ist von Anfang an verschlüsselt; auf anderen Ports wird STARTTLS verlangt.
      secure: port === 465,
      requireTLS: port !== 465 && process.env.NODE_ENV === "production",
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });

    await transport.sendMail({
      from: { name: "Alfred Schnittke Akademie", address: from },
      to,
      replyTo: contact.email,
      subject: `${many ? "Ihre Karten" : "Ihre Karte"}: ${event.title}`,
      text,
      html,
      attachments: images.map((content, index) => ({
        filename: `karte-${index + 1}.png`,
        content,
        contentType: "image/png",
        contentDisposition: "inline",
        cid: `karte-${index + 1}@schnittke-akademie.de`,
      })),
    });
    return null;
  } catch (error) {
    // Ohne Empfänger protokollieren; die Einzelheiten stehen nur im Server-Log.
    console.error("[karten] Versand fehlgeschlagen:", error instanceof Error ? error.message : error);
    return "Die E-Mail konnte nicht verschickt werden.";
  }
};
