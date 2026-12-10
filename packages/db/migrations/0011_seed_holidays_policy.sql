INSERT INTO "role_policy" ("role_id", "resource", "action", "scopes")
SELECT r."id", v."resource", v."action", v."scopes"::jsonb
FROM (
  VALUES
    ('00000000-0000-4000-8000-000000000002'::uuid, 'holidays', 'view', '["all"]'),
    ('00000000-0000-4000-8000-000000000002'::uuid, 'holidays', 'create', '["all"]'),
    ('00000000-0000-4000-8000-000000000002'::uuid, 'holidays', 'edit', '["all"]'),
    ('00000000-0000-4000-8000-000000000002'::uuid, 'holidays', 'delete', '["all"]'),
    ('00000000-0000-4000-8000-000000000003'::uuid, 'holidays', 'view', '["all"]'),
    ('00000000-0000-4000-8000-000000000004'::uuid, 'holidays', 'view', '["all"]')
) AS v("role_id", "resource", "action", "scopes")
INNER JOIN "role" r ON r."id" = v."role_id"
ON CONFLICT ("role_id", "resource", "action") DO NOTHING;
