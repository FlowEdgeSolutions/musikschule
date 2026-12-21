CREATE TABLE "tickets" (
	"id" varchar(36) PRIMARY KEY NOT NULL,
	"request_id" varchar(36) NOT NULL,
	"number" integer NOT NULL,
	"token" varchar(32) NOT NULL,
	"code" varchar(12) NOT NULL,
	"checked_in_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tickets_token_unique" UNIQUE("token"),
	CONSTRAINT "tickets_code_unique" UNIQUE("code"),
	CONSTRAINT "tickets_request_number_unique" UNIQUE("request_id","number")
);
--> statement-breakpoint
ALTER TABLE "events" ALTER COLUMN "ticket_mode" SET DATA TYPE varchar(100);--> statement-breakpoint
ALTER TABLE "events" ALTER COLUMN "ticket_mode" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "ticket_phone" varchar(100) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "capacity" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "auto_tickets" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "ticket_requests" ADD COLUMN "tickets_sent_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "ticket_requests" ADD COLUMN "mail_error" varchar(300) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_request_id_ticket_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."ticket_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- Die Telefonnummer stand bisher im selben Feld wie der Vorverkaufs-Link.
UPDATE "events" SET "ticket_phone" = left("ticket_link", 100), "ticket_link" = '' WHERE "ticket_mode" = 'telefon';
