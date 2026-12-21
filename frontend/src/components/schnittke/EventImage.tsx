import Image from "next/image";
import type { CmsEvent } from "@/lib/cms/types";
import "./event-image.css";

/**
 * Titelbild eines Termins. Plakate und Fotos haben ganz verschiedene Formate:
 * Das Bild ist deshalb immer vollständig zu sehen, wie ein Plakat an einer hellen Wand.
 * Füllt das umgebende Element. Ohne Bild erscheint der Saal.
 */
export const EventImage = ({ event, sizes, priority = false }: { event: Pick<CmsEvent, "images" | "title">; sizes: string; priority?: boolean }) => {
  const src = event.images[0];

  return src ? (
    <span className="event-image">
      {/* Die echte Größe ist nicht bekannt; das CSS richtet sich nach dem Bild selbst. */}
      <Image src={src} alt={`Bild zur Veranstaltung: ${event.title}`} width={900} height={1200} sizes={sizes} priority={priority} className="event-image__main" />
    </span>
  ) : (
    <span className="event-image">
      <Image src="/Images/Haus/saal-konzert.webp" alt="Der bestuhlte Konzertsaal mit Flügel" fill sizes={sizes} priority={priority} className="event-image__photo" />
    </span>
  );
};
