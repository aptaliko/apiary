ALTER TABLE "harvests" ADD COLUMN "note" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "inspections" ADD COLUMN "note" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "harvests" ADD CONSTRAINT "harvests_note_length" CHECK (char_length("harvests"."note") <= 500);--> statement-breakpoint
ALTER TABLE "inspections" ADD CONSTRAINT "inspections_note_length" CHECK (char_length("inspections"."note") <= 500);