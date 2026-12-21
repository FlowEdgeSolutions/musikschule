/**
 * Ergänzt die Termine der alten WordPress-Seite um ausführliche Texte und Bilder
 * (scripts/data/wp-event-details.json, Bilder in public/Images/Veranstaltungen).
 *
 * Füllt nur leere Felder und legt keine Termine an: Was im Admin gepflegt oder
 * gelöscht wurde, bleibt so. Der Kurztext wird nur ersetzt, wenn er noch genau
 * dem ersten Import entspricht (der hatte die Texte nach 420 Zeichen abgeschnitten).
 *
 *   lokal:     npm run db:import-event-details
 *   Server:    docker compose run --rm migrate node scripts/import-event-details.mjs
 */
import { readFile } from "node:fs/promises";
import postgres from "postgres";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL ist nicht gesetzt.");
  process.exit(1);
}

const read = async (name) => JSON.parse(await readFile(new URL(`./data/${name}`, import.meta.url), "utf8"));
const [details, imported] = await Promise.all([read("wp-event-details.json"), read("wp-events.json")]);
const oldTexts = new Map(imported.map((event) => [event.id, event.description]));
const sql = postgres(connectionString, { max: 1 });

try {
  let updated = 0;
  await sql.begin(async (tx) => {
    for (const [id, { teaser, body, images }] of Object.entries(details)) {
      const result = await tx`
        update events set
          description = case when description = ${oldTexts.get(id) ?? ""} then ${teaser} else description end,
          body = case when body = '' then ${body} else body end,
          images = case when images = '{}' then ${images}::text[] else images end
        where id = ${id}
      `;
      updated += result.count;
    }
  });
  console.log(`${updated} Termine ergänzt.`);
} catch (error) {
  console.error("Import fehlgeschlagen:", error);
  process.exitCode = 1;
} finally {
  await sql.end();
}
