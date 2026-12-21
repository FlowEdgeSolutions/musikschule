import { roomPhotos, type Photo } from "./room-photos";

/**
 * Räume mit eigener Seite (/raeume/[slug]).
 * Angaben von der bisherigen Website (Seiten „Ausstattung“, „Das Haus MBA24“, „Vermietung“).
 */
export type Room = {
  slug: string;
  name: string;
  /** Kurztext für Karten und Suchmaschinen. */
  summary: string;
  text: string[];
  facts: { value: string; label: string }[];
  equipment: { title: string; items: string[] }[];
  uses: string[];
  photos: Photo[];
};

const houseService = {
  title: "Service im Haus",
  items: [
    "WLAN im ganzen Haus",
    "Kleine Küche mit Essplatz im Erdgeschoss",
    "Geräumige Garderobe im Keller",
    "Sanitäranlagen im Erdgeschoss und im Keller",
  ],
};

/** Die Fotolisten überschneiden sich: jedes Foto nur einmal zeigen. */
const unique = (photos: Photo[]) => photos.filter((photo, index) => photos.findIndex((other) => other.src === photo.src) === index);

export const rooms: Room[] = [
  {
    slug: "konzertsaal",
    name: "Konzertsaal",
    summary: "Hoher Saal mit Bösendorfer-Flügel, Bühnentechnik und bis zu 160 Plätzen, mit drei Glastüren zum Garten.",
    text: [
      "Der Saal ist das Herz des Hauses. Unter dem hohen, offenen Satteldach klingt Kammermusik hervorragend, und durch drei verglaste Doppeltüren geht es direkt in den Garten.",
      "Mit Bühnenlicht und mobilen Podesten wird daraus ein kleines Theater mit Portalbühne, mit Tischen ein Raum für Seminare oder ein festliches Essen. Beamer und Tonanlage sind vorhanden.",
    ],
    facts: [
      { value: "160", label: "gepolsterte Stühle" },
      { value: "14", label: "Bühnenpodeste, je 2 × 1 m" },
      { value: "3", label: "Glastüren zum Garten" },
      { value: "1", label: "Bösendorfer-Konzertflügel" },
    ],
    equipment: [
      {
        title: "Bühne",
        items: ["Podeste 40 oder 60 cm hoch", "Tanzboden in 4 Rollen, bis 6 × 4,5 m", "Rednerpult", "Bühnenlicht mit 24 Regelkreisen"],
      },
      {
        title: "Ton und Projektion",
        items: ["Fest installierter Beamer, Leinwand", "6-Kanal-Mischpult, 4 Boxen, Subwoofer", "3 Kabel- und 4 Funkmikrofone, 1 Headset"],
      },
      houseService,
    ],
    uses: ["Konzerte", "Hochzeiten", "Tagungen", "Vorträge", "Theater", "Empfänge"],
    photos: unique([...roomPhotos.hall, ...roomPhotos.concert, roomPhotos.seminar[0]]),
  },
  {
    slug: "foyer",
    name: "Foyer",
    summary: "Klassizistisches Foyer für Empfänge, Lesungen und Ausstellungen, direkt vor dem Konzertsaal.",
    text: [
      "Wer das Haus betritt, steht zuerst im Foyer. Es ist klassizistisch gehalten und bildet mit dem Saal eine harmonische Raumfolge.",
      "Hier begrüßen Sie Ihre Gäste, stellen Stehtische und ein Buffet auf oder richten den Raum wie eine Galerie für eine Ausstellung ein.",
    ],
    facts: [
      { value: "1902", label: "wurde die Villa erbaut" },
      { value: "10", label: "Steckdosen im Raum" },
      { value: "5 Min.", label: "zu Fuß vom Bahnhof Altona" },
    ],
    equipment: [
      { title: "Raum", items: ["Gepflegtes Parkett", "Rundbogentüren zum Saal", "Als Galerie für Ausstellungen nutzbar"] },
      houseService,
    ],
    uses: ["Empfänge", "Ausstellungen", "Lesungen", "Private Feiern"],
    photos: unique([...roomPhotos.foyer, ...roomPhotos.reception.slice(3)]),
  },
  {
    slug: "seminarraeume",
    name: "Seminarräume",
    summary: "Drei Seminarräume und ein Konferenzraum mit Teeküche für Unterricht, Workshops und Besprechungen.",
    text: [
      "Drei Seminarräume und ein Konferenzraum mit Teeküche verteilen sich über die Etagen der Villa. Alle haben Parkett und die hohen Decken Hamburger Altbauten.",
      "Im Haus stehen acht Flügel und Klaviere. Damit eignen sich die Räume auch für Musikunterricht und Proben. Für größere Gruppen lässt sich der Saal mit Tischen einrichten.",
    ],
    facts: [
      { value: "3", label: "Seminarräume" },
      { value: "1", label: "Konferenzraum mit Teeküche" },
      { value: "8", label: "Flügel und Klaviere im Haus" },
    ],
    equipment: [
      { title: "Räume", items: ["Parkett in allen Räumen", "Tafeln in den Seminarräumen", "Kleines, helles Gesprächszimmer"] },
      houseService,
    ],
    uses: ["Seminare", "Workshops", "Unterricht", "Proben", "Besprechungen"],
    photos: [...roomPhotos.seminar.slice(1), roomPhotos.seminar[0]],
  },
  {
    slug: "garten",
    name: "Garten",
    summary: "300 m² Garten hinter dem Saal, mit historischem Gartenhaus und fern vom Straßenlärm.",
    text: [
      "Vom Saal aus stehen Ihre Gäste mit wenigen Schritten im Grünen: eine kleine blühende Oase, weit ab vom Lärm der Max-Brauer-Allee.",
      "Den Garten schmückt der Heinepavillon, ein Gartenhaus aus der Mitte des 19. Jahrhunderts. Er gilt als das älteste erhaltene Zeugnis hanseatischer Gartenkultur seiner Art.",
    ],
    facts: [
      { value: "300 m²", label: "Gartenfläche" },
      { value: "3", label: "Glastüren vom Saal in den Garten" },
      { value: "19. Jh.", label: "historisches Gartenhaus" },
    ],
    equipment: [{ title: "Lage", items: ["Direkt vom Saal aus erreichbar", "Terrasse am Haus", "Geschützt hinter der Villa"] }, houseService],
    uses: ["Sommerfeste", "Sektempfänge", "Hochzeiten", "Pausen bei Konzerten und Tagungen"],
    photos: roomPhotos.garden,
  },
];

export const roomPath = (room: Pick<Room, "slug">) => `/raeume/${room.slug}`;
