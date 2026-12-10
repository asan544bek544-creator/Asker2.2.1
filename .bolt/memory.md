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

- Root cause of lost progress (first incident): DB migration files existed but were never applied — database had no tables, so all saves failed silently. Fixed by applying schema: a game-save(s) table and a players/leaderboard table, with RLS policies and permissions verified.
- Root cause (second incident): the saves table retained a legacy required `slot` column the new game never passed, so every save insert failed silently; account rows (separate table) persisted, causing "account saved, country/coins/army lost." Fixed by dropping the `slot` requirement; verified end-to-end with a live test (register → pick country → save → close → reload) using the same key as the game.
- Silent save failures are a recurring risk — hidden error logs masked both incidents; future persistence bugs should be diagnosed with direct DB test queries reproducing the game's exact call order.
- Session persistence: app checks on startup whether the user is already registered/authenticated and skips the registration window; existing saves load automatically.
- Project files live in repo root (unpacked from a nested folder) — edit paths accordingly.
- Any persistence fix requires rebuilding the APK; old installed builds keep broken behavior. User must be reminded to rebuild after each fix.
- Lost progress from before the fixes is unrecoverable (never reached the DB) — do not promise restoration.

## Open questions & assumptions

- Assumed autosave cadence (per action + 15s + on close) matches intended design; user hasn't confirmed.
- Whether registration is tied to Supabase auth with a persistent session token (vs. local storage) is inferred but not explicitly verified by the user.
- Leaderboard usage beyond the players/rating table is unconfirmed.
- Second fix not yet verified on-device by the user — awaiting confirmation after APK rebuild (register, pick country, wait ~30s, fully close, reopen).