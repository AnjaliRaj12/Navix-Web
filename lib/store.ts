"use client"

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { getAssistantReply } from '@/lib/assistant'
import {
  JAIPUR_LOCATIONS,
  calculateDistance,
  getTrafficLevel,
  calculateFare,
  calculateCO2,
  type Location
} from '@/lib/transport'

export { JAIPUR_LOCATIONS, calculateDistance, getTrafficLevel, calculateFare, calculateCO2 }
export type { Location }

interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

interface Profile {
  name: string
  createdAt: string
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  /** Remembered display name + creation date per account id, so logging out and back in keeps them. */
  profiles: Record<string, Profile>
  login: (email: string, password: string) => Promise<boolean>
  loginAsGuest: () => Promise<boolean>
  signup: (name: string, email: string, password: string) => Promise<boolean>
  logout: () => void
  setUser: (user: User) => void
}

function makeUserId(email: string) {
  return email.toLowerCase().trim().replace(/[^a-z0-9@._-]/g, '_')
}

function syncDataStores(userId: string | null) {
  setTimeout(() => {
    useTripsStore.getState().setCurrentUser(userId)
    useSavedPlacesStore.getState().setCurrentUser(userId)
    useSavedRoutesStore.getState().setCurrentUser(userId)
  }, 0)
}

function nameFromEmail(email: string) {
  return email
    .split('@')[0]
    .replace(/[._]/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      profiles: {},
      login: async (email: string, _password: string) => {
        await new Promise(resolve => setTimeout(resolve, 600))
        const id = makeUserId(email)
        const known = get().profiles[id]
        const profile: Profile = known ?? { name: nameFromEmail(email), createdAt: new Date().toISOString() }
        set({
          user: { id, email, ...profile },
          isAuthenticated: true,
          profiles: { ...get().profiles, [id]: profile }
        })
        syncDataStores(id)
        return true
      },
      loginAsGuest: async () => {
        await new Promise(resolve => setTimeout(resolve, 400))
        const id = 'guest'
        const known = get().profiles[id]
        const profile: Profile = known ?? { name: 'Guest', createdAt: new Date().toISOString() }
        set({
          user: { id, email: '', ...profile },
          isAuthenticated: true,
          profiles: { ...get().profiles, [id]: profile }
        })
        syncDataStores(id)
        return true
      },
      signup: async (name: string, email: string, _password: string) => {
        await new Promise(resolve => setTimeout(resolve, 600))
        const id = makeUserId(email)
        const known = get().profiles[id]
        const profile: Profile = { name, createdAt: known?.createdAt ?? new Date().toISOString() }
        set({
          user: { id, email, ...profile },
          isAuthenticated: true,
          profiles: { ...get().profiles, [id]: profile }
        })
        syncDataStores(id)
        return true
      },
      logout: () => {
        set({ user: null, isAuthenticated: false })
        syncDataStores(null)
      },
      setUser: (user) => {
        set({
          user,
          isAuthenticated: true,
          profiles: { ...get().profiles, [user.id]: { name: user.name, createdAt: user.createdAt } }
        })
        syncDataStores(user.id)
      }
    }),
    {
      name: 'navix-auth',
      onRehydrateStorage: () => (state) => {
        if (state?.user?.id) {
          syncDataStores(state.user.id)
        }
      }
    }
  )
)

export interface RouteStep {
  type: 'walk' | 'cab' | 'auto' | 'bus' | 'metro' | 'bike'
  title: string
  description: string
  instruction: string
  duration: number
  distance: number
  fare?: number
  stops?: number
}

export interface Route {
  id: string
  mode: 'cab' | 'auto' | 'bus' | 'bike' | 'walk' | 'metro' | 'mixed'
  name: string
  time: number // in minutes
  distance: number // in km
  cost: number
  traffic: 'low' | 'medium' | 'heavy' | 'none'
  co2: number
  transfers: number
  tags: string[]
  steps: RouteStep[]
}

