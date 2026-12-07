import { NextRequest, NextResponse } from 'next/server'
import { rateLimit } from '@/lib/rate-limit'

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY

interface GoogleStep {
  html_instructions: string
  travel_mode: 'WALKING' | 'TRANSIT' | 'DRIVING'
  distance: { text: string }
  duration: { text: string }
  transit_details?: {
    line: { short_name?: string; name: string; vehicle: { type: string } }
    num_stops: number
    departure_time: { text: string }
    arrival_time: { text: string }
    departure_stop: { name: string }
    arrival_stop: { name: string }
    headsign?: string
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'unknown'
    if (!rateLimit(ip, 20, 60000)) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })
    }

    if (!GOOGLE_MAPS_API_KEY) {
      return NextResponse.json({ error: 'Maps not configured' }, { status: 503 })
    }

    const body = await request.json()
    const { origin, destination, mode = 'transit' } = body

    if (!origin?.lat || !origin?.lng || !destination?.lat || !destination?.lng) {
      return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 })
    }

    const url =
      `https://maps.googleapis.com/maps/api/directions/json?` +
      `origin=${origin.lat},${origin.lng}&` +
      `destination=${destination.lat},${destination.lng}&` +
      `mode=${mode}&` +
      `transit_mode=bus|subway|train&` +
      `region=in&` +
      `alternatives=true&` +
      `key=${GOOGLE_MAPS_API_KEY}`

    const res = await fetch(url)
    if (!res.ok) throw new Error(`Google API error: ${res.status}`)

    const data = await res.json()

    if (data.status !== 'OK') {
      return NextResponse.json({ error: 'No routes found', googleStatus: data.status }, { status: 404 })
    }

    const leg = data.routes[0].legs[0]

    return NextResponse.json({
      distance: leg.distance.text,
      duration: leg.duration.text,
      fare: leg.fare?.value ?? null,
      polyline: data.routes[0].overview_polyline.points,
      steps: (leg.steps as GoogleStep[]).map((step) => ({
        instruction: step.html_instructions.replace(/<[^>]*>/g, ''),
        distance: step.distance.text,
        duration: step.duration.text,
        mode: step.travel_mode,
        transitDetails: step.transit_details
          ? {
              line: step.transit_details.line.short_name || step.transit_details.line.name,
              vehicle: step.transit_details.line.vehicle.type,
              stops: step.transit_details.num_stops,
              departure: step.transit_details.departure_time.text,
              arrival: step.transit_details.arrival_time.text,
              departureStop: step.transit_details.departure_stop.name,
              arrivalStop: step.transit_details.arrival_stop.name,
              headsign: step.transit_details.headsign ?? null
            }
          : null
      }))
    })
  } catch (error) {
    console.error('Route API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
