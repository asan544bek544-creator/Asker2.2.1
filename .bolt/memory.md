# Project memory

## Product intent & audience

- Mobile browser/strategy game (client for a country/nation-building game) built with Bolt; user tests it via a packaged APK on Android.
- Core loop includes: country selection, currency (coins), army, goods production, and progression; progress must persist across sessions per player.
- User expects: returning players skip registration and resume progress automatically; nothing should reset between sessions.

## Brand personality & voice

- Casual, game-like product; assistant communication with the user is in Russian, friendly and plain-spoken.

## Visual design & UX direction

- Registration/login modal appears on first launch only; returning authenticated users must land directly in the game (or main menu if registered but no save exists yet).
- Save UX is invisible/background: autosave after each action, every 15 seconds, and on app close — no manual save UI expected.
- Goods panel has a progress bar showing the production timer; must reflect the actual cycle, not a hardcoded value.

## Decisions, constraints & rationale

- Persistence (resolved incidents): early silent save failures were caused by unapplied DB migrations, then by a legacy required `slot` column on the saves table; both fixed, verified end-to-end. **Do not touch or re-verify the save system until the user explicitly asks.**
- Silent save failures are a recurring risk — future persistence bugs should be diagnosed with direct DB test queries reproducing the game's exact call order.
- Session persistence: app checks on startup whether the user is already registered/authenticated and skips registration; existing saves load automatically.
- Project files live in repo root (unpacked from a nested folder) — edit paths accordingly.
- Any fix requires rebuilding the APK; old installed builds keep old behavior. Remind user to rebuild after each fix.
- Lost progress from before the fixes is unrecoverable (never reached the DB) — do not promise restoration.
- **Goods production system (reworked, per user spec):**
  - Timer starts only when farm or factory is upgraded to level 3; runs full 5-minute cycles from that moment (no instant trigger on upgrade).
  - Every 5 minutes produces 50 units of one random good from available ones: farm lvl 3 → wheat; factory lvl 3 → steel, oil, or electronics; both → one of four.
  - Goods prices unchanged (explicitly kept as-is).
  - Removed unused legacy functions and a hardcoded 9-minute progress bar.
- **Background idle rule (user request):** the whole game loop "sleeps" when the app is in background/closed — coins, goods timer, and rent all pause; no catch-up on return, resume from same point.
- Time is now measured by real seconds (not frame/tick-based), so income stays accurate on slow/ throttled devices.

## Open questions & assumptions

- Autosave cadence (per action + 15s + on close) matches intended design — assumed, unconfirmed.
- Registration tied to persistent session token (Supabase auth) vs. local storage is inferred, not verified.
- Leaderboard usage beyond the players/rating table is unconfirmed.
- Whether the 50-unit batch amount and 5-minute interval feel balanced in practice — no feedback yet.
- Whether pausing everything in background (instead of offline earnings) is the desired long-term design — user asked for it, but no balance feedback yet.