interface RouteState {
  origin: Location | null
  destination: Location | null
  routes: Route[]
  selectedRoute: Route | null
  preference: 'fastest' | 'cheapest' | 'comfort' | 'eco'
  isSearching: boolean
  setOrigin: (origin: Location | null) => void
  setDestination: (destination: Location | null) => void
  swapLocations: () => void
  setRoutes: (routes: Route[]) => void
  selectRoute: (route: Route | null) => void
  setPreference: (preference: 'fastest' | 'cheapest' | 'comfort' | 'eco') => void
  setIsSearching: (searching: boolean) => void
  searchRoutes: () => Promise<void>
  clearRoutes: () => void
}

function generateRouteSteps(origin: Location, destination: Location, mode: string, distance: number): RouteStep[] {
  const walkToPickup: RouteStep = {
    type: 'walk',
    title: 'Walk to pickup point',
    description: `Walk from ${origin.name}`,
    instruction: 'Walk to the nearest road where a vehicle can pick you up',
    duration: 2,
    distance: 0.15
  }

  const walkToDestination: RouteStep = {
    type: 'walk',
    title: 'Walk to destination',
    description: `Walk to ${destination.name}`,
    instruction: `Walk the last stretch to ${destination.name}`,
    duration: 3,
    distance: 0.2
  }

  switch (mode) {
    case 'cab':
      return [
        walkToPickup,
        {
          type: 'cab',
          title: 'Take Cab',
          description: `Cab to ${destination.name}`,
          instruction: `Travel via main road towards ${destination.name}`,
          duration: Math.round(distance * 3),
          distance: distance - 0.35,
          fare: calculateFare('cab', distance)
        },
        walkToDestination
      ]
    case 'auto':
      return [
        walkToPickup,
        {
          type: 'auto',
          title: 'Take Auto-rickshaw',
          description: `Auto to ${destination.name}`,
          instruction: `Travel towards ${destination.name}`,
          duration: Math.round(distance * 3.5),
          distance: distance - 0.35,
          fare: calculateFare('auto', distance)
        },
        walkToDestination
      ]
    case 'bus':
      return [
        {
          type: 'walk',
          title: 'Walk to Bus Stop',
          description: 'Walk to nearest bus stop',
          instruction: `Walk to the nearest bus stop towards ${destination.name}`,
          duration: 4,
          distance: 0.3
        },
        {
          type: 'bus',
          title: 'Board city bus',
          description: `City bus towards ${destination.name}`,
          instruction: `Get on at ${origin.name} stop, get off near ${destination.name}`,
          duration: Math.round(distance * 4),
          distance: distance - 0.6,
          fare: calculateFare('bus', distance),
          stops: Math.round(distance * 1.5)
        },
        {
          type: 'walk',
          title: 'Walk to Destination',
          description: `Walk to ${destination.name}`,
          instruction: `Walk to ${destination.name}`,
          duration: 4,
          distance: 0.3
        }
      ]
    default:
      return [walkToPickup, walkToDestination]
  }
}

