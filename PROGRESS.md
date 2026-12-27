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
- Dashboard logic verified by temp script: 25 streak/badge/chart/sample
  checks — all passed (incl. UTC-stamp -> local-day conversion).

## Pending
- None right now.

## Bugs
- None known.

## Run
- Client: `cd client && npm install && npm run dev` (build: `npm run build`)
- Server: `cd server && npm install && npm start`
