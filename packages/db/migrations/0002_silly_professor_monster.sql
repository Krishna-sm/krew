CREATE TABLE "designation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) NOT NULL,
	"description" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone,
	"archivedAt" timestamp with time zone,
	"remark" text
);
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "designation_id" uuid;--> statement-breakpoint
CREATE UNIQUE INDEX "designation_name_idx" ON "designation" USING btree (lower("name"));--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_designation_id_designation_id_fk" FOREIGN KEY ("designation_id") REFERENCES "public"."designation"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
INSERT INTO "designation" ("id", "name") VALUES
  ('00000000-0000-4000-9000-000000000001', 'Intern'),
  ('00000000-0000-4000-9000-000000000002', 'Associate'),
  ('00000000-0000-4000-9000-000000000003', 'Engineer'),
  ('00000000-0000-4000-9000-000000000004', 'Senior Engineer'),
  ('00000000-0000-4000-9000-000000000005', 'Lead'),
  ('00000000-0000-4000-9000-000000000006', 'Manager'),
  ('00000000-0000-4000-9000-000000000007', 'Head');--> statement-breakpoint
INSERT INTO "role_policy" ("role_id", "resource", "action", "scopes") VALUES
  ('00000000-0000-4000-8000-000000000002', 'designations', 'view', '["all"]'),
  ('00000000-0000-4000-8000-000000000002', 'designations', 'create', '["all"]'),
  ('00000000-0000-4000-8000-000000000002', 'designations', 'edit', '["all"]'),
  ('00000000-0000-4000-8000-000000000002', 'designations', 'archive', '["all"]'),
  ('00000000-0000-4000-8000-000000000003', 'designations', 'view', '["all"]'),
  ('00000000-0000-4000-8000-000000000004', 'designations', 'view', '["all"]');