export const useRouteStore = create<RouteState>((set, get) => ({
  origin: null,
  destination: null,
  routes: [],
  selectedRoute: null,
  preference: 'fastest',
  isSearching: false,
  setOrigin: (origin) => set({ origin }),
  setDestination: (destination) => set({ destination }),
  swapLocations: () => {
    const { origin, destination } = get()
    set({ origin: destination, destination: origin })
  },
  setRoutes: (routes) => set({ routes }),
  selectRoute: (route) => set({ selectedRoute: route }),
  setPreference: (preference) => set({ preference }),
  setIsSearching: (isSearching) => set({ isSearching }),
  clearRoutes: () => set({ routes: [], selectedRoute: null }),
  searchRoutes: async () => {
    const { origin, destination, preference } = get()
    if (!origin || !destination) return

    set({ isSearching: true, routes: [], selectedRoute: null })
    await new Promise(resolve => setTimeout(resolve, 1200))
    
    const distance = calculateDistance(origin, destination)
    const traffic = getTrafficLevel()
    const trafficMultiplier = traffic === 'heavy' ? 1.4 : traffic === 'medium' ? 1.2 : 1

    const routes: Route[] = [
      {
        id: '1',
        mode: 'cab',
        name: 'Cab (Taxi)',
        time: Math.round(distance * 3 * trafficMultiplier),
        distance,
        cost: calculateFare('cab', distance),
        traffic,
        co2: calculateCO2('cab', distance),
        transfers: 0,
        tags: ['Fastest', 'Comfortable'],
        steps: generateRouteSteps(origin, destination, 'cab', distance)
      },
      {
        id: '2',
        mode: 'auto',
        name: 'Auto-rickshaw',
        time: Math.round(distance * 3.5 * trafficMultiplier),
        distance,
        cost: calculateFare('auto', distance),
        traffic,
        co2: calculateCO2('auto', distance),
        transfers: 0,
        tags: distance < 8 ? ['Budget Friendly'] : [],
        steps: generateRouteSteps(origin, destination, 'auto', distance)
      },
      {
        id: '3',
        mode: 'bus',
        name: 'Public Bus',
        time: Math.round(distance * 5 * trafficMultiplier),
        distance,
        cost: calculateFare('bus', distance),
        traffic,
        co2: calculateCO2('bus', distance),
        transfers: 0,
        tags: ['Cheapest', 'Eco-Friendly'],
        steps: generateRouteSteps(origin, destination, 'bus', distance)
      }
    ]

    // Walk option for short distances
    if (distance < 3) {
      routes.push({
        id: '4',
        mode: 'mixed',
        name: 'Walking',
        time: Math.round(distance * 12),
        distance,
        cost: 0,
        traffic: 'none',
        co2: 0,
        transfers: 0,
        tags: ['Free', 'Healthy', 'Eco-Friendly'],
        steps: [
          {
            type: 'walk',
            title: `Walk to ${destination.name}`,
            description: `Walk the entire ${distance} km`,
            instruction: 'Follow the main road and turn as directed',
            duration: Math.round(distance * 12),
            distance
          }
        ]
      })
    }

    // Auto + Bus for medium distances
    if (distance > 4) {
      routes.push({
        id: '5',
        mode: 'mixed',
        name: 'Auto + Bus',
        time: Math.round(distance * 4 * trafficMultiplier),
        distance,
        cost: Math.round(calculateFare('auto', distance * 0.3) + calculateFare('bus', distance * 0.7)),
        traffic,
        co2: calculateCO2('auto', distance * 0.3) + calculateCO2('bus', distance * 0.7),
        transfers: 1,
        tags: ['Balanced'],
        steps: [
          { type: 'walk', title: 'Walk to Auto Stand', description: 'Walk to nearest auto stand', instruction: 'Head to main road', duration: 3, distance: 0.2 },
          { type: 'auto', title: 'Take Auto to Bus Stand', description: 'Auto to Sindhi Camp Bus Stand', instruction: 'Ask auto driver for Sindhi Camp', duration: Math.round(distance * 0.3 * 3), distance: Math.round(distance * 0.3 * 10) / 10, fare: calculateFare('auto', distance * 0.3) },
          { type: 'bus', title: 'Board City Bus', description: `Bus towards ${destination.name}`, instruction: `Board a bus going to ${destination.name} area`, duration: Math.round(distance * 0.7 * 4), distance: Math.round(distance * 0.7 * 10) / 10, fare: calculateFare('bus', distance * 0.7), stops: Math.round(distance * 0.7 * 1.5) },
          { type: 'walk', title: 'Walk to Destination', description: `Final walk to ${destination.name}`, instruction: `Walk the last stretch to ${destination.name}`, duration: 3, distance: 0.25 }
        ]
      })
    }

    // Bus + Metro combo (Jaipur metro is Mansarovar ↔ Chandpole/Badi Chaupar)
    if (distance > 3) {
      const metroLeg = Math.min(distance * 0.5, 9) // max metro leg ~9km
      const busFeed = distance - metroLeg
      routes.push({
        id: '6',
        mode: 'mixed',
        name: 'Bus + Metro',
        time: Math.round((busFeed * 5 + metroLeg * 2) * trafficMultiplier * 0.9),
        distance,
        cost: Math.round(calculateFare('bus', busFeed) + calculateFare('metro', metroLeg)),
        traffic,
        co2: calculateCO2('bus', busFeed) + calculateCO2('metro', metroLeg),
        transfers: 2,
        tags: ['Eco-Friendly', 'Cheapest'],
        steps: [
          { type: 'walk', title: 'Walk to Bus Stop', description: `Walk from ${origin.name} to nearest bus stop`, instruction: 'Head towards main road bus stop', duration: 4, distance: 0.3 },
          { type: 'bus', title: `Bus to Metro Station`, description: 'Take bus to nearest metro station', instruction: 'Board bus towards Chandpole / Mansarovar metro', duration: Math.round(busFeed * 5), distance: Math.round(busFeed * 10) / 10, fare: calculateFare('bus', busFeed), stops: Math.round(busFeed * 1.5) },
          { type: 'metro', title: 'Board Jaipur Metro', description: 'Take metro towards destination area', instruction: 'Jaipur Metro: Mansarovar ↔ Badi Chaupar line', duration: Math.round(metroLeg * 2), distance: Math.round(metroLeg * 10) / 10, fare: calculateFare('metro', metroLeg), stops: Math.round(metroLeg / 1.5) },
          { type: 'walk', title: 'Walk to Destination', description: `Final walk to ${destination.name}`, instruction: 'Exit metro and walk to destination', duration: 5, distance: 0.4 }
        ]
      })
    }

    // Metro + Auto combo for longer routes
    if (distance > 8) {
      const metroLeg = Math.min(distance * 0.6, 9)
      const autoLeg = distance - metroLeg
      routes.push({
        id: '7',
        mode: 'mixed',
        name: 'Metro + Auto',
        time: Math.round((metroLeg * 2 + autoLeg * 3.5) * trafficMultiplier * 0.85),
        distance,
        cost: Math.round(calculateFare('metro', metroLeg) + calculateFare('auto', autoLeg)),
        traffic,
        co2: calculateCO2('metro', metroLeg) + calculateCO2('auto', autoLeg),
        transfers: 1,
        tags: ['Balanced', 'Comfortable'],
        steps: [
          { type: 'walk', title: 'Walk to Metro Station', description: `Walk to nearest metro station from ${origin.name}`, instruction: 'Head to Jaipur Metro station', duration: 5, distance: 0.4 },
          { type: 'metro', title: 'Take Jaipur Metro', description: 'Metro to nearest station to destination', instruction: 'Board metro, alight at station near your destination', duration: Math.round(metroLeg * 2), distance: Math.round(metroLeg * 10) / 10, fare: calculateFare('metro', metroLeg), stops: Math.round(metroLeg / 1.5) },
          { type: 'auto', title: 'Auto from Metro Station', description: `Auto-rickshaw to ${destination.name}`, instruction: `Hail auto, tell driver: "${destination.name}"`, duration: Math.round(autoLeg * 3.5 * trafficMultiplier), distance: Math.round(autoLeg * 10) / 10, fare: calculateFare('auto', autoLeg) },
          { type: 'walk', title: 'Arrive at Destination', description: `You have reached ${destination.name}`, instruction: 'Destination reached', duration: 2, distance: 0.1 }
        ]
      })
    }

    // Add bike option for shorter distances
    if (distance < 10) {
      routes.push({
        id: '5',
        mode: 'bike',
        name: 'Bicycle',
        time: Math.round(distance * 4),
        distance,
        cost: 0,
        traffic: 'none',
        co2: 0,
        transfers: 0,
        tags: ['Free', 'Eco-Friendly', 'Healthy'],
        steps: [
          {
            type: 'bike',
            title: 'Cycle to Destination',
            description: `Cycle from ${origin.name} to ${destination.name}`,
            instruction: 'Follow the main road, stay on left side',
            duration: Math.round(distance * 4),
            distance
          }
        ]
      })
    }

    // Sort based on preference
    const sortedRoutes = [...routes].sort((a, b) => {
      switch (preference) {
        case 'fastest': return a.time - b.time
        case 'cheapest': return a.cost - b.cost
        case 'eco': return a.co2 - b.co2
        case 'comfort': return a.transfers - b.transfers
        default: return 0
      }
    })

    set({ routes: sortedRoutes, isSearching: false })
  }
}))

