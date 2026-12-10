CREATE TABLE "employee_holiday_selection" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"holiday_id" uuid NOT NULL,
	"year" integer NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone,
	"archivedAt" timestamp with time zone,
	"remark" text
);
--> statement-breakpoint
CREATE TABLE "holiday" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"calendar_id" uuid NOT NULL,
	"name" varchar(150) NOT NULL,
	"code" varchar(50) NOT NULL,
	"date" date NOT NULL,
	"category" varchar(50) DEFAULT 'Festival' NOT NULL,
	"reason" text NOT NULL,
	"duration" varchar(20) DEFAULT 'FULL_DAY' NOT NULL,
	"is_optional" boolean DEFAULT false NOT NULL,
	"notify_employees" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone,
	"archivedAt" timestamp with time zone,
	"remark" text
);
--> statement-breakpoint
CREATE TABLE "holiday_calendar" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) NOT NULL,
	"year" integer NOT NULL,
	"country_code" varchar(3) DEFAULT 'IND' NOT NULL,
	"state_code" varchar(10),
	"restricted_holiday_quota" integer DEFAULT 2 NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone,
	"archivedAt" timestamp with time zone,
	"remark" text
);
--> statement-breakpoint
CREATE TABLE "work_calendar_policy" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) DEFAULT 'Default Work Calendar' NOT NULL,
	"weekly_off_days" jsonb DEFAULT '[0,6]'::jsonb NOT NULL,
	"alternate_saturdays_off" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"restricted_holiday_quota" integer DEFAULT 2 NOT NULL,
	"allow_weekend_substitution" boolean DEFAULT false NOT NULL,
	"payroll_locked_until_date" date,
	"is_default" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone,
	"archivedAt" timestamp with time zone,
	"remark" text
);
--> statement-breakpoint
ALTER TABLE "employee_holiday_selection" ADD CONSTRAINT "employee_holiday_selection_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employee_holiday_selection" ADD CONSTRAINT "employee_holiday_selection_holiday_id_holiday_id_fk" FOREIGN KEY ("holiday_id") REFERENCES "public"."holiday"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "holiday" ADD CONSTRAINT "holiday_calendar_id_holiday_calendar_id_fk" FOREIGN KEY ("calendar_id") REFERENCES "public"."holiday_calendar"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "employee_holiday_year_unique_idx" ON "employee_holiday_selection" USING btree ("user_id","holiday_id","year");--> statement-breakpoint
CREATE UNIQUE INDEX "holiday_calendar_date_idx" ON "holiday" USING btree ("calendar_id","date");--> statement-breakpoint
CREATE UNIQUE INDEX "holiday_calendar_code_idx" ON "holiday" USING btree ("calendar_id",lower("code"));--> statement-breakpoint
CREATE UNIQUE INDEX "holiday_calendar_name_year_idx" ON "holiday_calendar" USING btree (lower("name"),"year");--> statement-breakpoint
CREATE UNIQUE INDEX "holiday_calendar_year_default_idx" ON "holiday_calendar" USING btree ("year") WHERE "holiday_calendar"."is_default";--> statement-breakpoint
CREATE UNIQUE INDEX "work_calendar_policy_single_default" ON "work_calendar_policy" USING btree ("is_default") WHERE "work_calendar_policy"."is_default";