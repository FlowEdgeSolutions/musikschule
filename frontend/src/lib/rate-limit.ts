/**
 * Einfache Mengenbegrenzung im Arbeitsspeicher (festes Zeitfenster pro Schlüssel).
 *
 * Reicht hier aus, weil genau ein `web`-Container läuft. Bei mehreren Instanzen
 * müsste der Zähler in die Datenbank oder nach Redis wandern.
 */
type Bucket = { count: number; resetAt: number };

const MAX_KEYS = 10_000;

export const createRateLimiter = ({ limit, windowMs }: { limit: number; windowMs: number }) => {
  const buckets = new Map<string, Bucket>();

  const prune = (now: number) => {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
    // Notbremse gegen Speicherverbrauch bei sehr vielen verschiedenen Adressen.
    if (buckets.size > MAX_KEYS) buckets.clear();
  };

  return {
    /** Zählt einen Versuch und meldet, ob er noch erlaubt ist. */
    consume(key: string) {
      const now = Date.now();
      if (buckets.size > 1000) prune(now);

      let bucket = buckets.get(key);
      if (!bucket || bucket.resetAt <= now) {
        bucket = { count: 0, resetAt: now + windowMs };
        buckets.set(key, bucket);
      }

      bucket.count += 1;

      return {
        allowed: bucket.count <= limit,
        retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
      };
    },

    reset(key: string) {
      buckets.delete(key);
    },
  };
};