export interface SavedPlace {
  id: string
  name: string
  address: string
  type: 'home' | 'work' | 'favorite'
  location: Location
}

interface SavedPlacesState {
  _byUser: Record<string, SavedPlace[]>
  _currentUserId: string | null
  places: SavedPlace[]
  setCurrentUser: (userId: string | null) => void
  addPlace: (place: Omit<SavedPlace, 'id'>) => void
  removePlace: (id: string) => void
  updatePlace: (id: string, place: Partial<SavedPlace>) => void
  clearPlaces: () => void
  getHome: () => SavedPlace | undefined
  getWork: () => SavedPlace | undefined
}

export const useSavedPlacesStore = create<SavedPlacesState>()(
  persist(
    (set, get) => ({
      _byUser: {},
      _currentUserId: null,
      places: [],
      setCurrentUser: (userId) => {
        const byUser = get()._byUser
        set({ _currentUserId: userId, places: userId ? (byUser[userId] ?? []) : [] })
      },
      addPlace: (place) => {
        const { _currentUserId, _byUser } = get()
        if (!_currentUserId) return
        const newPlace = { ...place, id: Date.now().toString() }
        const userPlaces = [...(_byUser[_currentUserId] ?? []), newPlace]
        set({ _byUser: { ..._byUser, [_currentUserId]: userPlaces }, places: userPlaces })
      },
      removePlace: (id) => {
        const { _currentUserId, _byUser } = get()
        if (!_currentUserId) return
        const userPlaces = (_byUser[_currentUserId] ?? []).filter(p => p.id !== id)
        set({ _byUser: { ..._byUser, [_currentUserId]: userPlaces }, places: userPlaces })
      },
      updatePlace: (id, place) => {
        const { _currentUserId, _byUser } = get()
        if (!_currentUserId) return
        const userPlaces = (_byUser[_currentUserId] ?? []).map(p => p.id === id ? { ...p, ...place } : p)
        set({ _byUser: { ..._byUser, [_currentUserId]: userPlaces }, places: userPlaces })
      },
      clearPlaces: () => {
        const { _currentUserId, _byUser } = get()
        if (!_currentUserId) return
        set({ _byUser: { ..._byUser, [_currentUserId]: [] }, places: [] })
      },
      getHome: () => get().places.find(p => p.type === 'home'),
      getWork: () => get().places.find(p => p.type === 'work')
    }),
    {
      name: 'navix-places',
      partialize: (state) => ({ _byUser: state._byUser }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const userId = useAuthStore.getState().user?.id ?? null
          if (userId) state.setCurrentUser(userId)
        }
      }
    }
  )
)

