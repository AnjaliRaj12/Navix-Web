"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Bookmark,
  Trash2,
  Navigation,
  Clock,
  MapPin,
  Route
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useSavedRoutesStore, useRouteStore } from "@/lib/store"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const modeEmoji: Record<string, string> = {
  cab: '🚕',
  auto: '🛺',
  bus: '🚌',
  metro: '🚇',
  walk: '🚶',
  bike: '🚲',
  mixed: '🔀'
}

const modeBadgeColors: Record<string, string> = {
  cab: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  auto: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  bus: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  metro: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  walk: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
  bike: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  mixed: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'
}

export default function SavedRoutesPage() {
  const router = useRouter()
  const { routes, removeRoute } = useSavedRoutesStore()
  const { setOrigin, setDestination } = useRouteStore()

  const handleDelete = (id: string, name: string) => {
    removeRoute(id)
    toast.success(`"${name}" route removed`)
  }

  const handleNavigate = (route: typeof routes[0]) => {
    setOrigin(route.origin)
    setDestination(route.destination)
    router.push("/results")
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Saved Routes
              </span>
            </h1>
            <p className="text-muted-foreground">
              {routes.length > 0
                ? `${routes.length} route${routes.length !== 1 ? 's' : ''} saved`
                : 'Your saved routes will appear here'}
            </p>
          </div>
          {routes.length > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-950/30 rounded-xl border border-blue-200 dark:border-blue-800">
              <Bookmark className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-semibold text-blue-700 dark:text-blue-400">{routes.length}</span>
            </div>
          )}
        </div>

        {/* Empty state */}
        {routes.length === 0 ? (
          <div className="text-center py-24 bg-muted/30 rounded-3xl border border-dashed">
            <div className="text-6xl mb-4">🗺️</div>
            <h2 className="text-xl font-bold mb-2">No saved routes yet</h2>
            <p className="text-muted-foreground mb-6 max-w-xs mx-auto">
              Search for a route and tap the bookmark icon to save it for quick access.
            </p>
            <Button asChild className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl">
              <Link href="/planner">
                <Route className="w-4 h-4 mr-2" />
                Plan a Route
              </Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {routes.map((route) => (
              <Card key={route.id} className="border-2 transition-all hover:shadow-md">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    {/* Mode icon */}
                    <div className="text-3xl shrink-0 mt-0.5">
                      {modeEmoji[route.mode] || '🗺️'}
                    </div>

                    {/* Main info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-base">{route.name}</h3>
                        <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium", modeBadgeColors[route.mode] || modeBadgeColors.mixed)}>
                          {route.mode}
                        </span>
                      </div>

                      {/* Origin → Destination */}
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                        <span className="truncate">{route.origin.name}</span>
                        <span>→</span>
                        <div className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                        <span className="truncate">{route.destination.name}</span>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {route.time} min
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {route.distance} km
                        </span>
                        <span className="font-medium text-foreground">
                          {route.cost === 0 ? 'Free' : `₹${route.cost}`}
                        </span>
                        <span className="ml-auto">
                          Saved {new Date(route.savedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 mt-3 pt-3 border-t">
                    <Button
                      className="flex-1 gap-2 h-8 text-sm rounded-xl"
                      onClick={() => handleNavigate(route)}
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      Navigate
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                      onClick={() => handleDelete(route.id, route.name)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
