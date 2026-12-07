import { describe, expect, it } from 'vitest'
import {
  JAIPUR_LOCATIONS,
  calculateCO2,
  calculateDistance,
  calculateFare
} from '@/lib/transport'

const hawaMahal = JAIPUR_LOCATIONS.find(l => l.name === 'Hawa Mahal')!
const airport = JAIPUR_LOCATIONS.find(l => l.name === 'Jaipur International Airport')!

describe('calculateDistance (Haversine)', () => {
  it('is zero for identical points', () => {
    expect(calculateDistance(hawaMahal, hawaMahal)).toBe(0)
  })

  it('is symmetric', () => {
    expect(calculateDistance(hawaMahal, airport)).toBe(calculateDistance(airport, hawaMahal))
  })

  it('returns a plausible Hawa Mahal → Airport distance (~11 km)', () => {
    const d = calculateDistance(hawaMahal, airport)
    expect(d).toBeGreaterThan(10)
    expect(d).toBeLessThan(12.5)
  })
})

describe('calculateFare', () => {
  it('applies base + per-km pricing', () => {
    expect(calculateFare('cab', 10)).toBe(50 + 16 * 10)
    expect(calculateFare('auto', 10)).toBe(30 + 12 * 10)
    expect(calculateFare('bus', 10)).toBe(10 + 2 * 10)
    expect(calculateFare('metro', 10)).toBe(20 + 3 * 10)
  })

  it('is free for walking', () => {
    expect(calculateFare('walk', 5)).toBe(0)
  })
})

describe('calculateCO2', () => {
  it('scales with distance and ranks cab above bus above walking', () => {
    expect(calculateCO2('cab', 10)).toBe(1.5)
    expect(calculateCO2('cab', 10)).toBeGreaterThan(calculateCO2('bus', 10))
    expect(calculateCO2('walk', 10)).toBe(0)
  })
})

describe('JAIPUR_LOCATIONS', () => {
  it('has unique ids and coordinates inside Jaipur', () => {
    const ids = new Set(JAIPUR_LOCATIONS.map(l => l.id))
    expect(ids.size).toBe(JAIPUR_LOCATIONS.length)
    for (const l of JAIPUR_LOCATIONS) {
      expect(l.lat).toBeGreaterThan(26.7)
      expect(l.lat).toBeLessThan(27.1)
      expect(l.lng).toBeGreaterThan(75.6)
      expect(l.lng).toBeLessThan(76.0)
    }
  })
})
