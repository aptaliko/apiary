CREATE TABLE "treatments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"hive_id" uuid NOT NULL,
	"treated_on" date NOT NULL,
	"treatment_type" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "treatments_type_length" CHECK (char_length("treatments"."treatment_type") BETWEEN 1 AND 60),
	CONSTRAINT "treatments_note_length" CHECK (char_length("treatments"."note") <= 500)
);
--> statement-breakpoint
ALTER TABLE "treatments" ADD CONSTRAINT "treatments_hive_id_hives_id_fk" FOREIGN KEY ("hive_id") REFERENCES "public"."hives"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "treatments_hive_date_idx" ON "treatments" USING btree ("hive_id","treated_on");