export interface Trip {
  id: string
  origin: Location
  destination: Location
  route: Route
  completedAt: Date
  duration: number
  distance: number
  cost: number
  co2Saved: number
}

interface TripsState {
  _byUser: Record<string, Trip[]>
  _currentUserId: string | null
  trips: Trip[]
  setCurrentUser: (userId: string | null) => void
  addTrip: (trip: Omit<Trip, 'id'>) => void
  clearTrips: () => void
  getTotalTrips: () => number
  getTotalDistance: () => number
  getTotalCO2Saved: () => number
  getAverageTime: () => number
}

export const useTripsStore = create<TripsState>()(
  persist(
    (set, get) => ({
      _byUser: {},
      _currentUserId: null,
      trips: [],
      setCurrentUser: (userId) => {
        const byUser = get()._byUser
        set({ _currentUserId: userId, trips: userId ? (byUser[userId] ?? []) : [] })
      },
      addTrip: (trip) => {
        const { _currentUserId, _byUser } = get()
        if (!_currentUserId) return
        const newTrip = { ...trip, id: Date.now().toString() }
        const userTrips = [...(_byUser[_currentUserId] ?? []), newTrip]
        set({ _byUser: { ..._byUser, [_currentUserId]: userTrips }, trips: userTrips })
      },
      clearTrips: () => {
        const { _currentUserId, _byUser } = get()
        if (!_currentUserId) return
        set({ _byUser: { ..._byUser, [_currentUserId]: [] }, trips: [] })
      },
      getTotalTrips: () => get().trips.length,
      getTotalDistance: () => Math.round(get().trips.reduce((sum, t) => sum + t.distance, 0) * 10) / 10,
      getTotalCO2Saved: () => Math.round(get().trips.reduce((sum, t) => sum + t.co2Saved, 0) * 100) / 100,
      getAverageTime: () => {
        const trips = get().trips
        if (trips.length === 0) return 0
        return Math.round(trips.reduce((sum, t) => sum + t.duration, 0) / trips.length)
      }
    }),
    {
      name: 'navix-trips',
      partialize: (state) => ({ _byUser: state._byUser }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const userId = useAuthStore.getState().user?.id ?? null
          if (userId) state.setCurrentUser(userId)
        }
      }
    }
  )
)

