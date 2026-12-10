ALTER TABLE "user" ADD COLUMN "manager_id" uuid;--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_manager_id_user_id_fk" FOREIGN KEY ("manager_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "user_manager_id_idx" ON "user" USING btree ("manager_id");--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_no_self_manager" CHECK ("user"."manager_id" <> "user"."id");--> statement-breakpoint
UPDATE "user" AS u
SET "manager_id" = root."id"
FROM (
  SELECT "id"
  FROM "user"
  WHERE "role_id" = '00000000-0000-4000-8000-000000000001'::uuid
  LIMIT 1
) AS root
WHERE u."role_id" <> '00000000-0000-4000-8000-000000000001'::uuid
  AND u."manager_id" IS NULL
  AND u."id" <> root."id";
