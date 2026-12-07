import { describe, expect, it } from 'vitest'
import { findLocation, getAssistantReply } from '@/lib/assistant'

describe('findLocation', () => {
  it('matches exact names case-insensitively', () => {
    expect(findLocation('take me to hawa mahal')?.name).toBe('Hawa Mahal')
  })

  it('matches aliases', () => {
    expect(findLocation('how do I reach the airport?')?.name).toBe('Jaipur International Airport')
    expect(findLocation('Amer')?.name).toBe('Amber Fort')
  })

  it('returns null when nothing matches', () => {
    expect(findLocation('hello there')).toBeNull()
  })
})

describe('getAssistantReply', () => {
  const ctx = { userLocation: { lat: 26.9124, lng: 75.7873 } }

  it('answers route questions with fares computed from the model', () => {
    const reply = getAssistantReply('How do I reach the airport?', ctx)
    expect(reply).toContain('Jaipur International Airport')
    expect(reply).toMatch(/₹\d+/)
    expect(reply).toContain('Cab')
  })

  it('tells users when the origin is assumed', () => {
    const reply = getAssistantReply('How do I reach Hawa Mahal?')
    expect(reply).toContain('Jaipur Railway Station')
  })

  it('lists per-km emissions for generic eco questions', () => {
    const reply = getAssistantReply('Show me eco-friendly options')
    expect(reply).toContain('kg CO₂ per km')
  })

  it('reports a traffic level', () => {
    expect(getAssistantReply("What's the traffic like?")).toMatch(/low|medium|heavy/)
  })

  it('falls back to a help message', () => {
    expect(getAssistantReply('asdf qwerty')).toContain('I can help with')
  })
})