export interface SavedRoute {
  id: string
  origin: Location
  destination: Location
  mode: Route['mode']
  name: string
  cost: number
  time: number
  distance: number
  savedAt: string
}

interface SavedRoutesState {
  _byUser: Record<string, SavedRoute[]>
  _currentUserId: string | null
  routes: SavedRoute[]
  setCurrentUser: (userId: string | null) => void
  saveRoute: (origin: Location, destination: Location, route: Route) => void
  removeRoute: (id: string) => void
  clearRoutes: () => void
  isRouteSaved: (originId: string, destinationId: string, mode: string) => boolean
}

export const useSavedRoutesStore = create<SavedRoutesState>()(
  persist(
    (set, get) => ({
      _byUser: {},
      _currentUserId: null,
      routes: [],
      setCurrentUser: (userId) => {
        const byUser = get()._byUser
        set({ _currentUserId: userId, routes: userId ? (byUser[userId] ?? []) : [] })
      },
      saveRoute: (origin, destination, route) => {
        const { _currentUserId, _byUser } = get()
        if (!_currentUserId) return
        const newRoute: SavedRoute = {
          id: Date.now().toString(),
          origin,
          destination,
          mode: route.mode,
          name: route.name,
          cost: route.cost,
          time: route.time,
          distance: route.distance,
          savedAt: new Date().toISOString()
        }
        const userRoutes = [...(_byUser[_currentUserId] ?? []), newRoute]
        set({ _byUser: { ..._byUser, [_currentUserId]: userRoutes }, routes: userRoutes })
      },
      clearRoutes: () => {
        const { _currentUserId, _byUser } = get()
        if (!_currentUserId) return
        set({ _byUser: { ..._byUser, [_currentUserId]: [] }, routes: [] })
      },
      removeRoute: (id) => {
        const { _currentUserId, _byUser } = get()
        if (!_currentUserId) return
        const userRoutes = (_byUser[_currentUserId] ?? []).filter(r => r.id !== id)
        set({ _byUser: { ..._byUser, [_currentUserId]: userRoutes }, routes: userRoutes })
      },
      isRouteSaved: (originId, destinationId, mode) =>
        get().routes.some(r => r.origin.id === originId && r.destination.id === destinationId && r.mode === mode)
    }),
    {
      name: 'navix-saved-routes',
      partialize: (state) => ({ _byUser: state._byUser }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const userId = useAuthStore.getState().user?.id ?? null
          if (userId) state.setCurrentUser(userId)
        }
      }
    }
  )
)

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface ChatState {
  messages: Message[]
  isTyping: boolean
  addMessage: (content: string, role: 'user' | 'assistant') => void
  sendMessage: (content: string) => Promise<void>
  clearMessages: () => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [
    {
      id: '1',
      role: 'assistant',
      content: "Hi! I'm the Navix travel assistant. Ask me about routes, fares, eco-friendly options or traffic in Jaipur. Where would you like to go?",
      timestamp: new Date()
    }
  ],
  isTyping: false,
  addMessage: (content, role) => set((state) => ({
    messages: [...state.messages, {
      id: Date.now().toString(),
      role,
      content,
      timestamp: new Date()
    }]
  })),
  sendMessage: async (content) => {
    const { addMessage } = get()
    addMessage(content, 'user')
    set({ isTyping: true })

    await new Promise(resolve => setTimeout(resolve, 500))

    const reply = getAssistantReply(content, {
      userLocation: useLocationStore.getState().userLocation
    })
    addMessage(reply, 'assistant')
    set({ isTyping: false })
  },
  clearMessages: () => set({ 
    messages: [{
      id: '1',
      role: 'assistant',
      content: "Hi! I'm the Navix travel assistant. Ask me about routes, fares, eco-friendly options or traffic in Jaipur.",
      timestamp: new Date()
    }] 
  })
}))

