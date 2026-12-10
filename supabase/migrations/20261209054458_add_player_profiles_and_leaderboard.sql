/*
# Player profiles, per-user saves and leaderboard

1. New Tables
- `profiles`
  - `id` (uuid, primary key) — matches auth.users id
  - `nickname` (text, unique, not null) — in-game nickname shown in the top players list
  - `coins` (bigint, not null, default 0) — latest saved coin balance for the leaderboard
  - `country` (text) — currently played country name (atlas key)
  - `updated_at` (timestamp, auto)
2. Modified Tables
- `game_saves`
  - add `user_id` (uuid, references profiles, nullable) — owner of the save; nullable so the legacy shared row survives. New rows always get the authenticated user via DEFAULT auth.uid().
  - unique index on user_id: one save row per account
3. Security
- Enable RLS on `profiles`.
- profiles SELECT: any authenticated user (leaderboard needs to read nicknames + coins).
- profiles INSERT/UPDATE: own row only.
- game_saves: replaced public policies with owner-scoped ones (auth.uid() = user_id).
- Grants: profiles SELECT/INSERT/UPDATE to authenticated; game_saves CRUD to authenticated.
4. Notes
- The legacy 'main' row becomes unreadable (no owner) — harmless leftover.
- Coins for the leaderboard are refreshed by the client on every autosave.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  nickname text UNIQUE NOT NULL,
  coins bigint NOT NULL DEFAULT 0,
  country text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;

DROP POLICY IF EXISTS "profiles_select_authenticated" ON profiles;
CREATE POLICY "profiles_select_authenticated"
ON profiles FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- per-user game saves
ALTER TABLE game_saves ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "game_saves_select" ON game_saves;
DROP POLICY IF EXISTS "game_saves_insert" ON game_saves;
DROP POLICY IF EXISTS "game_saves_update" ON game_saves;
DROP POLICY IF EXISTS "game_saves_delete" ON game_saves;

ALTER TABLE game_saves ADD COLUMN IF NOT EXISTS user_id uuid DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE;
CREATE UNIQUE INDEX IF NOT EXISTS game_saves_user_id_uidx ON game_saves (user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON game_saves TO authenticated;

DROP POLICY IF EXISTS "game_saves_select_own" ON game_saves;
CREATE POLICY "game_saves_select_own"
ON game_saves FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "game_saves_insert_own" ON game_saves;
CREATE POLICY "game_saves_insert_own"
ON game_saves FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "game_saves_update_own" ON game_saves;
CREATE POLICY "game_saves_update_own"
ON game_saves FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "game_saves_delete_own" ON game_saves;
CREATE POLICY "game_saves_delete_own"
ON game_saves FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
