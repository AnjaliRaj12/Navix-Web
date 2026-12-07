"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"
import {
  ArrowLeft,
  MapPin,
  Clock,
  Leaf,
  Navigation,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Map,
  Bookmark,
  BookmarkCheck
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useRouteStore, useSavedRoutesStore, calculateDistance } from "@/lib/store"
import { calculateTransportOptions, type TransportOption } from "@/lib/cost-calculator"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { Spinner } from "@/components/ui/spinner"

const MapComponent = dynamic(() => import("@/components/map-view"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-muted flex items-center justify-center">
      <Spinner className="w-8 h-8" />
    </div>
  )
})

const modeColors: Record<string, { bg: string; text: string; border: string }> = {
  cab:  { bg: "bg-yellow-500",  text: "text-yellow-600",  border: "border-yellow-200 dark:border-yellow-800" },
  auto: { bg: "bg-green-500",   text: "text-green-600",   border: "border-green-200 dark:border-green-800" },
  bus:  { bg: "bg-orange-500",  text: "text-orange-600",  border: "border-orange-200 dark:border-orange-800" },
  walk: { bg: "bg-gray-400",    text: "text-gray-600",    border: "border-gray-200 dark:border-gray-700" }
}

const tagColors: Record<string, string> = {
  'Fastest':        'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  'Comfortable':    'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  'AC':             'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400',
  'Budget Friendly':'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'Quick':          'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
  'Cheapest':       'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  'Eco-friendly':   'bg-lime-100 text-lime-700 dark:bg-lime-900/30 dark:text-lime-400',
  'Free':           'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  'Healthy':        'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
  'Zero Emissions': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
}

