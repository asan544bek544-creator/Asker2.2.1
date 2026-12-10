# Project memory

## Product intent & audience

- Mobile browser/strategy game (client for a country/nation-building game) built with Bolt; user tests it via a packaged APK on Android.
- Core loop includes: country selection, currency (coins), army, and progression; progress must persist across sessions per player.
- User expects: returning players skip registration and resume progress automatically; nothing should reset between sessions.

## Brand personality & voice

- Casual, game-like product; assistant communication with the user is in Russian, friendly and plain-spoken.

## Visual design & UX direction

- Registration/login modal appears on first launch only; returning authenticated users must land directly in the game (or main menu if registered but no save exists yet).
- Save UX is invisible/background: autosave after each action, every 15 seconds, and on app close — no manual save UI expected.

## Decisions, constraints & rationale

- Root cause of lost progress: project contained DB migration files but they were never applied — database had no tables, so all saves failed silently. Fixed by applying the schema: a game-save(s) table and a players/leaderboard table, with RLS policies and permissions verified.
- Session persistence implemented: app checks on startup whether the user is already registered/authenticated and skips the registration window; existing saves load automatically.
- Project files live in repo root (were unpacked from a nested folder) — edit paths accordingly.
- Any persistence fix requires rebuilding the APK; old installed builds keep the broken behavior.

## Open questions & assumptions

- Assumed autosave cadence (per action + 15s + on close) matches intended design; user hasn't confirmed.
- Whether registration is tied to Supabase auth with a persistent session token (vs. local storage) is inferred but not explicitly verified by the user.
- Leaderboard usage beyond the players/rating table is unconfirmed.