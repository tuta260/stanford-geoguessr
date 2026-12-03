# Stanford GeoGuessr: "Lost on the Farm"

A location-guessing game set on Stanford's campus. Each round drops you at a random spot in Google Street View somewhere on campus. Look around, find clues, then pin where you think you are on the map. The closer your pin, the more points you get.

## How a game works

Opening the site starts round 1 right away, at a random spot. *Leave game* (top left) or *Home* (after the last round) takes you to the home screen, where you can change settings and start a new game.

- **5 rounds** by default (3 or 10 can be picked). Each round is a random outdoor Street View spot inside the Campus Drive loop or the athletics area (stadium, Maples, Sunken Diamond).
- **Up to 5,000 points a round.** Points drop off with distance: within 10 m is a perfect 5,000, 100 m is about 3,700, 300 m is about 1,900, and 1 km is about 180.
- **Time limit** (optional): none, 30 s, 1 min, or 2 min. When time runs out, whatever pin you have down counts.
- **Movement** (under *Settings*)
  - *Move*: walk around freely. *Return to start* takes you back if you get lost.
  - *No move*: look around and zoom, but no walking.
  - *Fixed view*: no walking, panning, or zooming.
- **On screen:** a compass at the top shows which way you're facing. The corner map grows when you hover over it; use its buttons to set how big it grows, or pin it open.
- After each round you see your guess and the real spot on a map. At the end you get a summary of every round.

Keyboard: once your pin is down, **Space** or **Enter** makes the guess. On the results screen, the same keys go to the next round.

## Setup

You need Node 20+ and a Google Maps Platform API key.

1. **Get a key.** In the [Google Cloud console](https://console.cloud.google.com/google/maps-apis), create a project, enable **Maps JavaScript API**, and set up billing. Google requires billing, but casual play stays within the free monthly usage. Then create an API key under *Keys & Credentials*.
2. **Lock the key down.** Under the key's *Application restrictions*, choose *Websites* and add `http://localhost:5173/*`, plus your deployed URL later. Under *API restrictions*, allow only Maps JavaScript API. The key ships to the browser, so these restrictions are what keep other people from using it.
3. **Add it locally:**
   ```bash
   cp .env.example .env.local
   # then edit .env.local: VITE_GOOGLE_MAPS_API_KEY=your-key
   ```
   `.env.local` is gitignored.
4. **Run it:**
   ```bash
   npm install
   npm run dev
   ```
   Open http://localhost:5173.

## Troubleshooting

- **Washed-out or inverted Street View, a "For development purposes only" watermark, and a "This page can't load Google Maps correctly" popup.** Google shows this when the key's project has no billing account linked. The browser console says *"You must enable Billing on the Google Cloud Project"*. Link billing at https://console.cloud.google.com/project/_/billing/enable, wait a few minutes, then reload the page.
- **The game goes back to the home screen saying Google rejected the key.** The key is wrong, the Maps JavaScript API isn't enabled, or the key's website restrictions don't include `http://localhost:5173/*`.
- **You changed `.env.local` and nothing happened.** Restart `npm run dev`. Vite only reads env files when it starts.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm test` | Unit tests (distance, scoring, campus boundary) |
| `npm run typecheck` | TypeScript check |
| `npm run build` | Production build into `dist/` |

## Project layout

```
src/
  game/         Pure logic: campus polygons, distance, scoring, types (unit-tested)
  maps/         Google Maps loader, random-location finder, Leaflet helpers
  components/   Panorama (Street View), GuessMap (corner map), ResultMap
  screens/      Home, Play, RoundSummary, GameSummary
  App.tsx       Game state machine: home → loading → playing → round result → … → summary
```

- **Imagery:** Google Street View. The game picks a random point in the campus polygon and snaps it to the nearest Google-captured outdoor panorama within 60 m. It skips user-uploaded photospheres, spots off campus, and spots within 200 m of an earlier round.
- **Guess and results maps:** Leaflet with OpenStreetMap tiles. No key needed.
- **Campus boundary:** traced from OpenStreetMap's Campus Drive geometry. Edit `CAMPUS_AREAS` in `src/game/campus.ts` to grow or shrink the play area.
