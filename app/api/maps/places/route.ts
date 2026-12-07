import { NextRequest, NextResponse } from 'next/server'
import { rateLimit } from '@/lib/rate-limit'

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY

interface GooglePlace {
  place_id?: string
  name: string
  formatted_address: string
  geometry: { location: { lat: number; lng: number } }
}

export async function GET(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'unknown'
    if (!rateLimit(ip, 30, 60000)) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
    }

    if (!GOOGLE_MAPS_API_KEY) {
      return NextResponse.json({ error: 'Maps not configured' }, { status: 503 })
    }

    const query = request.nextUrl.searchParams.get('query') ?? ''
    if (query.trim().length < 2) {
      return NextResponse.json({ error: 'Query too short' }, { status: 400 })
    }

    const url =
      `https://maps.googleapis.com/maps/api/place/textsearch/json?` +
      `query=${encodeURIComponent(query)}&` +
      `region=in&` +
      `key=${GOOGLE_MAPS_API_KEY}`

    const res = await fetch(url)
    const data = await res.json()

    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      return NextResponse.json({ results: [] })
    }

    const results = (data.results as GooglePlace[]).slice(0, 6).map((place, i) => ({
      id: place.place_id || String(i),
      name: place.name,
      address: place.formatted_address,
      lat: place.geometry.location.lat,
      lng: place.geometry.location.lng
    }))

    return NextResponse.json({ results })
  } catch (error) {
    console.error('Places API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
