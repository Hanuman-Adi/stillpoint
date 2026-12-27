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

## Pending
- After-test + dashboard/badges still to review (existing code, untouched).

## Bugs
- None known.

## Run
- Client: `cd client && npm install && npm run dev` (build: `npm run build`)
- Server: `cd server && npm install && npm start`
