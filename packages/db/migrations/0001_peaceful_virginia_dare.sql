CREATE TABLE "department" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) NOT NULL,
	"code" varchar(20) NOT NULL,
	"slug" varchar(120) NOT NULL,
	"description" text,
	"lead_id" uuid,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone,
	"archivedAt" timestamp with time zone,
	"remark" text
);
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "department_id" uuid;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "remark" text;--> statement-breakpoint
ALTER TABLE "department" ADD CONSTRAINT "department_lead_id_user_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "department_name_active_idx" ON "department" USING btree (lower("name")) WHERE "department"."archivedAt" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "department_code_active_idx" ON "department" USING btree (lower("code")) WHERE "department"."archivedAt" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "department_slug_active_idx" ON "department" USING btree (lower("slug")) WHERE "department"."archivedAt" is null;--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_department_id_department_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."department"("id") ON DELETE set null ON UPDATE no action;