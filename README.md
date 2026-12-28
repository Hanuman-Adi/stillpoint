<p align="center">
  <img src="client/public/logo-final.png" alt="Stillpoint logo" width="116">
</p>

<h1 align="center">Stillpoint</h1>

<p align="center">Short games, gentle pauses, and everyday check-ins.</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express-5-444444?logo=express&logoColor=white">
  <img alt="SQLite" src="https://img.shields.io/badge/SQLite-local-003B57?logo=sqlite&logoColor=white">
</p>

## Screenshots

Captured locally with `tools/screenshots.mjs` using a generated demo account.

| Front | Home | Dashboard |
|---|---|---|
| <img src="docs/screenshots/front.png" alt="Front page" width="320"> | <img src="docs/screenshots/home.png" alt="Home page" width="320"> | <img src="docs/screenshots/dashboard.png" alt="Dashboard" width="320"> |

| Red Disk | Reverse Arrow | Calm Math Sprint |
|---|---|---|
| <img src="docs/screenshots/red-disk.png" alt="Red Disk game" width="320"> | <img src="docs/screenshots/reverse-arrow.png" alt="Reverse Arrow game" width="320"> | <img src="docs/screenshots/calm-math.png" alt="Calm Math Sprint game" width="320"> |

| Steady Diya | Mirror Path | Market Bag |
|---|---|---|
| <img src="docs/screenshots/steady-diya.png" alt="Steady Diya game" width="320"> | <img src="docs/screenshots/mirror-path.png" alt="Mirror Path game" width="320"> | <img src="docs/screenshots/market-bag.png" alt="Market Bag game" width="320"> |

| Colour Focus | Tower Streams | Breathing |
|---|---|---|
| <img src="docs/screenshots/colour-focus.png" alt="Colour Focus game" width="320"> | <img src="docs/screenshots/tower-streams.png" alt="Tower Streams game" width="320"> | <img src="docs/screenshots/breathing.png" alt="Breathing page" width="320"> |

| Share |
|---|
| <img src="docs/screenshots/share.png" alt="Share your heart page" width="320"> |

## Features

- Four skill groups: Focus, Patience, Memory, and Flexibility.
- Eight short games, plus before/after self-ratings and post-game reflections.
- Breathing pause, mood check-ins, favorites, streaks, badges, and a progress dashboard.
- English and Marathi interface text.
- `/share`, a local rule-based helper whose conversation stays in page memory.

## Architecture

```mermaid
flowchart TD
  Browser[Browser]
  Client[React and React Router]
  UI[Vite and Tailwind UI]
  State[Client state and local preferences]
  API[Express local API]
  Auth[JWT authentication and bcrypt hashing]
  DB[(SQLite)]
  Tower[Tower Streams static game]
  Share[Local Share phrase matcher]

  Browser --> Client
  Client --> UI
  UI --> State
  UI --> API
  API --> Auth
  API --> DB
  UI --> Tower
  UI --> Share
```

## Run locally

Requirements: Node.js with built-in `node:sqlite` support.

1. Create `server/.env` with a local `JWT_SECRET` value.
2. Install and start the API:

   ```sh
   npm --prefix server install
   npm --prefix server run dev
   ```

3. In another terminal, install and start the client:

   ```sh
   npm --prefix client install
   npm --prefix client run dev
   ```

4. Open `http://localhost:5173`. Vite forwards `/api` requests to the server on port 5000.

## Checks

```sh
node client/src/games/mirrorPathLogic.test.js
node client/src/shareLogic.test.js
npm --prefix client run build
```

Generate or refresh the screenshot set with `npm --prefix tools install` followed by `node tools/screenshots.mjs`. The script uses installed Microsoft Edge and saves PNGs in `docs/screenshots/`.

## Layout sketches

These are labelled layout sketches, not screenshots:

- [Front page](docs/wireframes/front.svg)
- [Home](docs/wireframes/home.svg)
- [Game](docs/wireframes/game.svg)
- [Dashboard](docs/wireframes/dashboard.svg)

## Team

- Aditya — project planning and execution using references.
- Arya — backend development.
- Manasi — frontend and UI/UX work.

## Documentation and limits

See [DOCUMENTATION.md](DOCUMENTATION.md) for the Track 2 framing, implementation decisions, testing notes, limits, and AI coding assistance. The app is not presented as a clinical service and makes no brain-improvement claim.
