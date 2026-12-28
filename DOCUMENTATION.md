# Stillpoint — Project Documentation

## Problem and track

**Track 2.** Stillpoint brings short activities and personal check-ins into one calm, approachable flow. The project framing comes from the screens and features in the repository; it makes no clinical or brain-improvement claim.

## Solution

Stillpoint is a React web application with account-backed progress, short games, self-ratings, breathing pauses, mood check-ins, reflections, and a dashboard. The browser client talks to a local Express API, which stores account and activity records in SQLite.

## Features

- Four skill groups in the client: Focus, Patience, Memory, and Flexibility.
- Eight game routes: Red Disk, Reverse Arrow, Calm Math Sprint, Steady Diya, Mirror Path, Market Bag, Colour Focus, and Tower Streams.
- Registration and login; the server hashes passwords with bcrypt and issues JWTs.
- Before/after self-rating flows and game-session results.
- Shared breathing flower, mood selection, optional post-game reflections, favorites, streaks, and badges.
- English and Marathi strings.
- `/share` is an offline, phrase-rule helper. Its conversation is component state only; it is not sent to the API or stored by the page.

## Stack

- React, React Router, Vite, and Tailwind CSS.
- Node.js and Express.
- SQLite using Node's built-in `node:sqlite` module.
- bcrypt for password hashing and `jsonwebtoken` for session tokens.
- Playwright Core with the installed Microsoft Edge executable for local screenshot capture.

## Implementation decisions

- The client owns route rendering and browser interactions; Vite proxies `/api` requests to the local Express server.
- Protected routes check the stored JWT before rendering account pages and games.
- SQLite stores users, before/after assessments, and game sessions. A session can include accuracy, best level, duration, pauses, and a mood.
- The Share classifier is a pure client-side function with fixed English, Marathi, Roman Marathi, and Hindi phrase lists. It categorizes danger before negative, positive, and unclear messages.
- Tower Streams is served from `client/public/tower/index.html` and embedded by its React route.
- The screenshot runner captures the front page first, registers a uniquely named local demo account, prepares the required Focus before-assessment, and then captures the remaining routes.

## Testing and verification

Standalone Node assertion tests present in the repository:

```sh
node client/src/games/mirrorPathLogic.test.js
node client/src/shareLogic.test.js
```

Client production build:

```sh
npm --prefix client run build
```

Local screenshot capture:

```sh
npm --prefix tools install
node tools/screenshots.mjs
```

The screenshot runner reuses local services on ports 5000 and 5173 when available, otherwise starts them. It writes PNGs to `docs/screenshots/`.

## Limits

- Share is a fixed phrase matcher, not a person, counsellor, or clinical service. It can miss context or wording outside its phrase lists. Safety contact guidance is shown for recognized danger phrases.
- The assessment API accepts Flexibility, but the current SQLite `assessments.skill` check allows only Focus, Patience, or Memory. Flexibility assessment persistence therefore needs a schema change; this documentation-only task does not change application code.
- The demo screenshot account and its assessment are stored in the local SQLite database. Screenshots are local visual captures, not automated assertions.
- The project source does not establish a clinical outcome or wider real-world effect.

## AI coding help

An AI coding assistant helped prepare this documentation and screenshot automation by reading the repository and git history. The written project facts are based on that source material; teammate responsibilities below are the broad descriptions supplied by the team.

## Team

- **Aditya** — project planning and execution using references.
- **Arya** — backend development.
- **Manasi** — frontend and UI/UX work.
