import {
  JAIPUR_LOCATIONS,
  calculateDistance,
  getTrafficLevel,
  calculateCO2,
  type Location
} from '@/lib/transport'
import { calculateTransportOptions } from '@/lib/cost-calculator'

/** Where the user is starting from when the assistant answers a route question. */
export interface AssistantContext {
  userLocation?: { lat: number; lng: number } | null
  now?: Date
}

const DEFAULT_ORIGIN: Location = JAIPUR_LOCATIONS[1] // Jaipur Railway Station

const ALIASES: Record<string, string> = {
  airport: 'Jaipur International Airport',
  station: 'Jaipur Railway Station',
  railway: 'Jaipur Railway Station',
  'bus stand': 'Sindhi Camp Bus Stand',
  amer: 'Amber Fort',
  amber: 'Amber Fort',
  fort: 'Amber Fort'
}

/** Find a known Jaipur location mentioned in free text. */
export function findLocation(text: string): Location | null {
  const lower = text.toLowerCase()
  const exact = JAIPUR_LOCATIONS.find(l => lower.includes(l.name.toLowerCase()))
  if (exact) return exact
  for (const [alias, name] of Object.entries(ALIASES)) {
    if (lower.includes(alias)) return JAIPUR_LOCATIONS.find(l => l.name === name) ?? null
  }
  return null
}

function formatMinutes(min: number): string {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

function describeTrip(destination: Location, ctx: AssistantContext, focus?: 'eco' | 'cheap'): string {
  const origin: Location = ctx.userLocation
    ? { id: 'current', name: 'your location', lat: ctx.userLocation.lat, lng: ctx.userLocation.lng }
    : DEFAULT_ORIGIN
  const distance = calculateDistance(origin, destination)
  if (distance < 0.1) return `You're already at ${destination.name}.`

  const options = calculateTransportOptions(distance, Math.round(distance * 3), origin, destination)
  const sorted =
    focus === 'eco' ? [...options].sort((a, b) => a.co2 - b.co2)
    : focus === 'cheap' ? [...options].sort((a, b) => a.totalCost - b.totalCost)
    : options

  const lines = sorted.map(o =>
    `**${o.name}**: ~${formatMinutes(o.time)}, ₹${o.totalCost}, ${o.co2} kg CO₂`
  )
  const fromNote = ctx.userLocation
    ? ''
    : `\n\n(Estimated from ${DEFAULT_ORIGIN.name}. Allow location access in the planner to start from where you are.)`

  return `To reach **${destination.name}** from ${origin.name} (${distance} km):\n\n${lines.join('\n')}${fromNote}\n\nOpen the Route Planner for a full comparison and live navigation. Fares and times are estimates.`
}

/**
 * Rule-based travel assistant. It understands a handful of intents (routes,
 * fares, eco options, traffic, sights) and answers them from the same fare and
 * emissions model used by the rest of the app.
 */
export function getAssistantReply(message: string, ctx: AssistantContext = {}): string {
  const text = message.toLowerCase()
  const destination = findLocation(message)

  if (/\b(eco|green|emission|co2|carbon|environment)/.test(text)) {
    if (destination) return describeTrip(destination, ctx, 'eco')
    const perKm = (['walk', 'metro', 'bus', 'auto', 'cab'] as const)
      .map(m => `**${m[0].toUpperCase()}${m.slice(1)}**: ${calculateCO2(m, 1)} kg CO₂ per km`)
      .join('\n')
    return `Greenest first (estimated emissions):\n\n${perKm}\n\nTell me a destination (e.g. "eco options to Amber Fort") and I'll work it out for your trip.`
  }

  if (/\b(traffic|congestion|rush|busy)/.test(text)) {
    const level = getTrafficLevel()
    const advice =
      level === 'heavy' ? 'Peak hours — expect slower trips (about 40% longer). Buses and autos will take longer than usual.'
      : level === 'medium' ? 'Moderate traffic — trips can take up to ~20% longer than free-flow.'
      : 'Roads should be clear — a good time to travel.'
    return `Traffic level right now (based on time of day): **${level}**.\n\n${advice}`
  }

  if (destination && /\b(cheap|cheapest|budget|save|afford)/.test(text)) {
    return describeTrip(destination, ctx, 'cheap')
  }

  if (destination) return describeTrip(destination, ctx)

  if (/\b(tourist|sight|visit|attraction|landmark|places?|see)\b/.test(text)) {
    const sights = JAIPUR_LOCATIONS.filter(l => l.type === 'landmark').map(l => `• ${l.name}`).join('\n')
    return `Landmarks I can plan routes to:\n\n${sights}\n\nAsk "How do I reach Hawa Mahal?" for fares and times.`
  }

  return `I can help with:\n\n• Routes, fares and times to Jaipur places (e.g. "How do I reach the airport?")\n• The cheapest or greenest way to get somewhere\n• Current traffic level\n• Landmarks worth visiting\n\nI answer from Navix's built-in fare and emissions model — no live data.`
}
