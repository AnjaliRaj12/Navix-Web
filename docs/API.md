# API Reference

All endpoints live under `/api/maps` and are server-side proxies for Google Maps Platform. The API key is read from `GOOGLE_MAPS_API_KEY` and is never sent to the browser.

Common responses

| Status | Meaning |
|---|---|
| 400 | Invalid input (query shorter than 2 chars / missing coordinates) |
| 404 | No route found (`googleStatus` included) |
| 429 | Rate limit exceeded |
| 503 | `GOOGLE_MAPS_API_KEY` not configured |
| 500 | Unexpected server error |

---

## `GET /api/maps/places`
Text search for places, biased to India (`region=in`).

| Query param | Type | Notes |
|---|---|---|
| `query` | string | min. 2 characters |

**Rate limit:** 30 requests / minute / IP

```bash
curl "http://localhost:5000/api/maps/places?query=Hawa%20Mahal%20Jaipur"
```
```json
{
  "results": [
    { "id": "ChIJ...", "name": "Hawa Mahal", "address": "Hawa Mahal Rd, Jaipur", "lat": 26.9239, "lng": 75.8267 }
  ]
}
```
At most 6 results are returned. Google status other than `OK` / `ZERO_RESULTS` yields `{ "results": [] }`.

---

## `POST /api/maps/route`
Directions between two coordinates (alternatives requested; the first route is returned).

**Rate limit:** 20 requests / minute / IP

Body
```json
{
  "origin":      { "lat": 26.9239, "lng": 75.8267 },
  "destination": { "lat": 26.8242, "lng": 75.8122 },
  "mode": "transit"
}
```
`mode`: `transit` (default; bus / subway / train), `driving` or `walking`.

Response
```json
{
  "distance": "14.1 km",
  "duration": "42 mins",
  "fare": 35,
  "polyline": "<encoded overview polyline>",
  "steps": [
    {
      "instruction": "Walk to Sindhi Camp",
      "distance": "0.3 km",
      "duration": "4 mins",
      "mode": "WALKING",
      "transitDetails": null
    },
    {
      "instruction": "Bus towards Airport",
      "distance": "13.5 km",
      "duration": "35 mins",
      "mode": "TRANSIT",
      "transitDetails": {
        "line": "11B", "vehicle": "BUS", "stops": 14,
        "departure": "10:05 AM", "arrival": "10:40 AM",
        "departureStop": "...", "arrivalStop": "...", "headsign": "..."
      }
    }
  ]
}
```
HTML tags are stripped from Google's instructions. `fare` is `null` when Google provides none. (Example values are illustrative.)

---

## Client helpers
`lib/google-maps-client.ts` exposes `searchPlaces(query)` and `getTransitRoute(origin, destination, mode)`; both swallow network errors and return `[]` / `null` so the UI can fall back to local data.
