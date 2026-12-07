<div align="center">

# 🧭 Navix

### Multi-modal urban navigation & transport cost comparison for Jaipur

Compare **cab, auto-rickshaw, city bus and walking** side by side — fare, time and CO₂ — then navigate live with GPS and voice guidance.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/State-Zustand-764ABC)
![Leaflet](https://img.shields.io/badge/Maps-Leaflet-199900?logo=leaflet&logoColor=white)
![Tests](https://img.shields.io/badge/tests-21_passing-brightgreen)
![Lint](https://img.shields.io/badge/ESLint-0_problems-4B32C3?logo=eslint&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

![Navix overview](docs/screenshots/overview.png)

</div>

---

## 📑 Table of Contents
1. [About](#-about)
2. [Problem & Solution](#-problem--solution)
3. [Features](#-features)
4. [Screenshots](#-screenshots)
5. [Tech Stack](#-tech-stack)
6. [Architecture](#-architecture)
7. [Project Structure](#-project-structure)
8. [Getting Started](#-getting-started)
9. [Environment Variables](#-environment-variables)
10. [How the Calculations Work](#-how-the-calculations-work)
11. [API Reference](#-api-reference)
12. [Security](#-security)
13. [Deployment](#-deployment)
14. [Known Limitations](#-known-limitations)
15. [Roadmap](#-roadmap)
16. [Contributing](#-contributing)
17. [License](#-license)

---

## 📖 About

**Navix** is a full-featured, responsive web application that helps commuters and tourists in **Jaipur, India** decide *how* to travel, not just *where*. Instead of showing a single route, Navix compares every practical transport option for a trip — including estimated fare, travel time (traffic-adjusted) and carbon footprint — and then guides the user turn-by-turn with live GPS tracking.

It is a front-end-focused project that demonstrates product thinking, state management, map integration, internationalisation, data visualisation and a secure server-side API proxy pattern.

## 🎯 Problem & Solution

| Problem | How Navix addresses it |
|---|---|
| Maps apps show routes, but not a clear **cost comparison** between cab / auto / bus / walking | Side-by-side comparison with fare, time, CO₂ and pros/cons per mode |
| Tourists don't know local fare norms and get overcharged by autos | Transparent per-km fare model, "you save ₹X vs cab" badges, negotiation tips |
| Commuters have no idea of the environmental impact of their trips | Per-trip CO₂ estimate + cumulative CO₂ saved analytics |
| Directions are not localised for India | Language switcher (Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, English) for navigation and settings; ₹ pricing; local landmarks |

## ✨ Features

### 🗺️ Route planning & comparison
- Location search with **autocomplete** — Google Places (if an API key is configured) with a built-in dataset of **20 real Jaipur locations** (Hawa Mahal, Amber Fort, Airport, Railway Station, malls, hospitals, neighbourhoods…) as the default
- Swap origin ↔ destination, **"use my current location"** (browser Geolocation, with a clear error if permission is denied)
- **Travel preference** selector: Fastest · Cheapest · Comfort · Eco
- Results page compares **Cab, Auto-rickshaw, City Bus and Walking** with:
  - Estimated time (adjusted for **time-of-day traffic**), fare and CO₂
  - Tags (Fastest / Budget friendly / Eco-friendly …), pros, cons and practical tips
  - "Save ₹X vs cab" badges
  - **Uber** deep link (pickup/drop pre-filled) and **Ola** shortcut
  - Interactive Leaflet map with origin/destination markers and the route
- Bookmark any option to **Saved Routes**

### 📍 Live navigation
- Full-screen map with **real-time GPS tracking** (`watchPosition`)
- Step list + compact bottom card (distance, ETA, km remaining)
- **Auto-advance** to the next step when within 80 m of a waypoint (Haversine distance)
- **Voice guidance** via the Web Speech API, with mute toggle
- Recenter-on-me and end-trip controls
- Completed GPS trips are logged to your history and analytics. If GPS is unavailable the screen offers a clearly labelled **"Simulating"** walkthrough, which is *not* recorded as a trip

### 💬 Travel Assistant
- Chat UI with typing indicator and quick-action chips
- Rule-based intents (route / fare to a Jaipur place, cheapest or greenest option, current traffic level, landmarks) answered from the **same fare and emissions model** the rest of the app uses — computed from your GPS position when available. It is not an LLM (see [Known limitations](#-known-limitations))

### 📊 Analytics
- Computed from the user's **real completed trips**: total trips, hours travelled, CO₂ saved, money saved vs. cab
- Charts (Recharts): last-7-days activity, transport-mode distribution, 6-month CO₂-saved trend; proper empty states when there is no data

### 💾 Personalisation & data
- **Saved places**: Home, Work and Favourites — add via location search, rename, delete, one-tap navigate
- **Quick commute** shortcuts (Home → Work, Work → Home) on the dashboard
- **Profile** with real stats (member since, total trips, most frequent route) and editable display name
- **Download my data** (JSON export) and **Delete my data** from Settings
- All data is **persisted per user** in `localStorage` via Zustand `persist` — different accounts on one device never see each other's data

### ⚙️ Settings & UX
- **Language switcher** (English, Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada) — translates the navigation and the Settings page
- **Light / dark / system** theme
- Toast notifications, skeletons and empty states
- Fully **responsive**: sidebar on desktop, bottom tab bar + "More" menu on mobile

### 🔐 Authentication (demo)
- Login, Sign up and **Continue as Guest** flows. Authentication is a **front-end demo** — see [Known limitations](#-known-limitations)
- The `(dashboard)` route group redirects unauthenticated visitors to `/login` and survives page refreshes

> A page-by-page breakdown is in [`docs/FEATURES.md`](docs/FEATURES.md).

## 🖼️ Screenshots

> Captured from the running app using real in-app data (7 trips completed through the UI, saved Home/Work/favourite places).

### Desktop

| Landing page | Dashboard |
|:---:|:---:|
| ![Landing](docs/screenshots/landing.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Route planner | Transport comparison |
|:---:|:---:|
| ![Planner](docs/screenshots/planner.png) | ![Results](docs/screenshots/results.png) |

| Live navigation | Analytics |
|:---:|:---:|
| ![Navigation](docs/screenshots/live-navigation.png) | ![Analytics](docs/screenshots/analytics.png) |

| Saved routes | Saved places |
|:---:|:---:|
| ![Saved routes](docs/screenshots/saved-routes.png) | ![Saved places](docs/screenshots/saved-places.png) |

| Travel assistant | Profile |
|:---:|:---:|
| ![Assistant](docs/screenshots/assistant.png) | ![Profile](docs/screenshots/profile.png) |

| Settings | Login |
|:---:|:---:|
| ![Settings](docs/screenshots/settings.png) | ![Login](docs/screenshots/login.png) |

### Dark mode

| Dashboard | Analytics | Settings |
|:---:|:---:|:---:|
| ![Dashboard dark](docs/screenshots/dashboard-dark.png) | ![Analytics dark](docs/screenshots/analytics-dark.png) | ![Settings dark](docs/screenshots/settings-dark.png) |

### Mobile (responsive)

| Landing | Dashboard | Analytics | Menu |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/mobile-landing.png" width="190"> | <img src="docs/screenshots/mobile-dashboard.png" width="190"> | <img src="docs/screenshots/mobile-analytics.png" width="190"> | <img src="docs/screenshots/mobile-menu.png" width="190"> |

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | **Next.js 16** (App Router, Route Handlers, Turbopack) |
| UI library | **React 19**, **TypeScript 5.9** (strict mode) |
| Styling | **Tailwind CSS 4**, `tw-animate-css`, `class-variance-authority`, `tailwind-merge` |
| Components | **shadcn/ui** (new-york style) on **Radix UI** primitives, `lucide-react` icons, `cmdk`, `vaul`, `sonner` |
| State | **Zustand 5** with `persist` middleware (per-user localStorage) |
| Maps | **Leaflet** + **react-leaflet 5**, OpenStreetMap tiles |
| Charts | **Recharts** |
| Forms | Controlled React forms with client-side validation |
| Theming | **next-themes** |
| External APIs (optional) | Google Maps **Directions** & **Places** (server-side proxy) |
| Fonts | Inter (self-hosted via `@fontsource-variable/inter`, no runtime font requests) |
| Quality | **Vitest** (unit tests), **ESLint** (`eslint-config-next`), strict **TypeScript**, GitHub Actions CI |
| Analytics | `@vercel/analytics` |

## 🏗️ Architecture

```
┌─────────────────────────── Browser ───────────────────────────┐
│  Next.js App Router pages (client components)                  │
│   ├─ Zustand stores  ──►  localStorage  (auth, trips, places…) │
│   ├─ Leaflet map     ──►  OpenStreetMap tiles                  │
│   └─ lib/google-maps-client.ts ── fetch ─┐                     │
└──────────────────────────────────────────┼─────────────────────┘
                                           ▼
┌──────────────── Next.js server (Route Handlers) ───────────────┐
│  /api/maps/places  (GET)   ── rate limit ──► Google Places     │
│  /api/maps/route   (POST)  ── rate limit ──► Google Directions │
│  API key lives ONLY here (process.env.GOOGLE_MAPS_API_KEY)     │
└────────────────────────────────────────────────────────────────┘
```

Key design decisions:
- **Server-side proxy for third-party APIs** — the Google key never reaches the client bundle.
- **Graceful degradation** — with no API key the app still works end-to-end using a local location dataset and deterministic fare models.
- **Per-user persisted stores** — each store keeps a `_byUser` map keyed by user id, so multiple accounts on one device remain isolated.
- **Route groups** — `(dashboard)` shares an auth-guarded layout (sidebar + mobile nav) across all authenticated pages.

More detail: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## 📂 Project Structure

```
navix-web/
├── app/
│   ├── (dashboard)/            # Auth-guarded route group (shared sidebar layout)
│   │   ├── dashboard/          # Stats, quick planner, quick commute, recent trips
│   │   ├── planner/            # Origin/destination search + preferences + map
│   │   ├── results/            # Transport comparison & save/book actions
│   │   ├── navigate/           # Live GPS navigation with voice guidance
│   │   ├── saved/              # Saved routes
│   │   ├── saved-places/       # Home / Work / Favourites
│   │   ├── assistant/          # Chat assistant
│   │   ├── analytics/          # Charts & travel insights
│   │   ├── profile/ settings/      # Real profile stats, language, theme, data export/delete
│   ├── api/maps/{places,route}/route.ts   # Google Maps proxy endpoints
│   ├── login/ signup/
│   ├── page.tsx                # Marketing landing page
│   └── layout.tsx, globals.css
├── components/
│   ├── ui/                     # shadcn/ui primitives
│   ├── sidebar.tsx             # Desktop sidebar + mobile bottom nav / More menu
│   ├── map-view.tsx stats-card.tsx theme-provider.tsx
├── lib/
│   ├── store.ts                # Zustand stores (auth, trips, places, routes, chat, location)
│   ├── transport.ts            # Jaipur dataset, Haversine distance, fare & CO₂ model, traffic level
│   ├── cost-calculator.ts      # Builds the comparison options shown on the results page
│   ├── assistant.ts            # Rule-based travel-assistant replies (pure, unit-tested)
│   ├── google-maps-client.ts   # Typed client for the /api/maps proxy + local-dataset fallback
│   ├── language-context.tsx    # 8-language i18n provider
│   └── rate-limit.ts           # In-memory sliding-window limiter
├── tests/                      # Vitest unit tests (fare model, calculator, assistant)
├── hooks/ public/
├── docs/                       # Extended documentation + screenshots
└── .github/                    # CI workflow, issue & PR templates
```

## 🚀 Getting Started

### Prerequisites
- **Node.js ≥ 20** (developed on Node 22) and **npm**

### Installation
```bash
# 1. Clone
git clone https://github.com/YOUR_USERNAME/navix-web.git
cd navix-web

# 2. Install dependencies
npm install

# 3. (Optional) configure environment
cp .env.example .env.local

# 4. Start the dev server
npm run dev
```
Open **http://localhost:5000**.

### Try it out
1. Click **Get Started**, create an account (any email + an 8+ character password; nothing is verified or sent anywhere) or use **Continue as Guest**.
2. Go to **Route Planner**, pick *Hawa Mahal → Jaipur International Airport*, click **Find Routes**.
3. Compare options, bookmark one, press **Navigate** (allow location access for real GPS tracking), step through to the end and watch Dashboard and Analytics update.

### Scripts
| Command | Description |
|---|---|
| `npm run dev` | Dev server on port 5000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build on port 5000 |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript compiler (no emit) |
| `npm test` | Vitest unit tests |

## 🔑 Environment Variables

| Variable | Required | Description |
|---|:---:|---|
| `GOOGLE_MAPS_API_KEY` | No | Google Maps Platform key (Directions + Places). Server-side only. Without it the app uses the built-in Jaipur dataset and simulated fares. |
| `NEXT_PUBLIC_APP_NAME` | No | Display name (`Navix`). |

## 🧮 How the Calculations Work

**Fare model** (₹ = base + per-km × distance), implemented in `lib/transport.ts` and `lib/cost-calculator.ts`:

| Mode | Base | Per km | CO₂ (kg/km) |
|---|---:|---:|---:|
| Cab | 50 | 16 | 0.15 |
| Auto-rickshaw | 30 | 12 | 0.12 |
| City bus | 10 | 2 | 0.05 |
| Walking | 0 | 0 | 0 |

**Distance** between two points uses the **Haversine formula**.

**Travel time** starts from a base duration (~3 min/km) and is multiplied by a time-of-day factor: **×1.4** at peak (8–10 AM, 5–8 PM), **×1.2** midday (11 AM–4 PM), **×1.0** otherwise. Autos are a further ×1.15 slower than cabs and buses ×1.8. Walking is 12 min/km.

**Availability rules** — bus is offered for trips longer than 2 km, walking for trips shorter than 5 km. "Savings" are relative to the cab fare, and "CO₂ saved" on the dashboard is relative to a 0.2 kg/km cab baseline.

These are **transparent estimates**, not live operator data. The rules are covered by unit tests in `tests/`.

## 🔌 API Reference

Both endpoints are rate-limited per IP and return `503` when `GOOGLE_MAPS_API_KEY` is not set. `/api/maps/places` powers the location autocomplete when a key is configured; `/api/maps/route` is available for integration (see Known Limitations).

### `GET /api/maps/places?query=<text>`
Text search for places (region-biased to India). Returns up to 6 results.
```json
{ "results": [ { "id": "ChIJ…", "name": "Hawa Mahal", "address": "…", "lat": 26.9239, "lng": 75.8267 } ] }
```
Limit: **30 req / min / IP**.

### `POST /api/maps/route`
```json
{ "origin": { "lat": 26.92, "lng": 75.82 }, "destination": { "lat": 26.82, "lng": 75.81 }, "mode": "transit" }
```
Returns distance, duration, optional fare, encoded polyline and step-by-step instructions (with transit line/stop details). Limit: **20 req / min / IP**.

Full details in [`docs/API.md`](docs/API.md).

## 🔒 Security
- Google Maps key is **server-side only** (no `NEXT_PUBLIC_` prefix) and `.env*` files are git-ignored
- Input validation on API routes (query length, coordinate presence) and **per-IP rate limiting** on all proxy endpoints
- Third-party API errors are never leaked verbatim to the client
- No passwords are stored or transmitted — authentication is a front-end demo (see below)

See [`SECURITY.md`](SECURITY.md).

## ☁️ Deployment

**Vercel (recommended)**
1. Push the repo to GitHub and import it in [Vercel](https://vercel.com/new)
2. (Optional) add `GOOGLE_MAPS_API_KEY` under *Project → Settings → Environment Variables*
3. Deploy — no other configuration needed

Any Node host works too: `npm run build && npm start`.

## ⚠️ Known Limitations

Being transparent about the current scope of the project:

- **Authentication is a front-end demo.** There is no backend or database: any email/password creates a local profile, and all data lives in the browser's `localStorage`. Do not enter real credentials.
- **The assistant is rule-based**, not an LLM. It answers a fixed set of intents using the app's own fare and emissions model.
- **Fares, durations and CO₂ are model-based estimates**, not live data from transit operators or Uber/Ola.
- **Routes are drawn as straight lines** between origin and destination, and navigation steps are generated from the transport mode — not road-following turn-by-turn directions. The `/api/maps/route` endpoint (Google Directions) is implemented and secured, but not yet used by the UI.
- **Jaipur-focused** — the built-in location dataset is Jaipur-specific (Google Places search, when a key is configured, can return other places).
- **Translations cover navigation and Settings**; other pages are English only.
- Trip duration and cost recorded in history use the route's estimated values (GPS tracks position, not actual elapsed time).
- In-memory rate limiting is per server instance (not suited to multi-instance serverless without a shared store).

## 🗺️ Roadmap
- [ ] Real authentication (NextAuth / Clerk) + database (PostgreSQL / Supabase)
- [ ] Use Google Directions (already proxied) to draw road-following routes and real turn-by-turn steps
- [ ] LLM-powered assistant with tool calling over route/fare data
- [ ] Live Jaipur Metro / bus timetable data (GTFS)
- [ ] Translate the remaining pages
- [ ] E2E tests (Playwright) and component tests
- [ ] PWA / offline support; additional cities
- [ ] Redis-backed rate limiting

## 🤝 Contributing
Contributions are welcome — please read [`CONTRIBUTING.md`](CONTRIBUTING.md) first.

## 📄 License
Distributed under the **MIT License**. See [`LICENSE`](LICENSE).

## 👤 Author
**[YOUR NAME]** — [GitHub](https://github.com/YOUR_USERNAME) · [LinkedIn](https://www.linkedin.com/in/YOUR_HANDLE)

<div align="center">

⭐ If you found this project interesting, consider giving it a star!

</div>
