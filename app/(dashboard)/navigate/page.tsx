"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"
import {
  X,
  Locate,
  Volume2,
  VolumeX,
  ChevronRight,
  Check,
  Bookmark,
  BookmarkCheck,
  Home,
  Star,
  Navigation2,
  Radio
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useRouteStore, useTripsStore, useSavedPlacesStore, type RouteStep } from "@/lib/store"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"

const MapComponent = dynamic(() => import("@/components/map-view"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-muted flex items-center justify-center">
      <Spinner className="w-8 h-8" />
    </div>
  )
})

// ─── Math helpers ──────────────────────────────────────────────────────────────

function haversineMetres(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000
  const dLat = (b.lat - a.lat) * Math.PI / 180
  const dLng = (b.lng - a.lng) * Math.PI / 180
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
}

function interpolate(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
  t: number
) {
  return {
    lat: a.lat + (b.lat - a.lat) * t,
    lng: a.lng + (b.lng - a.lng) * t
  }
}

// Bearing in degrees (0 = North, 90 = East …)
function bearing(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const lat1 = a.lat * Math.PI / 180
  const lat2 = b.lat * Math.PI / 180
  const dLng = (b.lng - a.lng) * Math.PI / 180
  const y = Math.sin(dLng) * Math.cos(lat2)
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng)
  return ((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function StepIcon({ type }: { type: RouteStep['type'] }) {
  const icons: Record<string, string> = {
    walk: '🚶', cab: '🚕', auto: '🛺', bus: '🚌', metro: '🚇', bike: '🚲'
  }
  return <span className="text-2xl">{icons[type] || '📍'}</span>
}

type SaveType = 'home' | 'work' | 'favorite'

function SavePlaceModal({
  label,
  onSave,
  onClose
}: {
  label: string
  onSave: (type: SaveType) => void
  onClose: () => void
}) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-card rounded-2xl p-5 w-full max-w-xs shadow-2xl border">
        <div className="flex items-center justify-between mb-4">
          <p className="font-bold">Save &ldquo;{label}&rdquo;</p>
          <Button size="icon" variant="ghost" className="rounded-xl h-8 w-8" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-sm text-muted-foreground mb-4">Choose a category</p>
        <div className="space-y-2">
          {([
            { type: 'home' as SaveType, icon: Home, label: 'Home', color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/40' },
            { type: 'work' as SaveType, icon: Star, label: 'Work', color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40' },
            { type: 'favorite' as SaveType, icon: Bookmark, label: 'Favourite', color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/40' },
          ]).map(({ type, icon: Icon, label: lbl, color }) => (
            <button
              key={type}
              onClick={() => onSave(type)}
              className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-colors text-left"
            >
              <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", color)}>
                <Icon className="w-4 h-4" />
              </div>
              <span className="font-medium">{lbl}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function NavigatePage() {
  const router = useRouter()
  const { selectedRoute, origin, destination, clearRoutes } = useRouteStore()
  const { addTrip } = useTripsStore()
  const { addPlace, removePlace, places } = useSavedPlacesStore()

  const [currentStep, setCurrentStep] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [eta, setEta] = useState("")
  const [saveModal, setSaveModal] = useState<{ location: typeof origin; label: string } | null>(null)
  const [isCardExpanded, setIsCardExpanded] = useState(false)

  // GPS state — includes heading for the directional beam
  const [userPos, setUserPos] = useState<{
    lat: number
    lng: number
    heading: number | null
  } | null>(null)
  const [gpsMode, setGpsMode] = useState<'waiting' | 'gps' | 'simulated'>('waiting')

  const watchIdRef = useRef<number | null>(null)
  const autoAdvancedRef = useRef(false)
  const prevPosRef = useRef<{ lat: number; lng: number } | null>(null)

  // Simulation state
  const simFractionRef = useRef(0)           // 0 → 1 along route
  const simIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Waypoints for auto-step advance
  const stepWaypoints = useRef<{ lat: number; lng: number }[]>([])
  const isFinishingRef = useRef(false) // set when the trip ends so the missing-route guard doesn't redirect to /planner

  // ── Initialise navigation ──────────────────────────────────────────────────
  useEffect(() => {
    if (!selectedRoute || !origin || !destination) {
      if (!isFinishingRef.current) router.push("/planner")
      return
    }

    // Compute per-step waypoints along the straight line
    const totalDist = selectedRoute.steps.reduce((s, st) => s + st.distance, 0) || 1
    let cum = 0
    stepWaypoints.current = selectedRoute.steps.map(st => {
      cum += st.distance
      return interpolate(origin, destination, cum / totalDist)
    })

    // ETA
    const now = new Date()
    now.setMinutes(now.getMinutes() + selectedRoute.time)
    setEta(now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }))

    // ── Try real GPS first ─────────────────────────────────────────────────
    if (!navigator.geolocation) {
      startSimulation(origin, destination)
      return
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude: lat, longitude: lng, heading: rawHeading } = pos.coords
        const prev = prevPosRef.current

        // Compute bearing from movement if device doesn't provide heading
        const computedHeading =
          rawHeading !== null && rawHeading !== undefined
            ? rawHeading
            : prev
            ? bearing(prev, { lat, lng })
            : null

        prevPosRef.current = { lat, lng }
        setUserPos({ lat, lng, heading: computedHeading })
        setGpsMode('gps')

        // Stop any simulation
        if (simIntervalRef.current) {
          clearInterval(simIntervalRef.current)
          simIntervalRef.current = null
        }
      },
      () => {
        // GPS denied or unavailable — fall back to simulation
        if (gpsMode === 'waiting') {
          startSimulation(origin, destination)
        }
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 8000 }
    )

    return () => {
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current)
      if (simIntervalRef.current) clearInterval(simIntervalRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRoute, origin, destination])

  // ── Simulation ─────────────────────────────────────────────────────────────
  function startSimulation(
    org: { lat: number; lng: number },
    dst: { lat: number; lng: number }
  ) {
    setGpsMode('simulated')
    // Move from origin to destination over ~totalTime seconds, tick every 1.5 s
    const totalSteps = 200
    let tick = 0

    simIntervalRef.current = setInterval(() => {
      tick++
      const t = Math.min(tick / totalSteps, 1)
      simFractionRef.current = t

      const prev = interpolate(org, dst, Math.max(0, t - 0.005))
      const curr = interpolate(org, dst, t)
      const hdg = bearing(prev, curr)

      setUserPos({ lat: curr.lat, lng: curr.lng, heading: hdg })
      prevPosRef.current = curr

      if (t >= 1 && simIntervalRef.current) {
        clearInterval(simIntervalRef.current)
        simIntervalRef.current = null
      }
    }, 1500)
  }

  // ── Auto-advance step ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!userPos || !selectedRoute) return
    const waypoint = stepWaypoints.current[currentStep]
    if (!waypoint) return

    const dist = haversineMetres(userPos, waypoint)
    if (dist < 80 && !autoAdvancedRef.current) {
      autoAdvancedRef.current = true
      setTimeout(() => {
        if (currentStep < selectedRoute.steps.length - 1) {
          setCurrentStep(prev => {
            const next = prev + 1
            if (!isMuted) {
              toast.success(`Step ${next + 1}: ${selectedRoute.steps[next].title}`, { duration: 3000 })
              // Voice guidance
              if ('speechSynthesis' in window) {
                const utt = new SpeechSynthesisUtterance(selectedRoute.steps[next].instruction)
                utt.lang = 'en-IN'
                utt.rate = 0.9
                window.speechSynthesis.speak(utt)
              }
            }
            return next
          })
        }
        autoAdvancedRef.current = false
      }, 500)
    } else if (dist > 150) {
      autoAdvancedRef.current = false
    }
  }, [userPos, currentStep, selectedRoute, isMuted])

  if (!selectedRoute || !origin || !destination) return null

  const progress = ((currentStep + 1) / selectedRoute.steps.length) * 100
  const currentInstruction = selectedRoute.steps[currentStep]
  const distanceLeft = selectedRoute.steps.slice(currentStep).reduce((s, st) => s + st.distance, 0)

  const isAlreadySaved = (name: string) => places.some(p => p.name === name)

  const handleSavePlace = (type: SaveType) => {
    if (!saveModal?.location) return
    // Only one Home and one Work place: replace the existing one.
    if (type !== 'favorite') places.filter(p => p.type === type).forEach(p => removePlace(p.id))
    addPlace({ name: saveModal.location.name, address: saveModal.location.name, type, location: saveModal.location })
    toast.success(`"${saveModal.location.name}" saved!`)
    setSaveModal(null)
  }

  const handleNextStep = () => {
    if (currentStep < selectedRoute.steps.length - 1) {
      const next = currentStep + 1
      setCurrentStep(next)
      if (!isMuted) toast.success(selectedRoute.steps[next].title)
    } else {
      handleEndNavigation()
    }
  }

  const handleEndNavigation = () => {
    isFinishingRef.current = true
    if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current)
    if (simIntervalRef.current) clearInterval(simIntervalRef.current)
    // A simulated walkthrough (no GPS available) is not a real trip, so it is not logged.
    if (gpsMode === 'simulated') {
      clearRoutes()
      toast.info("Walkthrough finished", { description: "Simulated trips are not added to your history." })
      router.push("/dashboard")
      return
    }
    addTrip({
      origin,
      destination,
      route: selectedRoute,
      completedAt: new Date(),
      duration: selectedRoute.time,
      distance: selectedRoute.distance,
      cost: selectedRoute.cost,
      co2Saved: Math.max(0, 0.2 * selectedRoute.distance - selectedRoute.co2)
    })
    clearRoutes()
    toast.success("Trip completed!", { description: `${selectedRoute.distance} km in ${selectedRoute.time} min.` })
    router.push("/dashboard")
  }

  // Map center: follow GPS / simulated dot, or show midpoint before fix
  const mapCenter: [number, number] = userPos
    ? [userPos.lat, userPos.lng]
    : [(origin.lat + destination.lat) / 2, (origin.lng + destination.lng) / 2]

  return (
    <div className="fixed inset-0 z-50 bg-background">
      {/* ── Full-screen map ─────────────────────────────────────────── */}
      <div className="absolute inset-0">
        <MapComponent
          center={mapCenter}
          zoom={17}
          origin={origin}
          destination={destination}
          navigationPos={userPos}
          followUser={!!userPos}
          showRoute={true}
          isNavigating={true}
        />
      </div>

      {/* ── GPS status badge (top-right) ──────────────────────────── */}
      <div className="absolute top-4 right-4 z-20">
        {gpsMode === 'gps' && (
          <div className="flex items-center gap-1.5 bg-green-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
            <Radio className="w-3 h-3 animate-pulse" />
            GPS Active
          </div>
        )}
        {gpsMode === 'simulated' && (
          <div className="flex items-center gap-1.5 bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
            <Navigation2 className="w-3 h-3" />
            Simulating
          </div>
        )}
        {gpsMode === 'waiting' && (
          <div className="flex items-center gap-1.5 bg-slate-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
            <Spinner className="w-3 h-3" />
            Getting GPS…
          </div>
        )}
      </div>

      {/* ── LEFT SIDEBAR (desktop) ─────────────────────────────────── */}
      <div className="absolute left-4 top-4 bottom-4 w-60 hidden lg:flex flex-col gap-3 z-10">
        {/* Origin / Destination with save buttons */}
        <div className="bg-card/95 backdrop-blur-xl rounded-2xl border shadow-lg overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b">
            <div className="w-2.5 h-2.5 rounded-full bg-green-500 shrink-0" />
            <p className="text-sm font-medium flex-1 truncate">{origin.name}</p>
            {isAlreadySaved(origin.name) ? (
              <BookmarkCheck className="w-4 h-4 text-blue-500 shrink-0" />
            ) : (
              <button onClick={() => setSaveModal({ location: origin, label: origin.name })} className="text-muted-foreground hover:text-primary shrink-0">
                <Bookmark className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
            <p className="text-sm font-medium flex-1 truncate">{destination.name}</p>
            {isAlreadySaved(destination.name) ? (
              <BookmarkCheck className="w-4 h-4 text-blue-500 shrink-0" />
            ) : (
              <button onClick={() => setSaveModal({ location: destination, label: destination.name })} className="text-muted-foreground hover:text-primary shrink-0">
                <Bookmark className="w-4 h-4" />
              </button>
            )}
          </div>
          {gpsMode === 'gps' && (
            <div className="px-4 py-2 border-t bg-green-50 dark:bg-green-950/30">
              <div className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400">
                <Navigation2 className="w-3 h-3" />
                GPS active — tracking your position
              </div>
            </div>
          )}
          {gpsMode === 'simulated' && (
            <div className="px-4 py-2 border-t bg-amber-50 dark:bg-amber-950/30">
              <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                <Navigation2 className="w-3 h-3" />
                Simulating movement
              </div>
            </div>
          )}
        </div>

        {/* Route Steps */}
        <div className="bg-card/95 backdrop-blur-xl rounded-2xl border shadow-lg flex flex-col flex-1 min-h-0">
          <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
            <h3 className="font-bold text-sm">Route Steps</h3>
            <div className={cn(
              "flex items-center gap-1.5 px-2 py-1 rounded-lg",
              gpsMode === 'gps' ? "bg-green-500/10" : "bg-amber-500/10"
            )}>
              <span className={cn(
                "w-1.5 h-1.5 rounded-full animate-pulse",
                gpsMode === 'gps' ? "bg-green-500" : "bg-amber-500"
              )} />
              <span className={cn(
                "text-xs font-bold",
                gpsMode === 'gps' ? "text-green-600 dark:text-green-400" : "text-amber-600 dark:text-amber-400"
              )}>
                {gpsMode === 'gps' ? 'LIVE' : gpsMode === 'simulated' ? 'SIM' : '…'}
              </span>
            </div>
          </div>
          <div className="overflow-y-auto flex-1 p-3 space-y-1.5">
            {selectedRoute.steps.map((step, i) => (
              <button
                key={i}
                onClick={() => setCurrentStep(i)}
                className={cn(
                  "w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all",
                  i === currentStep
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : i < currentStep
                    ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                    : "hover:bg-muted text-foreground"
                )}
              >
                <div className={cn(
                  "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0",
                  i === currentStep ? "bg-primary-foreground text-primary"
                    : i < currentStep ? "bg-green-500 text-white"
                    : "bg-muted-foreground/20"
                )}>
                  {i < currentStep ? <Check className="w-3.5 h-3.5" /> : i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">{step.title}</p>
                  <p className="text-xs opacity-60">{step.duration} min · {step.distance} km</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── BOTTOM BAR — compact + collapsible ──────────────────────── */}
      <div className="absolute bottom-0 left-0 right-0 z-10 lg:ml-64">
        <div className="bg-card/97 backdrop-blur-xl rounded-t-3xl shadow-2xl border border-b-0 max-w-xl mx-auto lg:mx-0 transition-all duration-300">
          {/* Drag handle / toggle */}
          <div
            className="flex justify-center pt-3 pb-1 cursor-pointer"
            onClick={() => setIsCardExpanded(!isCardExpanded)}
          >
            <div className="w-10 h-1 bg-muted-foreground/30 rounded-full" />
          </div>

          {/* Always-visible: current step + actions */}
          <div className="px-4 pb-3 space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
                <StepIcon type={currentInstruction.type} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm leading-tight truncate">{currentInstruction.title}</p>
                <p className="text-xs text-muted-foreground truncate">{currentInstruction.instruction}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-bold text-primary">{currentInstruction.distance} km</p>
                <p className="text-xs text-muted-foreground">{currentInstruction.duration} min</p>
              </div>
            </div>

            {/* Progress row */}
            <div>
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                <span>Step {currentStep + 1}/{selectedRoute.steps.length}</span>
                <span className="flex items-center gap-2">
                  <span className="font-medium text-primary">{eta}</span>
                  <span>·</span>
                  <span>{distanceLeft.toFixed(1)} km left</span>
                </span>
              </div>
              <Progress value={progress} className="h-1" />
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="rounded-xl h-8 w-8 shrink-0"
                onClick={() => {
                  if (userPos) {
                    toast.success("Centered on your location")
                  } else {
                    toast.info("Waiting for GPS…")
                  }
                }}
              >
                <Locate className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="rounded-xl h-8 w-8 shrink-0"
                onClick={() => {
                  setIsMuted(!isMuted)
                  toast.info(isMuted ? "Voice guidance on" : "Voice guidance off")
                }}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </Button>
              {currentStep < selectedRoute.steps.length - 1 ? (
                <Button className="flex-1 h-8 rounded-xl font-bold gap-1 text-sm" onClick={handleNextStep}>
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              ) : (
                <Button
                  className="flex-1 h-8 rounded-xl font-bold gap-1 text-sm bg-green-600 hover:bg-green-700"
                  onClick={handleEndNavigation}
                >
                  <Check className="w-3.5 h-3.5" /> Done
                </Button>
              )}
              <Button
                variant="destructive"
                size="icon"
                className="rounded-xl h-8 w-8 shrink-0"
                onClick={handleEndNavigation}
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Expanded: all steps list */}
          {isCardExpanded && (
            <div className="px-4 pb-4 border-t pt-3 max-h-[35vh] overflow-y-auto space-y-1.5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">All Steps</p>
              {selectedRoute.steps.map((step, i) => (
                <button
                  key={i}
                  onClick={() => { setCurrentStep(i); setIsCardExpanded(false) }}
                  className={cn(
                    "w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all",
                    i === currentStep
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : i < currentStep
                      ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                      : "hover:bg-muted"
                  )}
                >
                  <div className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0",
                    i === currentStep ? "bg-primary-foreground text-primary"
                      : i < currentStep ? "bg-green-500 text-white"
                      : "bg-muted-foreground/20"
                  )}>
                    {i < currentStep ? <Check className="w-3 h-3" /> : i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate">{step.title}</p>
                    <p className="text-xs opacity-60">{step.duration} min · {step.distance} km</p>
                  </div>
                  <StepIcon type={step.type} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Save place modal */}
      {saveModal && (
        <SavePlaceModal
          label={saveModal.label}
          onSave={handleSavePlace}
          onClose={() => setSaveModal(null)}
        />
      )}
    </div>
  )
}
