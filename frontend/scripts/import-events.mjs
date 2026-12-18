/**
 * Spielt die Veranstaltungen der alten WordPress-Seite ein (scripts/data/wp-events.json).
 *
 * Idempotent: Termine mit bereits vorhandener ID werden übersprungen, damit
 * Änderungen aus dem Admin bei einem erneuten Lauf nicht überschrieben werden.
 *
 *   lokal:     npm run db:import-events
 *   Server:    docker compose run --rm migrate node scripts/import-events.mjs
 */
import { readFile } from "node:fs/promises";
import postgres from "postgres";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL ist nicht gesetzt.");
  process.exit(1);
}

const COLORS = {
  Konzert: "#7A0000",
  Meisterkurs: "#D00000",
  Workshop: "#262626",
  Lesung: "#0A0A0A",
  Vortrag: "#0A0A0A",
};

const file = new URL("./data/wp-events.json", import.meta.url);
const events = JSON.parse(await readFile(file, "utf8"));
const sql = postgres(connectionString, { max: 1 });

try {
  const rows = events.map((event, index) => ({
    id: event.id,
    title: event.title,
    category: event.category,
    date: event.date,
    time: event.time,
    location: event.location,
    description: event.description,
    seats_label: event.seatsLabel,
    color: COLORS[event.category] ?? "#2D2D2D",
    status: "published",
    // Reservierungen erst im Admin je Termin freischalten.
    ticket_enabled: false,
    // Hinter bereits gepflegten Terminen, chronologisch.
    sort_order: 1000 + index,
  }));

  const inserted = await sql`
    insert into events ${sql(rows)}
    on conflict (id) do nothing
    returning id
  `;

  console.log(`${inserted.length} Termine eingespielt, ${rows.length - inserted.length} waren schon vorhanden.`);
} catch (error) {
  console.error("Import fehlgeschlagen:", error);
  process.exitCode = 1;
} finally {
  await sql.end();
}
