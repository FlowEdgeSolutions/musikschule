ALTER TABLE "events" ADD COLUMN "body" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "images" text[] DEFAULT '{}' NOT NULL;