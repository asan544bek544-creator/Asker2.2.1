/*
# Create game_saves table (single-tenant, no auth)

1. New Tables
- `game_saves`
  - `id` (uuid, primary key, auto-generated)
  - `slot` (text, unique, not null) — save slot identifier, fixed value 'main'
  - `state` (jsonb, not null) — full serialized game state: coins, units, production levels, goods, conquered countries, bot armies
  - `updated_at` (timestamp, auto-updated on write)
2. Security
- Enable RLS on `game_saves`.
- Grant SELECT / INSERT / UPDATE / DELETE to `anon` + `authenticated` — the app has no sign-in, all policies target both roles.
- Four separate policies (SELECT / INSERT / UPDATE / DELETE) using `USING (true)` / `WITH CHECK (true)` — intentional: single-player browser game, save data is not user-scoped and there are no accounts.
3. Notes
- The game writes the whole state blob on every save and reads it on load; one row per slot keeps access simple.
*/

CREATE TABLE IF NOT EXISTS game_saves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot text UNIQUE NOT NULL,
  state jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE game_saves ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON game_saves TO anon, authenticated;

DROP POLICY IF EXISTS "game_saves_select" ON game_saves;
CREATE POLICY "game_saves_select"
ON game_saves FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "game_saves_insert" ON game_saves;
CREATE POLICY "game_saves_insert"
ON game_saves FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "game_saves_update" ON game_saves;
CREATE POLICY "game_saves_update"
ON game_saves FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "game_saves_delete" ON game_saves;
CREATE POLICY "game_saves_delete"
ON game_saves FOR DELETE
TO anon, authenticated
USING (true);
