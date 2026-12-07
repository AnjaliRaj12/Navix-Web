import { JAIPUR_LOCATIONS, type Location } from '@/lib/transport'

export interface Place {
  id: string
  name: string
  address: string
  lat: number
  lng: number
}

export interface TransitRoute {
  distance: string
  duration: string
  fare?: number | null
  steps: TransitStep[]
  polyline: string
}

export interface TransitStep {
  instruction: string
  distance: string
  duration: string
  mode: 'WALKING' | 'TRANSIT' | 'DRIVING'
  transitDetails?: {
    line: string
    vehicle: string
    stops: number
    departure: string
    arrival: string
    departureStop: string
    arrivalStop: string
    headsign?: string | null
  } | null
}

export async function searchPlaces(query: string): Promise<Place[]> {
  if (!query || query.trim().length < 2) return []
  try {
    const res = await fetch(`/api/maps/places?query=${encodeURIComponent(query)}`)
    if (!res.ok) return []
    const data = await res.json()
    return data.results || []
  } catch {
    return []
  }
}

export async function getTransitRoute(
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number },
  mode: 'transit' | 'driving' | 'walking' = 'transit'
): Promise<TransitRoute | null> {
  try {
    const res = await fetch('/api/maps/route', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ origin, destination, mode })
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

const LOCATION_TYPE_LABELS: Record<string, string> = {
  transport: 'Transport hub',
  landmark: 'Landmark',
  shopping: 'Shopping',
  hospital: 'Hospital',
  area: 'Neighbourhood'
}

/**
 * Search places via the server-side Google Places proxy. When Google is not
 * configured (or returns nothing) fall back to the built-in Jaipur dataset so
 * the app stays fully usable without an API key.
 */
export async function searchPlacesWithFallback(query: string): Promise<Place[]> {
  const q = query.trim()
  if (q.length < 2) return []

  const remote = await searchPlaces(q)
  if (remote.length > 0) return remote

  const needle = q.toLowerCase()
  return JAIPUR_LOCATIONS
    .filter(l => l.name.toLowerCase().includes(needle))
    .map((l): Place => ({
      id: l.id,
      name: l.name,
      address: `${LOCATION_TYPE_LABELS[l.type] ?? 'Place'}, Jaipur`,
      lat: l.lat,
      lng: l.lng
    }))
}

export function placeToLocation(place: Place): Location {
  return { id: place.id, name: place.name, lat: place.lat, lng: place.lng }
}
