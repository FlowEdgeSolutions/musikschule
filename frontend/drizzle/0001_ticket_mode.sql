ALTER TABLE "events" ADD COLUMN "ticket_mode" varchar(20) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "ticket_link" varchar(500) DEFAULT '' NOT NULL;--> statement-breakpoint
-- Bisher freigeschaltete Reservierungen übernehmen.
UPDATE "events" SET "ticket_mode" = 'online' WHERE "ticket_enabled" = true AND "ticket_mode" = '';