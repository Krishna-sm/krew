CREATE TABLE "user_custom_theme" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" varchar(48) NOT NULL,
	"r" integer NOT NULL,
	"g" integer NOT NULL,
	"b" integer NOT NULL,
	"tone" varchar(24) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_custom_theme_r_range" CHECK ("user_custom_theme"."r" >= 0 AND "user_custom_theme"."r" <= 255),
	CONSTRAINT "user_custom_theme_g_range" CHECK ("user_custom_theme"."g" >= 0 AND "user_custom_theme"."g" <= 255),
	CONSTRAINT "user_custom_theme_b_range" CHECK ("user_custom_theme"."b" >= 0 AND "user_custom_theme"."b" <= 255)
);
--> statement-breakpoint
CREATE TABLE "user_theme_preference" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"mode" varchar(16) DEFAULT 'system' NOT NULL,
	"theme_id" varchar(48) DEFAULT 'krew-green' NOT NULL,
	"active_custom_theme_id" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_custom_theme" ADD CONSTRAINT "user_custom_theme_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_theme_preference" ADD CONSTRAINT "user_theme_preference_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_theme_preference" ADD CONSTRAINT "user_theme_preference_active_custom_theme_id_user_custom_theme_id_fk" FOREIGN KEY ("active_custom_theme_id") REFERENCES "public"."user_custom_theme"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "user_custom_theme_user_idx" ON "user_custom_theme" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_custom_theme_user_name_idx" ON "user_custom_theme" USING btree ("user_id",lower("name"));