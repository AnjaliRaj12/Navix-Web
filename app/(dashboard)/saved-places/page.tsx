"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useDebounce } from "use-debounce"
import {
  Home,
  Briefcase,
  Star,
  Navigation,
  Pencil,
  Trash2,
  Plus,
  X,
  Search,
  MapPin
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  useSavedPlacesStore,
  useRouteStore,
  useLocationStore,
  type SavedPlace
} from "@/lib/store"
import { searchPlacesWithFallback, placeToLocation, type Place } from "@/lib/google-maps-client"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

type PlaceType = SavedPlace["type"]

const TYPE_META: Record<PlaceType, { label: string; icon: React.ElementType; badge: string }> = {
  home: { label: "Home", icon: Home, badge: "bg-blue-100 dark:bg-blue-900/30 text-blue-600" },
  work: { label: "Work", icon: Briefcase, badge: "bg-amber-100 dark:bg-amber-900/30 text-amber-600" },
  favorite: { label: "Favorite", icon: Star, badge: "bg-purple-100 dark:bg-purple-900/30 text-purple-600" }
}

function PlaceCard({
  place,
  onNavigate,
  onDelete,
  onRename
}: {
  place: SavedPlace
  onNavigate: (place: SavedPlace) => void
  onDelete: (id: string) => void
  onRename: (id: string, name: string) => void
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(place.name)
  const meta = TYPE_META[place.type]
  const Icon = meta.icon

  const save = () => {
    const name = editName.trim()
    if (!name) {
      toast.error("Name can't be empty")
      return
    }
    onRename(place.id, name)
    setIsEditing(false)
  }

  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl p-4 border border-slate-200/60 dark:border-slate-700/60 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
      {isEditing ? (
        <div className="space-y-3">
          <Input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            placeholder="Place name"
            className="rounded-xl"
            autoFocus
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={save} className="rounded-xl">Save</Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => { setEditName(place.name); setIsEditing(false) }}
              className="rounded-xl"
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", meta.badge)}>
            <Icon className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold">{place.name}</h3>
            <p className="text-sm text-muted-foreground truncate">{place.address}</p>
          </div>
          <div className="flex items-center gap-1">
            <Button size="icon" variant="ghost" className="rounded-xl" aria-label={`Navigate to ${place.name}`} onClick={() => onNavigate(place)}>
              <Navigation className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" className="rounded-xl" aria-label={`Rename ${place.name}`} onClick={() => setIsEditing(true)}>
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
              aria-label={`Delete ${place.name}`}
              onClick={() => onDelete(place.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function Section({
  type,
  places,
  emptyText,
  ...handlers
}: {
  type: PlaceType
  places: SavedPlace[]
  emptyText: string
  onNavigate: (place: SavedPlace) => void
  onDelete: (id: string) => void
  onRename: (id: string, name: string) => void
}) {
  const meta = TYPE_META[type]
  const Icon = meta.icon
  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Icon className="w-5 h-5 text-blue-600" />
        <h2 className="text-lg font-bold">
          {meta.label}{type === "favorite" ? ` (${places.length})` : ""}
        </h2>
      </div>
      <div className="space-y-3">
        {places.length > 0 ? (
          places.map(p => <PlaceCard key={p.id} place={p} {...handlers} />)
        ) : (
          <p className="text-muted-foreground text-sm p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">{emptyText}</p>
        )}
      </div>
    </div>
  )
}

export default function SavedPlacesPage() {
  const router = useRouter()
  const { places, addPlace, removePlace, updatePlace } = useSavedPlacesStore()
  const { setOrigin, setDestination } = useRouteStore()

  const [isAdding, setIsAdding] = useState(false)
  const [name, setName] = useState("")
  const [type, setType] = useState<PlaceType>("favorite")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<Place | null>(null)
  const [suggestions, setSuggestions] = useState<Place[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [debouncedQuery] = useDebounce(query, 300)

  useEffect(() => {
    if (selected || debouncedQuery.trim().length < 2) {
      setSuggestions([])
      return
    }
    let cancelled = false
    setIsSearching(true)
    searchPlacesWithFallback(debouncedQuery).then(results => {
      if (!cancelled) {
        setSuggestions(results)
        setIsSearching(false)
      }
    })
    return () => { cancelled = true }
  }, [debouncedQuery, selected])

  const resetForm = () => {
    setName("")
    setType("favorite")
    setQuery("")
    setSelected(null)
    setSuggestions([])
    setIsAdding(false)
  }

  const handleAddPlace = () => {
    if (!selected) {
      toast.error("Please pick a location from the suggestions")
      return
    }
    const label = name.trim() || (type !== "favorite" ? TYPE_META[type].label : selected.name)

    // Only one Home and one Work place: replace the existing one.
    if (type !== "favorite") {
      places.filter(p => p.type === type).forEach(p => removePlace(p.id))
    }
    const address = selected.address.toLowerCase().includes(selected.name.toLowerCase())
      ? selected.address
      : `${selected.name} — ${selected.address}`
    addPlace({ name: label, address, type, location: placeToLocation(selected) })
    toast.success("Place saved")
    resetForm()
  }

  const handleNavigate = async (place: SavedPlace) => {
    await useLocationStore.getState().requestLocation()
    const { userLocation, error } = useLocationStore.getState()
    if (!userLocation) {
      toast.error("Couldn't get your location", { description: error ?? undefined })
      return
    }
    setOrigin({ id: "current", name: "Current Location", lat: userLocation.lat, lng: userLocation.lng })
    setDestination(place.location)
    router.push("/results")
  }

  const handleDelete = (id: string) => {
    removePlace(id)
    toast.success("Place removed")
  }

  const handleRename = (id: string, newName: string) => {
    updatePlace(id, { name: newName })
    toast.success("Place updated")
  }

  const handlers = { onNavigate: handleNavigate, onDelete: handleDelete, onRename: handleRename }

  return (
    <div className="p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Saved Places</span>
            </h1>
            <p className="text-muted-foreground">Manage your frequently visited locations</p>
          </div>
          <Button
            onClick={() => setIsAdding(true)}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Place
          </Button>
        </div>

        {isAdding && (
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/60 dark:border-slate-700/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)] mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Add New Place</h2>
              <Button size="icon" variant="ghost" onClick={resetForm} aria-label="Close">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-4">
              <div className="flex gap-3">
                {(["home", "work", "favorite"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={cn(
                      "flex-1 p-3 rounded-xl border-2 transition-colors capitalize",
                      type === t
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
                        : "border-slate-200 dark:border-slate-700"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <Input
                placeholder={type === "favorite" ? "Place name (e.g., Gym, Parents' House)" : `Label (optional — defaults to "${TYPE_META[type].label}")`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12 rounded-xl"
              />

              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search for a location in Jaipur…"
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setSelected(null) }}
                  className="h-12 pl-12 rounded-xl"
                />
                {suggestions.length > 0 && (
                  <div className="absolute z-20 mt-2 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                    {suggestions.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => { setSelected(s); setQuery(s.name); setSuggestions([]) }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                        <span className="min-w-0">
                          <span className="block text-sm font-medium truncate">{s.name}</span>
                          <span className="block text-xs text-muted-foreground truncate">{s.address}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                {isSearching && <p className="text-xs text-muted-foreground mt-2">Searching…</p>}
                {!isSearching && !selected && debouncedQuery.trim().length >= 2 && suggestions.length === 0 && (
                  <p className="text-xs text-muted-foreground mt-2">No matching locations found.</p>
                )}
              </div>

              <Button
                onClick={handleAddPlace}
                disabled={!selected}
                className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl"
              >
                Save Place
              </Button>
            </div>
          </div>
        )}

        <Section type="home" places={places.filter(p => p.type === "home")} emptyText="No home location saved" {...handlers} />
        <Section type="work" places={places.filter(p => p.type === "work")} emptyText="No work location saved" {...handlers} />
        <Section
          type="favorite"
          places={places.filter(p => p.type === "favorite")}
          emptyText="No favorite places saved. Add your frequently visited locations!"
          {...handlers}
        />
      </div>
    </div>
  )
}
