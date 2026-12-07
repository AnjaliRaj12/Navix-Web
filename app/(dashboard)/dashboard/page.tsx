"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { 
  Route, 
  Clock, 
  Leaf, 
  TrendingUp, 
  MapPin, 
  Navigation,
  Home,
  Briefcase,
  ChevronRight,
  Sparkles,
  Plus,
  Target
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  useAuthStore, 
  useRouteStore, 
  useSavedPlacesStore, 
  useTripsStore,
  useLocationStore,
  JAIPUR_LOCATIONS,
  type Location
} from "@/lib/store"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export default function DashboardPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const { setOrigin, setDestination } = useRouteStore()
  const { places, getHome, getWork } = useSavedPlacesStore()
  const { trips, getTotalTrips, getTotalDistance, getTotalCO2Saved, getAverageTime } = useTripsStore()
  const { requestLocation, isLoading: locationLoading } = useLocationStore()
  
  const [originInput, setOriginInput] = useState("")
  const [destinationInput, setDestinationInput] = useState("")
  const [originSuggestions, setOriginSuggestions] = useState<typeof JAIPUR_LOCATIONS[number][]>([])
  const [destSuggestions, setDestSuggestions] = useState<typeof JAIPUR_LOCATIONS[number][]>([])
  const [selectedOrigin, setSelectedOrigin] = useState<Location | null>(null)
  const [selectedDest, setSelectedDest] = useState<Location | null>(null)
  const [showOriginDropdown, setShowOriginDropdown] = useState(false)
  const [showDestDropdown, setShowDestDropdown] = useState(false)

  useEffect(() => {
    requestLocation()
  }, [requestLocation])

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good morning"
    if (hour < 17) return "Good afternoon"
    return "Good evening"
  }

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    })
  }

  const handleOriginChange = (value: string) => {
    setOriginInput(value)
    if (value.length > 1) {
      const filtered = JAIPUR_LOCATIONS.filter(loc => 
        loc.name.toLowerCase().includes(value.toLowerCase())
      )
      setOriginSuggestions(filtered)
      setShowOriginDropdown(filtered.length > 0)
    } else {
      setShowOriginDropdown(false)
    }
  }

  const handleDestChange = (value: string) => {
    setDestinationInput(value)
    if (value.length > 1) {
      const filtered = JAIPUR_LOCATIONS.filter(loc => 
        loc.name.toLowerCase().includes(value.toLowerCase())
      )
      setDestSuggestions(filtered)
      setShowDestDropdown(filtered.length > 0)
    } else {
      setShowDestDropdown(false)
    }
  }

  const selectOrigin = (loc: typeof JAIPUR_LOCATIONS[number]) => {
    setSelectedOrigin(loc)
    setOriginInput(loc.name)
    setShowOriginDropdown(false)
  }

  const selectDest = (loc: typeof JAIPUR_LOCATIONS[number]) => {
    setSelectedDest(loc)
    setDestinationInput(loc.name)
    setShowDestDropdown(false)
  }

  const handleFindRoutes = () => {
    if (selectedOrigin && selectedDest) {
      setOrigin(selectedOrigin)
      setDestination(selectedDest)
      router.push("/results")
    } else {
      toast.error("Please select locations from the suggestions")
    }
  }

  const handleUseCurrentLocation = async () => {
    await requestLocation()
    const { userLocation: current, error } = useLocationStore.getState()
    if (error || !current) {
      toast.error("Couldn't get your location", {
        description: error ?? "Please allow location access or search for a starting point."
      })
      return
    }
    setSelectedOrigin({ id: 'current', name: 'Current Location', lat: current.lat, lng: current.lng })
    setOriginInput('Current Location')
    toast.success('Using your current location')
  }

  const home = getHome()
  const work = getWork()
  const hasQuickCommute = home && work

  const totalTrips = getTotalTrips()
  const totalDistance = getTotalDistance()
  const co2Saved = getTotalCO2Saved()
  const avgTime = getAverageTime()

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              {getGreeting()}, {user?.name || "Traveler"}
            </h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {getCurrentTime()}
              <span className="mx-2">|</span>
              Plan your next journey
            </p>
          </div>
          <Link href="/planner">
            <Button className="gap-2">
              <Navigation className="w-4 h-4" />
              Plan New Route
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid - Show empty state or real data */}
      {totalTrips === 0 ? (
        <Card className="mb-8">
          <CardContent className="py-12 text-center">
            <Route className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-xl font-bold mb-2">No trips yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Plan your first route to see your travel statistics here
            </p>
            <Button onClick={() => router.push('/planner')} className="gap-2">
              <Navigation className="w-4 h-4" />
              Plan Your First Route
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Route className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{totalTrips}</p>
                  <p className="text-sm text-muted-foreground">Total Trips</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{avgTime} min</p>
                  <p className="text-sm text-muted-foreground">Avg. Commute</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <Leaf className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{co2Saved} kg</p>
                  <p className="text-sm text-muted-foreground">CO2 Saved</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{totalDistance} km</p>
                  <p className="text-sm text-muted-foreground">Total Distance</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Route Planner */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div>
                    <CardTitle>Quick Route Planner</CardTitle>
                    <p className="text-sm text-muted-foreground">Find the best route in Jaipur</p>
                  </div>
                </div>
                <Link href="/planner" className="text-sm text-primary hover:underline font-medium">
                  Advanced
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                {/* Origin Input */}
                <div className="relative">
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
                    <input
                      type="text"
                      placeholder="Starting location"
                      value={originInput}
                      onChange={(e) => handleOriginChange(e.target.value)}
                      onFocus={() => originInput.length > 1 && setShowOriginDropdown(true)}
                      className="w-full h-12 pl-12 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <button
                      onClick={handleUseCurrentLocation}
                      disabled={locationLoading}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-muted transition-colors"
                      title="Use current location"
                    >
                      <Target className={cn("w-4 h-4", locationLoading && "animate-pulse")} />
                    </button>
                  </div>
                  {showOriginDropdown && originSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-card border rounded-xl shadow-xl z-50 max-h-60 overflow-auto">
                      {originSuggestions.map((loc) => (
                        <button
                          key={loc.id}
                          onClick={() => selectOrigin(loc)}
                          className="w-full px-4 py-3 hover:bg-muted flex items-center gap-3 text-left transition-colors"
                        >
                          <MapPin className="w-4 h-4 text-primary shrink-0" />
                          <div>
                            <p className="font-medium text-sm">{loc.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Destination Input */}
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500 z-10" />
                  <input
                    type="text"
                    placeholder="Where to?"
                    value={destinationInput}
                    onChange={(e) => handleDestChange(e.target.value)}
                    onFocus={() => destinationInput.length > 1 && setShowDestDropdown(true)}
                    className="w-full h-12 pl-12 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  {showDestDropdown && destSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-card border rounded-xl shadow-xl z-50 max-h-60 overflow-auto">
                      {destSuggestions.map((loc) => (
                        <button
                          key={loc.id}
                          onClick={() => selectDest(loc)}
                          className="w-full px-4 py-3 hover:bg-muted flex items-center gap-3 text-left transition-colors"
                        >
                          <MapPin className="w-4 h-4 text-destructive shrink-0" />
                          <div>
                            <p className="font-medium text-sm">{loc.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <Button 
                className="w-full h-12 text-base gap-2"
                onClick={handleFindRoutes}
                disabled={!selectedOrigin || !selectedDest}
              >
                Find Routes
                <ChevronRight className="w-5 h-5" />
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Start typing to search locations in Jaipur
              </p>
            </CardContent>
          </Card>

          {/* Recent Trips */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Trips</CardTitle>
                <Link href="/analytics" className="text-sm text-primary hover:underline font-medium">
                  View all
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {trips.length === 0 ? (
                <div className="text-center py-8">
                  <Navigation className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
                  <p className="text-muted-foreground mb-4">No trips yet</p>
                  <Button variant="outline" onClick={() => router.push('/planner')}>
                    Plan Your First Route
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {trips.slice(-5).reverse().map((trip) => (
                    <div key={trip.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-colors">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{trip.origin.name} → {trip.destination.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {trip.route.mode} | {new Date(trip.completedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-muted-foreground">{trip.duration} min</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Quick Commute */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Commute</CardTitle>
            </CardHeader>
            <CardContent>
              {hasQuickCommute ? (
                <div className="space-y-3">
                  <button
                    className="w-full flex items-center gap-4 p-4 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
                    onClick={() => {
                      setOrigin(home.location)
                      setDestination(work.location)
                      router.push("/results")
                    }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-semibold">Home → Work</p>
                      <p className="text-sm text-muted-foreground">{home.name} → {work.name}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </button>
                  <button
                    className="w-full flex items-center gap-4 p-4 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
                    onClick={() => {
                      setOrigin(work.location)
                      setDestination(home.location)
                      router.push("/results")
                    }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-secondary-foreground">
                      <Home className="w-5 h-5" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-semibold">Work → Home</p>
                      <p className="text-sm text-muted-foreground">{work.name} → {home.name}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </button>
                </div>
              ) : (
                <div className="text-center py-6">
                  <Home className="w-10 h-10 mx-auto mb-3 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground mb-4">
                    Save your home and work locations for quick navigation
                  </p>
                  <Button variant="outline" onClick={() => router.push('/saved-places')} className="gap-2">
                    <Plus className="w-4 h-4" />
                    Add Locations
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Saved Places */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Saved Places</CardTitle>
                <Link href="/saved-places" className="text-sm text-primary hover:underline">
                  Manage
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {places.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground mb-3">No saved places yet</p>
                  <Button variant="outline" size="sm" onClick={() => router.push('/saved-places')}>
                    Add Place
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {places.slice(0, 3).map((place) => (
                    <div key={place.id} className="flex items-center gap-3 p-2 rounded-lg">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center",
                        place.type === 'home' ? 'bg-green-500/10 text-green-500' :
                        place.type === 'work' ? 'bg-blue-500/10 text-blue-500' :
                        'bg-amber-500/10 text-amber-500'
                      )}>
                        {place.type === 'home' ? <Home className="w-4 h-4" /> :
                         place.type === 'work' ? <Briefcase className="w-4 h-4" /> :
                         <MapPin className="w-4 h-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{place.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{place.address}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
