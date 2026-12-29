# Stillpoint — Project Documentation

## Problem and track

**Track 2.** Stillpoint brings short activities and personal check-ins into one calm, approachable flow. This is a project framing, not a medical or brain-improvement claim.

## Solution

Stillpoint is a locally run React web application with account-backed activity records, short games, self-ratings, breathing pauses, mood check-ins, reflections, and a progress dashboard. The client uses a local Express API and SQLite database; the Share helper runs locally in the browser.

## Features

- Four skill groups: Focus, Patience, Memory, and Flexibility.
- Eight game routes: Red Disk, Reverse Arrow, Calm Math Sprint, Steady Diya, Mirror Path, Market Bag, Colour Focus, and Tower Streams.
- Registration and login, with bcrypt password hashing and JWT authentication.
- Before/after self-ratings, saved game results, post-game reflections, favorites, streaks, and badges.
- A shared breathing recovery pause in games that use the consecutive-error rule, and a guided breathing page.
- Steady Diya's randomized Bezier paths, pointer/keyboard control, wind feedback, failure recovery, and retry/new-path choices.
- English and Marathi interface text, shared game answer sounds, and crystal feedback in selected timed-game indicators.
- A local phrase-rule Share helper whose conversation stays in browser state.

## Stack

- React, React Router, Vite, and Tailwind CSS.
- Node.js and Express.
- SQLite via Node's built-in `node:sqlite` module.
- bcrypt for password hashing and `jsonwebtoken` for session tokens.
- Playwright Core with the installed Microsoft Edge executable for local screenshot capture.

## Implementation decisions

- The client owns route rendering and browser interactions; Vite proxies `/api` requests to the local Express server.
- Protected routes check the stored JWT before rendering account pages and games.
- SQLite stores users, before/after assessments, and game sessions. Sessions can include accuracy, best level, duration, pauses, and mood.
- Share uses local phrase rules. It does not call an external API or persist the conversation.
- Tower Streams is served from `client/public/tower/index.html` and embedded by its React route.
- The screenshot runner captures the front page logged out, registers a uniquely named local demo account, prepares a Focus before-assessment, and captures logged-in pages. For each game it presses Start game, waits for the playable state, makes a move, and captures only if no dialog remains open. The Dashboard screenshot uses its built-in sample-data view.

## Testing and verification

The local screenshot run completed with 13 PNGs: Front, Home, Share, Breathing, Dashboard, and all eight game routes. Each game capture followed a start action and a move; no pages had to be skipped for an open dialog. The screenshots are local captures, not automated visual assertions.

Standalone Node assertion tests in the repository:

```sh
node client/src/games/mirrorPathLogic.test.js
node client/src/shareLogic.test.js
```

Client production build:

```sh
npm --prefix client run build
```

Refresh the screenshots:

```sh
npm --prefix tools install
node tools/screenshots.mjs
```

The runner reuses local services on ports 5000 and 5173 when available, otherwise starts them. It clears old PNGs and saves captures in `docs/screenshots/`.

## Limits

- Share is a fixed phrase matcher, not a person, counsellor, or clinical service. It can miss context or wording outside its phrase lists; the interface includes safety guidance for recognized danger phrases.
- The app requires its local API and database for account-backed features. It has no third-party API dependency; local screenshot capture requires installed Microsoft Edge and its Playwright Core dependency.
- Demo users created during screenshot generation and their local assessment data remain in the local database.
- The project source does not establish a clinical outcome or wider real-world effect.

## AI coding help

An AI coding assistant helped with implementation, documentation, and screenshot automation by reading the repository and git history. Project facts in this document are based on that source material.

## Team

- **Aditya** — project planning and execution using references.
- **Arya** — backend development.
- **Manasi** — frontend and UI/UX work.
