# Architecture

## 1. Overview
Navix is a Next.js 16 (App Router) application. Almost all UI is rendered by client components because the product is highly interactive (maps, GPS, charts, persisted state). The only server code is two thin Route Handlers that proxy Google Maps APIs.

## 2. Request / data flow

```
Planner ──(origin, destination, preference)──► useRouteStore (Zustand, in-memory)
   │                                                │
   └─ router.push('/results') ─────────────────────►│
Results page: calculateTransportOptions(distance, duration) ◄── lib/cost-calculator.ts
   │   distance = Haversine(origin, destination)  (lib/store.ts)
   ├─ Save   ─► useSavedRoutesStore.saveRoute()   ─► localStorage["navix-saved-routes"]
   └─ Navigate ► /navigate ─► GPS watchPosition + voice ─► useTripsStore.addTrip()
                                                          └► localStorage["navix-trips"]
Analytics / Dashboard ◄── derive stats from useTripsStore (useMemo)
```

## 3. State management (`lib/store.ts`)

| Store | Persisted key | Purpose |
|---|---|---|
| `useAuthStore` | `navix-auth` | Demo session (user, isAuthenticated) plus a `profiles` map that remembers each account's name and creation date; `login`, `signup`, `loginAsGuest`, `logout`, `setUser` |
| `useRouteStore` | — (memory) | Origin, destination, preference, generated route options, search state |
| `useTripsStore` | `navix-trips` | Completed trips, totals (distance, CO₂ saved, average time) |
| `useSavedPlacesStore` | `navix-places` | Home / Work / Favourite places |
| `useSavedRoutesStore` | `navix-saved-routes` | Bookmarked routes |
| `useChatStore` | — (memory) | Assistant conversation + rule-based reply logic |
| `useAppStore` | `navix-app-prefs` | Preferred mode |
| `useLocationStore` | — (memory) | Browser geolocation (one-shot + watch), falls back to Jaipur centre |

**Per-user isolation:** the trips, places and saved-routes stores keep a `_byUser: Record<userId, T[]>` map. `setCurrentUser(userId)` selects the active slice and is invoked on login/logout and by the dashboard layout, so several accounts can share a browser without seeing each other's data. Only `_byUser` is persisted (`partialize`).

## 4. Routing & layouts
- `app/layout.tsx` — root layout (self-hosted Inter font, `next-themes` ThemeProvider, Sonner toaster, Vercel Analytics, metadata/viewport).
- `app/(dashboard)/layout.tsx` — client-side auth guard (redirects to `/login` once mounted, so refreshes keep the session), syncs the per-user stores, renders `Sidebar` (desktop) / bottom nav (mobile) and wraps children in `LanguageProvider`.
- Public routes: `/`, `/login`, `/signup`, `/forgot-password`.

## 5. Server API (`app/api/maps/*`)
Both handlers: read `GOOGLE_MAPS_API_KEY` from the server environment → rate-limit by IP (`lib/rate-limit.ts`, in-memory sliding window) → validate input → call Google → normalise the response. See [API.md](API.md).

## 6. Domain logic modules (`lib/`)

| File | Responsibility |
|---|---|
| `transport.ts` | Pure helpers with no React/Zustand dependency: `JAIPUR_LOCATIONS`, `calculateDistance` (Haversine), `getTrafficLevel`, `calculateFare`, `calculateCO2` |
| `cost-calculator.ts` | Builds `TransportOption[]` (cab, auto, bus, walk) with traffic-adjusted time, fare, CO₂, savings, pros/cons/tips and the Uber deep link |
| `assistant.ts` | Pure `getAssistantReply(message, ctx)` — intent matching + answers computed from the two modules above |
| `google-maps-client.ts` | Typed browser client for `/api/maps` plus `searchPlacesWithFallback` (Google first, local dataset otherwise) |
| `language-context.tsx` | Translation dictionary + provider for 8 languages |
| `rate-limit.ts` | In-memory sliding-window limiter used by the API routes |

`transport.ts`, `cost-calculator.ts` and `assistant.ts` are unit-tested in `tests/`.

## 7. Map component (`components/map-view.tsx`)
`react-leaflet` map with OpenStreetMap tiles, custom green/red markers, route polyline, user-location marker, auto-fit bounds and recenter support. Loaded client-side only.

## 8. Live navigation (`app/(dashboard)/navigate`)
- `navigator.geolocation.watchPosition` → current position
- Haversine distance to the next waypoint; when < 80 m the next step is selected automatically (guarded by a ref to avoid double-advance)
- `speechSynthesis` reads the new instruction aloud unless muted
- On finish a `Trip` is written to `useTripsStore` (not for the labelled "Simulating" fallback used when GPS is unavailable)

## 9. Design system
shadcn/ui (new-york) components in `components/ui` built on Radix primitives; Tailwind CSS 4 with CSS variables for light/dark themes (class strategy, driven by `next-themes`); gradient/glass-morphism cards; lucide icons.

## 10. Trade-offs & future work
- localStorage persistence keeps the project backend-free, but data is not shared across devices → move to a database + real auth.
- In-memory rate limiter resets per server instance → use Redis/Upstash for production.
- Fare/time numbers are estimates → integrate GTFS / operator APIs.
