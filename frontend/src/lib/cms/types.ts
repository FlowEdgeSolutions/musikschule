export type PublishStatus = "draft" | "published";

export type TicketStatus = "new" | "confirmed" | "cancelled" | "done";

export type SiteContent = {
  heroEyebrow: string;
  heroTitleLine1: string;
  heroTitleAccent: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  aboutKicker: string;
  aboutTitleLine1: string;
  aboutTitleAccent: string;
  aboutLead: string;
};

export type CmsEvent = {
  id: string;
  title: string;
  category: string;
  date: string;
  time: string;
  location: string;
  /** Kurztext für Listen und Karten. */
  description: string;
  /** Ausführlicher Text der Terminseite (Formatierung wie bei Beiträgen, siehe RichText). */
  body: string;
  /** Bilder und Plakate, das erste ist das Titelbild. */
  images: string[];
  seatsLabel: string;
  color: string;
  status: PublishStatus;
  /** Alle Wege zu Karten; leer = kein Hinweis auf der Website. */
  ticketModes: TicketMode[];
  /** Nummer für "telefon"; leer = Nummer der Akademie. */
  ticketPhone: string;
  /** Adresse für "vorverkauf". */
  ticketLink: string;
  /** Plätze für die Online-Reservierung; 0 = unbegrenzt. */
  capacity: number;
  /** true: Karten gehen sofort per E-Mail raus. false: erst nach Bestätigung im Admin. */
  autoTickets: boolean;
  /** Nur für die öffentliche Seite berechnet; null = unbegrenzt. */
  seatsLeft?: number | null;
};

export type TicketMode = "abendkasse" | "telefon" | "vorverkauf" | "online";

export type CmsPost = {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
  publishedAt: string;
  status: PublishStatus;
};

export type TicketRequest = {
  id: string;
  eventId: string;
  eventTitle: string;
  name: string;
  /** Leer bei älteren Reservierungen, die nur den vollen Namen haben. */
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  quantity: number;
  note: string;
  status: TicketStatus;
  createdAt: string;
  /** Wann die Karten zuletzt per E-Mail verschickt wurden. */
  sentAt: string | null;
  /** Grund, falls der letzte Versand gescheitert ist. */
  mailError: string;
  /** Wie viele Gäste dieser Reservierung schon eingelassen sind. */
  checkedIn: number;
};

export type ContactStatus = "new" | "done";

export type ContactRequest = {
  id: string;
  /** Worum es geht, z. B. "Studium" oder "Mietanfrage: Konzertsaal". */
  topic: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: ContactStatus;
  createdAt: string;
};

export type CmsData = {
  site: SiteContent;
  events: CmsEvent[];
  posts: CmsPost[];
  tickets: TicketRequest[];
  contacts: ContactRequest[];
  updatedAt: string;
};
