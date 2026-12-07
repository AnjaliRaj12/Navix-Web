import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { calculateTransportOptions } from '@/lib/cost-calculator'

const origin = { name: 'A', lat: 26.92, lng: 75.82 }
const destination = { name: 'B', lat: 26.85, lng: 75.8 }

function at(hour: number) {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 0, 15, hour, 0, 0))
}

describe('calculateTransportOptions', () => {
  beforeEach(() => at(14))
  afterEach(() => vi.useRealTimers())

  it('offers cab, auto and bus for a 10 km trip but not walking', () => {
    const modes = calculateTransportOptions(10, 30, origin, destination).map(o => o.mode)
    expect(modes).toEqual(expect.arrayContaining(['cab', 'auto', 'bus']))
    expect(modes).not.toContain('walk')
  })

  it('offers walking (and no bus) for a short 1.5 km trip', () => {
    const modes = calculateTransportOptions(1.5, 5, origin, destination).map(o => o.mode)
    expect(modes).toContain('walk')
    expect(modes).not.toContain('bus')
  })

  it('prices options from the per-km model', () => {
    const options = calculateTransportOptions(10, 30, origin, destination)
    expect(options.find(o => o.mode === 'cab')!.totalCost).toBe(210)
    expect(options.find(o => o.mode === 'auto')!.totalCost).toBe(150)
    expect(options.find(o => o.mode === 'bus')!.totalCost).toBe(30)
  })

  it('reports savings relative to the cab fare', () => {
    const options = calculateTransportOptions(10, 30, origin, destination)
    const cab = options.find(o => o.mode === 'cab')!
    const bus = options.find(o => o.mode === 'bus')!
    expect(cab.savings).toBe(0)
    expect(bus.savings).toBe(cab.totalCost - bus.totalCost)
  })

  it('returns options sorted fastest first', () => {
    const times = calculateTransportOptions(10, 30, origin, destination).map(o => o.time)
    expect([...times].sort((a, b) => a - b)).toEqual(times)
  })

  it('inflates travel time at peak hours', () => {
    vi.setSystemTime(new Date(2026, 0, 15, 9, 0, 0))
    const peak = calculateTransportOptions(10, 30, origin, destination).find(o => o.mode === 'cab')!
    vi.setSystemTime(new Date(2026, 0, 15, 22, 0, 0))
    const night = calculateTransportOptions(10, 30, origin, destination).find(o => o.mode === 'cab')!
    expect(peak.time).toBe(42) // 30 × 1.4
    expect(night.time).toBe(30)
  })
})
