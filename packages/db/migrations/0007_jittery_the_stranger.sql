DROP INDEX "designation_name_idx";--> statement-breakpoint
ALTER TABLE "designation" ADD COLUMN "department_id" uuid;--> statement-breakpoint
ALTER TABLE "designation" ADD CONSTRAINT "designation_department_id_department_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."department"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "designation_department_name_idx" ON "designation" USING btree ("department_id",lower("name"));