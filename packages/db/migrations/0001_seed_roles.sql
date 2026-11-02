INSERT INTO "role" ("id", "name", "locked") VALUES
  ('00000000-0000-4000-8000-000000000001', 'super_admin', true),
  ('00000000-0000-4000-8000-000000000002', 'admin', false),
  ('00000000-0000-4000-8000-000000000003', 'manager', false),
  ('00000000-0000-4000-8000-000000000004', 'employee', false);
--> statement-breakpoint
INSERT INTO "role_policy" ("role_id", "resource", "action", "scopes") VALUES
  ('00000000-0000-4000-8000-000000000002', 'departments', 'view', '["all"]'),
  ('00000000-0000-4000-8000-000000000002', 'departments', 'create', '["all"]'),
  ('00000000-0000-4000-8000-000000000002', 'departments', 'edit', '["all"]'),
  ('00000000-0000-4000-8000-000000000002', 'departments', 'archive', '["all"]'),
  ('00000000-0000-4000-8000-000000000002', 'departments', 'transfer_members', '["all"]'),
  ('00000000-0000-4000-8000-000000000002', 'roles', 'view', '["all"]'),
  ('00000000-0000-4000-8000-000000000003', 'departments', 'view', '["all"]'),
  ('00000000-0000-4000-8000-000000000004', 'departments', 'view', '["all"]');
