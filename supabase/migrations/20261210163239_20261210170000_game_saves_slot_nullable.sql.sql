/*
# Make game_saves slot optional for per-user saves

1. Modified Tables
- `game_saves`
  - `slot`: drop the NOT NULL constraint. Per-user saves (one row per account, keyed by the unique
    user_id index) never write a slot value, so every client upsert failed with
    "null value in column slot violates not-null constraint". The legacy shared 'main' row format
    is gone; user_id is the only key the game uses.
2. Security
- No changes: existing owner-scoped RLS policies and grants stay as they are.
3. Notes
- Idempotent; safe to re-run.
*/

ALTER TABLE game_saves ALTER COLUMN slot DROP NOT NULL;