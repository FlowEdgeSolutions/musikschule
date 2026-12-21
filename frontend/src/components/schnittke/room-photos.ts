export type Photo = { src: string; alt: string };

const photo = (name: string, alt: string): Photo => ({ src: `/Images/Haus/${name}.webp`, alt });

const seminarSetup = photo("saal-seminar", "Der Saal mit Tischen für ein Seminar eingerichtet");
const wideHall = photo("saal-leer", "Der leere Saal mit Fischgrätparkett und drei Glastüren zum Garten");
const hallToFoyer = photo("saal-foyerblick", "Blick aus dem Saal durch die Rundbogentüren ins Foyer");
const hallStage = photo("saal-vorhang", "Der Saal mit schwarzem Bühnenvorhang und roten Stühlen");
const banquet = photo("saal-bankett", "Der Saal mit runden, festlich gedeckten Tischen");
const standingTables = photo("foyer-empfang", "Das Foyer mit Stehtischen und Buffet");
const entrance = photo("eingang-teppich", "Der Eingang mit rotem Teppich und Blumen");

/** Fotos je Raum: alte Website und Facebook-Seite des Hauses („mba24 eventlocation“). */
export const roomPhotos = {
  concert: [photo("saal-konzert", "Der bestuhlte Konzertsaal mit Flügel"), wideHall, hallToFoyer, hallStage],
  seminar: [
    seminarSetup,
    photo("seminarraum-6", "Seminarraum mit Klavier, Tafel und Kronleuchter"),
    photo("seminarraum-5", "Seminarraum mit Flügel, Tafel und Bücherschrank"),
    photo("besprechungsraum", "Besprechungsraum mit Rundbogenfenster und gelben Sesseln"),
  ],
  reception: [
    { src: "/Images/WebsiteBilder/Vermietung.jpg", alt: "Festlich gedeckte Tafel in der Stadtvilla" },
    banquet,
    standingTables,
    photo("foyer-kerzen", "Stehtisch mit Kerzenleuchter und Blumen"),
    entrance,
  ],
  hall: [photo("saal-garten", "Der Saal mit Flügel und Blick durch die Glastüren in den Garten"), wideHall, hallToFoyer, hallStage, banquet],
  foyer: [
    photo("foyer", "Das Foyer mit Stehtischen und Kronleuchter"),
    standingTables,
    photo("foyer-sitzecke", "Sitzecke im Foyer mit gedecktem Tisch und Büste"),
    entrance,
  ],
  garden: [
    photo("garten", "Der Garten mit dem historischen Gartenhaus"),
    photo("garten-terrasse", "Die Terrasse am Garten"),
    photo("fassade", "Die Fassade der Villa hinter Bäumen an der Max-Brauer-Allee"),
  ],
};