interface AppState {
  preferredMode: 'fastest' | 'cheapest' | 'balanced' | 'eco'
  recentSearches: Array<{
    origin: Location
    destination: Location
    timestamp: number
  }>
  setPreferredMode: (mode: AppState['preferredMode']) => void
  addRecentSearch: (origin: Location, destination: Location) => void
  clearRecentSearches: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      preferredMode: 'balanced',
      recentSearches: [],
      setPreferredMode: (mode) => set({ preferredMode: mode }),
      addRecentSearch: (origin, destination) => {
        const existing = get().recentSearches
        const newSearch = { origin, destination, timestamp: Date.now() }
        const updated = [newSearch, ...existing.filter(
          s => !(s.origin.id === origin.id && s.destination.id === destination.id)
        )].slice(0, 10)
        set({ recentSearches: updated })
      },
      clearRecentSearches: () => set({ recentSearches: [] })
    }),
    {
      name: 'navix-app-prefs',
      partialize: (state) => ({
        preferredMode: state.preferredMode,
        recentSearches: state.recentSearches
      })
    }
  )
)

interface UserLocation {
  lat: number
  lng: number
  accuracy: number
  timestamp: number
}

interface LocationState {
  userLocation: UserLocation | null
  isLoading: boolean
  error: string | null
  requestLocation: () => Promise<void>
  watchLocation: () => () => void
}

export const useLocationStore = create<LocationState>((set) => ({
  userLocation: null,
  isLoading: false,
  error: null,
  requestLocation: async () => {
    set({ isLoading: true, error: null })
    
    if (!navigator.geolocation) {
      set({ error: 'Geolocation not supported', isLoading: false })
      return
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          set({
            userLocation: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy,
              timestamp: position.timestamp
            },
            isLoading: false,
            error: null
          })
          resolve()
        },
        (error) => {
          set({ 
            error: error.message, 
            isLoading: false,
            // Default to Jaipur center if location access denied
            userLocation: {
              lat: 26.9124,
              lng: 75.7873,
              accuracy: 1000,
              timestamp: Date.now()
            }
          })
          resolve()
        },
        { enableHighAccuracy: true, timeout: 10000 }
      )
    })
  },
  watchLocation: () => {
    if (!navigator.geolocation) {
      set({ error: 'Geolocation not supported' })
      return () => {}
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        set({
          userLocation: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp
          },
          error: null
        })
      },
      (error) => {
        set({ error: error.message })
      },
      { enableHighAccuracy: true }
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }
}))
