/**
 * Spielt die aus der alten WordPress-Seite übernommenen Beiträge ein (scripts/data/posts.json)
 * und entfernt den Demo-Beitrag der Erstausstattung („Neue Meisterkurse im Frühjahr“).
 *
 * Idempotent: Beiträge mit bereits vorhandener ID oder Adresse werden übersprungen, damit
 * Änderungen aus dem Admin bei einem erneuten Lauf nicht überschrieben werden.
 *
 *   lokal:     npm run db:import-posts
 *   Server:    docker compose run --rm migrate node scripts/import-posts.mjs
 */
import { readFile } from "node:fs/promises";
import postgres from "postgres";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL ist nicht gesetzt.");
  process.exit(1);
}

const DEMO_POST_IDS = ["post-1"];

const file = new URL("./data/posts.json", import.meta.url);
const posts = JSON.parse(await readFile(file, "utf8"));
const sql = postgres(connectionString, { max: 1 });

try {
  const removed = await sql`delete from posts where id in ${sql(DEMO_POST_IDS)} returning id`;

  const rows = posts.map((post, index) => ({
    id: post.id,
    title: post.title,
    slug: post.slug,
    category: post.category,
    excerpt: post.excerpt,
    body: post.body,
    image_url: post.imageUrl,
    image_alt: post.imageAlt,
    published_at: post.publishedAt,
    status: post.status,
    sort_order: index,
  }));

  const inserted = await sql`
    insert into posts ${sql(rows)}
    on conflict do nothing
    returning id
  `;

  console.log(
    `${inserted.length} Beiträge eingespielt, ${rows.length - inserted.length} waren schon vorhanden.` +
      (removed.length ? ` Demo-Beitrag entfernt.` : ""),
  );
} catch (error) {
  console.error("Import fehlgeschlagen:", error);
  process.exitCode = 1;
} finally {
  await sql.end();
}
