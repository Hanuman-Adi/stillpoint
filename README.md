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

Captured locally with `tools/screenshots.mjs` and a newly registered demo account. Game images show an active board after a move; Dashboard uses its built-in sample data.

| Front (logged out) | Home | Breathing | Share |
|---|---|---|---|
| <img src="docs/screenshots/front.png" alt="Logged-out front page" width="240"> | <img src="docs/screenshots/home.png" alt="Logged-in home page" width="240"> | <img src="docs/screenshots/breathing.png" alt="Guided breathing page" width="240"> | <img src="docs/screenshots/share.png" alt="Share your heart page" width="240"> |

| Dashboard | Red Disk | Reverse Arrow | Calm Math Sprint |
|---|---|---|---|
| <img src="docs/screenshots/dashboard.png" alt="Dashboard with sample progress" width="240"> | <img src="docs/screenshots/red-disk.png" alt="Red Disk active board" width="240"> | <img src="docs/screenshots/reverse-arrow.png" alt="Reverse Arrow active board" width="240"> | <img src="docs/screenshots/calm-math.png" alt="Calm Math Sprint active board" width="240"> |

| Steady Diya | Mirror Path | Market Bag | Colour Focus |
|---|---|---|---|
| <img src="docs/screenshots/steady-diya.png" alt="Steady Diya active path" width="240"> | <img src="docs/screenshots/mirror-path.png" alt="Mirror Path active board" width="240"> | <img src="docs/screenshots/market-bag.png" alt="Market Bag active board" width="240"> | <img src="docs/screenshots/colour-focus.png" alt="Colour Focus active board" width="240"> |

| Tower Streams |
|---|
| <img src="docs/screenshots/tower-streams.png" alt="Tower Streams live match" width="240"> |

## Features

- Eight short games across Focus, Patience, Memory, and Flexibility.
- Registration, login, before/after self-ratings, saved game results, and a progress dashboard with streaks and badges.
- A shared breathing recovery pause in applicable games, plus a guided breathing page.
- Steady Diya uses varied winding paths, slow pointer or keyboard movement, and retry options.
- A local rule-based Share helper; conversation text stays in page memory and is not sent to an external service.
- English and Marathi interface text, local game assets, and no external API dependency.
- Click confetti on non-game pages and shared answer sounds; selected timed games show crystal feedback.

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

4. Open `http://localhost:5173`. Vite forwards `/api` requests to the local server on port 5000.

## Checks and screenshots

```sh
node client/src/games/mirrorPathLogic.test.js
node client/src/shareLogic.test.js
npm --prefix client run build
```

Refresh the local screenshots with `npm --prefix tools install` followed by `node tools/screenshots.mjs`. It clears existing PNGs, registers a fresh demo account, starts each game and makes a move before capture. Any page still showing a dialog is skipped and reported.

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

See [DOCUMENTATION.md](DOCUMENTATION.md) for the Track 2 framing, implementation decisions, screenshot workflow, testing notes, and limits. Stillpoint is not a clinical service and makes no medical or brain-improvement claim.
