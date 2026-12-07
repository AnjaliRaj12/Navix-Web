# Changelog

All notable changes to this project are documented here. Format based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] — Initial public release
### Added
- Landing page, login / signup / guest flows (front-end demo authentication)
- Dashboard with trip statistics, quick route planner and Home⇄Work quick commute
- Route planner with location autocomplete (Google Places proxy with built-in Jaipur dataset) and travel preferences
- Transport comparison (cab, auto-rickshaw, city bus, walking) with traffic-aware time, fare and CO₂, Uber/Ola shortcuts
- Live navigation with GPS tracking, auto-advancing steps and voice guidance
- Saved routes and saved places (Home / Work / Favourites) with location search
- Rule-based travel assistant answering from the app's fare and emissions model
- Analytics (weekly activity, mode split, CO₂ trend) computed from completed trips
- Settings: 8-language switcher, light/dark/system theme, JSON data export, delete-my-data
- Rate-limited server-side Google Maps proxy (`/api/maps/places`, `/api/maps/route`)
- Vitest unit tests (21), ESLint, strict TypeScript, GitHub Actions CI

### Fixed (during pre-release hardening)
- All TypeScript errors resolved; `ignoreBuildErrors` removed
- Dark mode never activated (theme provider was not mounted)
- Refreshing a dashboard page bounced the user to `/login`
- Finishing a trip redirected to `/planner` instead of the dashboard
- Saved Places could not store a location, so navigating from them was broken
- Leaflet "`_leaflet_pos`" crash when leaving a map page mid-animation
- "Use my current location" used stale state on first click
- Chat replies rendered raw `**markdown**`; replies now computed from the real fare model
- Language selector only changed local state; it now drives the UI
- Simulated GPS walkthroughs no longer pollute trip history

### Removed
- Placeholder marketing claims, fake waitlist form, fake "Continue with Google", non-functional password/notification/privacy toggles
- Unused modules (route generators, navbar, route card) and duplicate files
