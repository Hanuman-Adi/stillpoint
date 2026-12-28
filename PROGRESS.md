# Think Calm — Progress

## Done
- Auth (register/login), assessment, Choose Skill — unchanged.
- Pattern Recall (memory) — unchanged.
- Calm Math Sprint (patience): 10 questions, 4 options, 15s timer.
- Levels: 1 add/sub, 2 multiply/divide, 3 two-step with operator order.
- 3 correct in a row = level up; 2 wrong in a row = skippable 20s
  BreathingPause (timer stopped) then level down.
- Questions generated in code; integer answers, unique options.
- Result screen saves accuracy, best level, time, pauses via gameSessions.
- Home: Calm Math Sprint for patience (and focus), Pattern Recall for memory.
- Logic verified by temp script: 9000 questions + reducer rules — all passed.
- Dashboard (/dashboard): streaks (LOCAL days), 6 badges, summary (games,
  avg accuracy, best level), before/after comparison, recent games
  (local dates). Client-only, existing endpoints, no server changes.
- After test (/after-test): unlocks after 3 sessions, same 5 questions
  (shared assessmentQuestions.js), saves type 'after' via existing POST.
- Per game: first vs latest accuracy/level/time with simple bar charts.
- Sample data demo view: clearly labelled, GET-only page — never writes.
- Colour Focus (/games/colour-focus): Stroop — tap the INK colour of a
  word shown in a different ink; 20 rounds, 4 colour options, levels
  1/2/3 give 6s/4s/3s per round, 3-in-a-row level up, 2-wrong-in-a-row
  20s BreathingPause (timer stopped) then level down. Saves via
  existing saveGameResult (game: colour-focus).
- Home: chosen skill's game = main button, other two secondary
  (gamesList.js: Focus->Colour Focus, Patience->Calm Math, Memory->Pattern).
- Dashboard shows all three games: labelGame() names in charts/recent,
  sample data includes colour-focus sessions.
- Dashboard logic verified by temp script: 25 streak/badge/chart/sample
  checks — all passed (incl. UTC-stamp -> local-day conversion).
- Colour Focus verified by temp script: 42 checks (3000 rounds, reducer
  levels/pauses/timeout/20-round finish, home order, dashboard) — all passed.
- Tower Streams (client/public/tower/index.html, backup: index.backup.html):
  no boss feature existed; removed the ⚡ Boost power-up (3x production 15s:
  HUD button, how-to line, state, production boost, HUD update, click handler).
- Tower Streams restyled to Think Calm: slate-950/slate-900 cards, teal-500
  buttons, sans font, "Think Calm" eyebrow link to /home, teal player towers
  and dark-teal island. Mobile checked (310px viewport, 47px buttons, no
  overflow, no console errors).
- Tower Streams balance: Easy/Medium/Hard (old "Normal" save migrates to
  Medium). Difficulty dials in DIFF = think time t, skill s, enemy production
  p, aggression a. Sensible strategy wins Easy 72%, Medium 60%, Hard 36%
  (50 matches each; targets 75/55/35); random player wins 4/8/4%.
  Before (original AI, 500 matches each): sensible won 90.8/86.0/80.2% —
  difficulty barely mattered.
- Balance sim: tools/tower-sim.mjs + tools/tower-driver.mjs (+ tower-debug,
  tower-profile helpers). Seeded random fair (mirrored) maps, random and
  rate-based sensible players vs bots. Spawn cap 500 stops troops piling up.
- Tower results save to the dashboard: on win/lose the page POSTs to
  /api/game-sessions (game 'tower-streams', accuracy 100/0, bestLevel =
  towers captured, duration, pauses) when logged in; dashboard label added;
  Home lists Tower Streams under Focus and links to /games/tower-streams,
  which embeds /tower/index.html?embed=1 with app header, Back button and
  research note button. Build passes.

## Pending
- `PerformanceByBlocksChart.jsx` on game report screens.
- Tower Streams: direct start (skip menu) + auto-difficulty based on previous gameplay.

## Done (Dec 28 Hackathon Polish)
- Fixed EN/MR toggle font-size jump in `index.css`; locked consistent header nav sizing.
- Unified frosted glass-dish theme (`np-card` / `np-inset`), soft drifting pastel background glows, and `tc-page-enter` transitions across all tabs (`/`, `/login`, `/register`, `/home`, `/breathing`, `/dashboard`, `/research`, `/choose-skill`, `/before-test`, `/after-test`, and games).
- Added animated offline SVG animals (`PlayfulAnimals.jsx`) on `/login` and `/register`, plus seamless Login/Register tab switcher and FrontPage login/register cues.
- Added custom glass `ConfirmModal.jsx` and fading pill `Toast.jsx`; game header now shows `Exit` with confirmation modal.
- Added `♥ Favorites` navbar dropdown + heart toggles (`favorites.js`), navbar user avatar/menu (**Change password**, **Reset progress**, **Log out**) + running-exit icon button, and `/api/change-password` & `/api/reset-progress` endpoints in `server/index.js`.
- Scroll-to-top on navbar link & logo clicks; clickable logo returns to `/home` (logged in) or `/` (logged out).
- Research page redesigned as a 2-column 4-tile grid with offline SVG researcher avatars; Dashboard `First vs latest per game` made collapsible (`<details>`).
- Fixed real bug in `AfterTest.jsx` (`onClick={choose}` -> `onClick={() => choose(rating.value)}`); restyled 1–5 ratings in BeforeTest & AfterTest into a responsive 5-column colour ramp.
- Fixed Mirror Path (`PatternRecall.jsx`) Round 1 instant-hide bug (`showLeftMs` starts `null`); redesigned edge dots as glossy glowing orbs (no numbers) with light-beam halo & mirror hit flashes.
- Upgraded tiny `text-[10px]` game headings across `HowToPlay.jsx`, `CalmMath.jsx`, `ColourFocus.jsx`, and `PatternRecall.jsx`.
- Added 4th skill **Flexibility** (`लवचिकता`) across client & server; moved `Colour Focus` & `Tower Streams` into Flexibility.
- Built 4 new offline games (all 8 games live, 2 per skill):
  - **Focus:** `RedDisk.jsx` (25-trial Go/No-Go shooter) & `ReverseArrow.jsx` (50-trial Reverse Arrow Stroop).
  - **Patience:** `SteadyDiya.jsx` (winding lamp path, rewards going slowly).
  - **Memory:** `MarketBag.jsx` (memorize & pick items, EN + MR).
- `/home` redesigned: centered square-ish Goal skill pallet with bigger emoji tiles on top, remaining 3 skills in compact glass boxes with larger titles and emoji tiles below, highlighted `★ Start today's session`.

## Bugs
- None known.

## Run
- Client: `cd client && npm install && npm run dev` (build: `npm run build`)
- Server: `cd server && npm install && npm start`
