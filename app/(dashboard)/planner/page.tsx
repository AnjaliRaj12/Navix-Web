"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"
import { 
  MapPin, 
  Target, 
  ArrowRightLeft, 
  Locate, 
  Zap, 
  Coins, 
  Footprints, 
  Leaf,
  ArrowRight,
  Navigation
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouteStore, useLocationStore } from "@/lib/store"
import { searchPlacesWithFallback, placeToLocation, type Place } from "@/lib/google-maps-client"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"
import { useDebounce } from "use-debounce"

// Dynamic import for Leaflet map (no SSR)
const MapComponent = dynamic(() => import("@/components/map-view"), { 
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-muted rounded-2xl flex items-center justify-center">
      <Spinner className="w-8 h-8" />
    </div>
  )
})

const preferences = [
  { id: 'fastest', label: 'Fastest', icon: Zap, description: 'Minimum travel time' },
  { id: 'cheapest', label: 'Cheapest', icon: Coins, description: 'Lowest cost option' },
  { id: 'comfort', label: 'Comfort', icon: Footprints, description: 'Fewer transfers' },
  { id: 'eco', label: 'Eco', icon: Leaf, description: 'Lower emissions' }
] as const

export default function PlannerPage() {
  const router = useRouter()
  const { 
    origin, 
    destination, 
    preference,
    isSearching,
    setOrigin, 
    setDestination, 
    setPreference,
    swapLocations,
    searchRoutes 
  } = useRouteStore()

  const { userLocation, requestLocation, isLoading: locationLoading } = useLocationStore()
  
  const [originInput, setOriginInput] = useState("")
  const [destInput, setDestInput] = useState("")
  const [originSuggestions, setOriginSuggestions] = useState<Place[]>([])
  const [destSuggestions, setDestSuggestions] = useState<Place[]>([])
  const [showOriginDropdown, setShowOriginDropdown] = useState(false)
  const [showDestDropdown, setShowDestDropdown] = useState(false)
  const [isSearchingOrigin, setIsSearchingOrigin] = useState(false)
  const [isSearchingDest, setIsSearchingDest] = useState(false)

  const [debouncedOrigin] = useDebounce(originInput, 400)
  const [debouncedDest] = useDebounce(destInput, 400)

  useEffect(() => { requestLocation() }, [requestLocation])

  useEffect(() => {
    if (origin) setOriginInput(origin.name)
    if (destination) setDestInput(destination.name)
  }, [origin, destination])

  // Origin search — Google Places with local fallback
  useEffect(() => {
    if (debouncedOrigin.length < 2) { setShowOriginDropdown(false); return }
    const doSearch = async () => {
      setIsSearchingOrigin(true)
      const results = await searchPlacesWithFallback(debouncedOrigin)
      setOriginSuggestions(results)
      setShowOriginDropdown(results.length > 0)
      setIsSearchingOrigin(false)
    }
    doSearch()
  }, [debouncedOrigin])

  // Destination search — Google Places with local fallback
  useEffect(() => {
    if (debouncedDest.length < 2) { setShowDestDropdown(false); return }
    const doSearch = async () => {
      setIsSearchingDest(true)
      const results = await searchPlacesWithFallback(debouncedDest)
      setDestSuggestions(results)
      setShowDestDropdown(results.length > 0)
      setIsSearchingDest(false)
    }
    doSearch()
  }, [debouncedDest])

  const handleOriginChange = (value: string) => {
    setOriginInput(value)
    if (value.length < 2) setShowOriginDropdown(false)
  }

  const handleDestChange = (value: string) => {
    setDestInput(value)
    if (value.length < 2) setShowDestDropdown(false)
  }

  const selectOrigin = (loc: Place) => {
    setOrigin(placeToLocation(loc))
    setOriginInput(loc.name)
    setShowOriginDropdown(false)
  }

  const selectDest = (loc: Place) => {
    setDestination(placeToLocation(loc))
    setDestInput(loc.name)
    setShowDestDropdown(false)
  }

  const handleSwap = () => {
    swapLocations()
    setOriginInput(destination?.name || "")
    setDestInput(origin?.name || "")
  }

  const handleUseLocation = async () => {
    await requestLocation()
    const { userLocation: current, error } = useLocationStore.getState()
    if (error || !current) {
      toast.error("Couldn't get your location", {
        description: error ?? "Please allow location access or search for a starting point."
      })
      return
    }
    setOrigin({ id: 'current', name: 'Current Location', lat: current.lat, lng: current.lng })
    setOriginInput('Current Location')
    toast.success("Using your current location")
  }

  const handleSearch = async () => {
    if (!origin || !destination) {
      toast.error("Please select both locations from the suggestions")
      return
    }
    
    await searchRoutes()
    router.push("/results")
  }

  // Calculate map center
  const mapCenter = origin 
    ? [origin.lat, origin.lng] as [number, number]
    : userLocation 
    ? [userLocation.lat, userLocation.lng] as [number, number]
    : [26.9124, 75.7873] as [number, number] // Jaipur center

  return (
    <div className="h-[calc(100vh-4rem)] p-4 lg:p-6">
      <div className="h-full grid lg:grid-cols-5 gap-6">
        {/* Left Panel - Inputs */}
        <div className="lg:col-span-2 overflow-auto">
          <Card className="sticky top-0">
            <CardHeader className="pb-4">
              <CardTitle className="text-2xl">Plan Your Route</CardTitle>
              <p className="text-sm text-muted-foreground">
                Search locations in Jaipur to find the best route
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Origin Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  Starting Point
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
                  <input
                    type="text"
                    placeholder="Search starting location..."
                    value={originInput}
                    onChange={(e) => handleOriginChange(e.target.value)}
                    onFocus={() => originInput.length > 1 && setShowOriginDropdown(true)}
                    className="w-full h-12 pl-12 pr-12 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button
                    onClick={handleUseLocation}
                    disabled={locationLoading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg hover:bg-muted transition-colors"
                    title="Use current location"
                  >
                    <Locate className={cn("w-5 h-5", locationLoading && "animate-pulse text-primary")} />
                  </button>
                  
                  {isSearchingOrigin && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-card border rounded-xl shadow-xl z-50 px-4 py-3 text-sm text-muted-foreground flex items-center gap-2">
                      <Spinner className="w-4 h-4" /> Searching…
                    </div>
                  )}
                  {!isSearchingOrigin && showOriginDropdown && originSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-card border rounded-xl shadow-xl z-50 max-h-60 overflow-auto">
                      {originSuggestions.map((loc) => (
                        <button
                          key={loc.id}
                          onClick={() => selectOrigin(loc)}
                          className="w-full px-4 py-3 hover:bg-muted flex items-center gap-3 text-left transition-colors first:rounded-t-xl last:rounded-b-xl"
                        >
                          <MapPin className="w-4 h-4 text-green-500 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate">{loc.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{loc.address}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Swap Button */}
              <div className="flex items-center justify-center">
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-full"
                  onClick={handleSwap}
                  disabled={!origin && !destination}
                >
                  <ArrowRightLeft className="w-4 h-4" />
                </Button>
              </div>

              {/* Destination Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  Destination
                </label>
                <div className="relative">
                  <Target className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />
                  <input
                    type="text"
                    placeholder="Where to?"
                    value={destInput}
                    onChange={(e) => handleDestChange(e.target.value)}
                    onFocus={() => destInput.length > 1 && setShowDestDropdown(true)}
                    className="w-full h-12 pl-12 pr-4 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  
                  {isSearchingDest && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-card border rounded-xl shadow-xl z-50 px-4 py-3 text-sm text-muted-foreground flex items-center gap-2">
                      <Spinner className="w-4 h-4" /> Searching…
                    </div>
                  )}
                  {!isSearchingDest && showDestDropdown && destSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-card border rounded-xl shadow-xl z-50 max-h-60 overflow-auto">
                      {destSuggestions.map((loc) => (
                        <button
                          key={loc.id}
                          onClick={() => selectDest(loc)}
                          className="w-full px-4 py-3 hover:bg-muted flex items-center gap-3 text-left transition-colors first:rounded-t-xl last:rounded-b-xl"
                        >
                          <Target className="w-4 h-4 text-red-500 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate">{loc.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{loc.address}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Travel Preferences */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Travel Preference</label>
                <div className="grid grid-cols-2 gap-2">
                  {preferences.map((pref) => (
                    <button
                      key={pref.id}
                      onClick={() => setPreference(pref.id)}
                      className={cn(
                        "p-3 rounded-xl border-2 transition-all text-left",
                        preference === pref.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <pref.icon className={cn(
                          "w-4 h-4",
                          preference === pref.id ? "text-primary" : "text-muted-foreground"
                        )} />
                        <span className="font-medium text-sm">{pref.label}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{pref.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Search Button */}
              <Button
                className="w-full h-12 text-base gap-2"
                onClick={handleSearch}
                disabled={isSearching || !origin || !destination}
              >
                {isSearching ? (
                  <>
                    <Spinner className="w-5 h-5" />
                    Finding Routes...
                  </>
                ) : (
                  <>
                    <Navigation className="w-5 h-5" />
                    Find Routes
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Showing locations in Jaipur, Rajasthan
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Map */}
        <div className="lg:col-span-3 h-full min-h-[400px] rounded-2xl overflow-hidden border">
          <MapComponent
            center={mapCenter}
            zoom={12}
            origin={origin}
            destination={destination}
            userLocation={userLocation}
          />
        </div>
      </div>
    </div>
  )
}
