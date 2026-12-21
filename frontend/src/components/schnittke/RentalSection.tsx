import { contact } from "./contact";
import { Accent, H2, Kicker, sectionStyle } from "./page-parts";
import { RentalForm } from "./RentalForm";
import { rooms } from "./rooms";
import { tokens } from "./theme";
import "./room-pages.css";

/** Abschnitt „Mietanfrage“ der Raumseiten: links Kontakt und Ablauf, rechts das Formular. */
export const RentalSection = ({ selected }: { selected?: string[] }) => (
  <section id="anfrage" className="room-request" style={sectionStyle(tokens.color.deep)}>
    <div className="page-width room-request__grid">
      <div>
        <Kicker light>Mietanfrage</Kicker>
        <H2 light>
          Termin <Accent>anfragen</Accent>
        </H2>
        <p className="room-request__text">
          Nennen Sie uns Termin, Anlass und Personenzahl. Wir prüfen, ob die Räume frei sind, und besprechen mit Ihnen Bestuhlung, Technik
          und Ablauf. Preise nach Vereinbarung.
        </p>
        <p className="room-request__text">Mit Ihrer Miete unterstützen Sie die Arbeit der Akademie.</p>
        <p className="room-request__phone">
          Lieber telefonieren?
          <a href={contact.phoneHref}>{contact.phone}</a>
        </p>
      </div>
      <RentalForm rooms={rooms.map((room) => room.name)} selected={selected} />
    </div>
  </section>
);
