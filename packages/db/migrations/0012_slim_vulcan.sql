ALTER TABLE "user" ADD COLUMN "manager_id" uuid;--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_manager_id_user_id_fk" FOREIGN KEY ("manager_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "user_manager_id_idx" ON "user" USING btree ("manager_id");--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_no_self_manager" CHECK ("user"."manager_id" <> "user"."id");
