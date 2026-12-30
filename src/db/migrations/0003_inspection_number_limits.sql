ALTER TABLE "inspections" DROP CONSTRAINT "inspections_food_range";--> statement-breakpoint
ALTER TABLE "inspections" DROP CONSTRAINT "inspections_empty_range";--> statement-breakpoint
ALTER TABLE "inspections" DROP CONSTRAINT "inspections_queen_age_range";--> statement-breakpoint
-- Records saved before these limits may hold larger numbers. Bring them down to the new maximum so the
-- checks below can be added. Only rows above a new limit change.
UPDATE "inspections" SET "food_supply" = LEAST("food_supply", 10), "empty_frames" = LEAST("empty_frames", 5), "queen_age" = LEAST("queen_age", 5) WHERE "food_supply" > 10 OR "empty_frames" > 5 OR "queen_age" > 5;--> statement-breakpoint
ALTER TABLE "inspections" ADD CONSTRAINT "inspections_food_range" CHECK ("inspections"."food_supply" BETWEEN 0 AND 10);--> statement-breakpoint
ALTER TABLE "inspections" ADD CONSTRAINT "inspections_empty_range" CHECK ("inspections"."empty_frames" BETWEEN 0 AND 5);--> statement-breakpoint
ALTER TABLE "inspections" ADD CONSTRAINT "inspections_queen_age_range" CHECK ("inspections"."queen_age" BETWEEN 0 AND 5);