function TransportCard({
  option,
  onBook,
  onNavigate,
  onSave,
  isSaved
}: {
  option: TransportOption
  onBook?: () => void
  onNavigate: () => void
  onSave: () => void
  isSaved: boolean
}) {
  const [expanded, setExpanded] = useState(false)
  const colors = modeColors[option.mode]

  return (
    <Card className={cn("transition-all border-2", colors.border)}>
      <CardContent className="p-5">
        {/* Header row */}
        <div className="flex items-start gap-3 mb-4">
          <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-sm", colors.bg)}>
            {option.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="font-bold text-base">{option.name}</h3>
              {option.savings > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                  Save ₹{option.savings}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1">
              {option.tags.map(tag => (
                <span
                  key={tag}
                  className={cn("px-2 py-0.5 rounded-full text-xs font-medium", tagColors[tag] || "bg-muted text-muted-foreground")}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          {/* Save button */}
          <Button
            variant="ghost"
            size="icon"
            className={cn("rounded-xl h-9 w-9 shrink-0", isSaved && "text-blue-500")}
            onClick={onSave}
            title={isSaved ? "Unsave route" : "Save route"}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          </Button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="text-center p-2.5 rounded-xl bg-muted">
            <p className="text-xs text-muted-foreground mb-0.5">Time</p>
            <p className="font-bold text-sm flex items-center justify-center gap-1">
              <Clock className="w-3 h-3" />
              {option.time} min
            </p>
          </div>
          <div className="text-center p-2.5 rounded-xl bg-muted">
            <p className="text-xs text-muted-foreground mb-0.5">Cost</p>
            <p className="font-bold text-sm">
              {option.totalCost === 0 ? 'Free' : `₹${option.totalCost}`}
            </p>
          </div>
          <div className="text-center p-2.5 rounded-xl bg-muted">
            <p className="text-xs text-muted-foreground mb-0.5">CO₂</p>
            <p className="font-bold text-sm flex items-center justify-center gap-1">
              <Leaf className="w-3 h-3 text-green-500" />
              {option.co2 === 0 ? '0' : `${option.co2}`}kg
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 mb-3">
          <Button
            className="flex-1 gap-2"
            size="sm"
            onClick={onNavigate}
          >
            <Navigation className="w-4 h-4" />
            Navigate
          </Button>
          {option.bookingUrl && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={onBook}
            >
              <ExternalLink className="w-4 h-4" />
              Book Uber
            </Button>
          )}
          {option.mode === 'auto' && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => {
                window.open('https://www.olacabs.com/', '_blank')
                toast.info('Opening Ola...')
              }}
            >
              <ExternalLink className="w-4 h-4" />
              Ola
            </Button>
          )}
        </div>

        {/* Expand toggle */}
        <button
          className="w-full flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {expanded ? 'Hide details' : 'Pros, cons & tips'}
        </button>

        {/* Expanded details */}
        {expanded && (
          <div className="mt-3 pt-3 border-t space-y-3">
            {/* Pros */}
            <div>
              <p className="text-xs font-semibold text-green-600 dark:text-green-400 mb-1.5 uppercase tracking-wide">Pros</p>
              <ul className="space-y-1">
                {option.pros.map((pro, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-green-500 mt-0.5 shrink-0">✓</span>
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cons */}
            <div>
              <p className="text-xs font-semibold text-red-500 dark:text-red-400 mb-1.5 uppercase tracking-wide">Cons</p>
              <ul className="space-y-1">
                {option.cons.map((con, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-red-400 mt-0.5 shrink-0">✗</span>
                    <span className="text-muted-foreground">{con}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tips */}
            {option.tips.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1.5 uppercase tracking-wide">Tips</p>
                <ul className="space-y-1">
                  {option.tips.filter(Boolean).map((tip, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="text-blue-400 mt-0.5 shrink-0">→</span>
                      <span className="text-muted-foreground">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function ResultsPage() {
  const router = useRouter()
  const {
    origin,
    destination,
    isSearching,
    routes,
    selectRoute,
    searchRoutes
  } = useRouteStore()
  const { saveRoute, removeRoute, isRouteSaved } = useSavedRoutesStore()

  useEffect(() => {
    if (!origin || !destination) {
      router.push("/planner")
      return
    }
    if (routes.length === 0 && !isSearching) {
      searchRoutes()
    }
  }, [origin, destination, routes.length, isSearching, router, searchRoutes])

  const distance = origin && destination ? calculateDistance(origin, destination) : 0

  const transportOptions = origin && destination
    ? calculateTransportOptions(distance, Math.round(distance * 3), origin, destination)
    : []


  const handleNavigate = (option: TransportOption) => {
    if (routes.length > 0) {
      const match = routes.find(r => r.mode === option.mode) || routes[0]
      selectRoute(match)
    }
    router.push("/navigate")
  }

  const handleSave = (option: TransportOption) => {
    if (!origin || !destination) return
    const saved = isRouteSaved(origin.id, destination.id, option.mode)
    if (saved) {
      const { routes: savedRoutes } = useSavedRoutesStore.getState()
      const match = savedRoutes.find(r => r.origin.id === origin.id && r.destination.id === destination.id && r.mode === option.mode)
      if (match) {
        removeRoute(match.id)
        toast.info(`${option.name} route removed from saved`)
      }
    } else {
      const routeMatch = routes.find(r => r.mode === option.mode) || routes[0]
      if (routeMatch) {
        saveRoute(origin, destination, routeMatch)
        toast.success(`${option.name} route saved!`, { description: 'View it in Saved Routes' })
      }
    }
  }

  const handleBookUber = (option: TransportOption) => {
    if (!option.bookingUrl) return
    window.open(option.bookingUrl, '_blank')
    toast.success('Opening Uber...', { description: `Estimated fare: ₹${option.totalCost}` })
  }

  const openGoogleMaps = () => {
    if (!origin || !destination) return
    const url = `https://www.google.com/maps/dir/${origin.lat},${origin.lng}/${destination.lat},${destination.lng}/@${origin.lat},${origin.lng},14z/data=!3m1!4b1!4m2!4m1!3e3`
    window.open(url, '_blank')
  }

  if (isSearching) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Spinner className="w-12 h-12 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Calculating your options...</h2>
          <p className="text-muted-foreground">Comparing cab, auto, bus and walking costs</p>
        </div>
      </div>
    )
  }

  if (!origin || !destination) return null

  const mapCenter: [number, number] = [
    (origin.lat + destination.lat) / 2,
    (origin.lng + destination.lng) / 2
  ]

  return (
    <div className="h-[calc(100vh-4rem)]">
      <div className="h-full grid lg:grid-cols-5">
        {/* Left Sidebar */}
        <div className="lg:col-span-2 h-full overflow-y-auto border-r bg-background">
          <div className="p-4 lg:p-5 space-y-4">
            {/* Back + Header */}
            <div>
              <Button
                variant="ghost"
                size="sm"
                className="-ml-2 mb-3"
                onClick={() => router.push("/planner")}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Modify search
              </Button>

              <div className="p-3 rounded-xl bg-muted/50 border">
                <div className="flex items-center gap-2 text-sm mb-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500 shrink-0" />
                  <span className="font-medium truncate">{origin.name}</span>
                </div>
                <div className="w-px h-3 bg-border ml-[5px] mb-1" />
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
                  <span className="font-medium truncate">{destination.name}</span>
                </div>
                <div className="flex items-center gap-4 mt-2 pt-2 border-t text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {distance} km
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    ~{Math.round(distance * 3)} min drive
                  </span>
                </div>
              </div>
            </div>

            {/* Transport Option Cards */}
            <div>
              <h2 className="text-base font-bold mb-3">
                Compare Transport Options
              </h2>
              <div className="space-y-3">
                {transportOptions.map(option => (
                  <TransportCard
                    key={option.mode}
                    option={option}
                    onBook={() => handleBookUber(option)}
                    onNavigate={() => handleNavigate(option)}
                    onSave={() => handleSave(option)}
                    isSaved={origin && destination ? isRouteSaved(origin.id, destination.id, option.mode) : false}
                  />
                ))}
              </div>
            </div>

            {/* Cost comparison mini-table */}
            <div className="p-4 rounded-xl bg-muted/50 border">
              <h3 className="text-sm font-semibold mb-3">Quick Comparison</h3>
              <div className="space-y-2">
                {transportOptions.map(option => (
                  <div key={option.mode} className="flex items-center gap-2">
                    <span className="text-lg w-6 shrink-0">{option.icon}</span>
                    <span className="text-sm flex-1 truncate">{option.name}</span>
                    <span className="text-sm font-bold shrink-0">
                      {option.totalCost === 0 ? 'Free' : `₹${option.totalCost}`}
                    </span>
                    <span className="text-xs text-muted-foreground shrink-0 w-14 text-right">
                      {option.time} min
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Google Maps link card */}
            <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
              <div className="flex items-start gap-3">
                <Map className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-1">
                    Need step-by-step navigation?
                  </h3>
                  <p className="text-xs text-blue-700 dark:text-blue-400 mb-3 leading-relaxed">
                    For exact bus numbers, metro lines, and turn-by-turn directions, we recommend Google Maps.
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-2 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40"
                    onClick={openGoogleMaps}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open in Google Maps
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="lg:col-span-3 h-full relative">
          <MapComponent
            center={mapCenter}
            zoom={13}
            origin={origin}
            destination={destination}
            showRoute={true}
          />
        </div>
      </div>
    </div>
  )
}
