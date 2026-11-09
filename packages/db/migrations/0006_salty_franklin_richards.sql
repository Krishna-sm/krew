CREATE TABLE "employee_day_override" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"date" date NOT NULL,
	"is_off" boolean DEFAULT false NOT NULL,
	"override_work_mode" varchar(20),
	"override_start_time" time,
	"override_end_time" time,
	"reason" text NOT NULL,
	"changed_by_user_id" uuid,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone,
	"archivedAt" timestamp with time zone,
	"remark" text
);
--> statement-breakpoint
CREATE TABLE "employee_weekly_schedule" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"day_of_week" integer NOT NULL,
	"is_working_day" boolean DEFAULT true NOT NULL,
	"work_mode" varchar(20) DEFAULT 'IN_OFFICE' NOT NULL,
	"start_time" time,
	"end_time" time,
	"grace_minutes" integer DEFAULT 15 NOT NULL,
	"alternate_saturdays_off" jsonb DEFAULT '[]'::jsonb,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone,
	"archivedAt" timestamp with time zone,
	"remark" text
);
--> statement-breakpoint
CREATE TABLE "shift_template" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) NOT NULL,
	"code" varchar(20) NOT NULL,
	"description" text,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL,
	"grace_minutes" integer DEFAULT 15 NOT NULL,
	"weekly_off_days" jsonb DEFAULT '[0,6]'::jsonb NOT NULL,
	"alternate_saturdays" jsonb DEFAULT '[]'::jsonb,
	"is_default" boolean DEFAULT false NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone,
	"archivedAt" timestamp with time zone,
	"remark" text,
	CONSTRAINT "shift_template_code_unique" UNIQUE("code")
);
--> statement-breakpoint
ALTER TABLE "employee_day_override" ADD CONSTRAINT "employee_day_override_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employee_day_override" ADD CONSTRAINT "employee_day_override_changed_by_user_id_user_id_fk" FOREIGN KEY ("changed_by_user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employee_weekly_schedule" ADD CONSTRAINT "employee_weekly_schedule_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "employee_day_override_user_date_idx" ON "employee_day_override" USING btree ("user_id","date");--> statement-breakpoint
CREATE UNIQUE INDEX "employee_weekly_schedule_user_day_idx" ON "employee_weekly_schedule" USING btree ("user_id","day_of_week");