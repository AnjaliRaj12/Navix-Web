"use client"

import { useMemo, useState } from "react"
import { 
  User, 
  Mail, 
  Calendar, 
  Route, 
  Star,
  Download,
  Pencil,
  Save,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuthStore, useTripsStore, useSavedPlacesStore, useSavedRoutesStore } from "@/lib/store"
import { toast } from "sonner"
import Link from "next/link"

export default function ProfilePage() {
  const { user, setUser } = useAuthStore()
  const trips = useTripsStore(state => state.trips)
  const places = useSavedPlacesStore(state => state.places)
  const savedRoutes = useSavedRoutesStore(state => state.routes)
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(user?.name || "")

  const handleSave = () => {
    const trimmed = name.trim()
    if (!user || !trimmed) {
      toast.error("Name can't be empty")
      return
    }
    setUser({ ...user, name: trimmed })
    toast.success("Profile updated")
    setIsEditing(false)
  }

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      user: user ? { name: user.name, email: user.email, createdAt: user.createdAt } : null,
      trips,
      savedPlaces: places,
      savedRoutes
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "navix-data.json"
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Your data has been downloaded")
  }

  const stats = useMemo(() => {
    const counts = new Map<string, { label: string; n: number }>()
    for (const t of trips) {
      const key = `${t.origin.id}->${t.destination.id}`
      const entry = counts.get(key) ?? { label: `${t.origin.name} → ${t.destination.name}`, n: 0 }
      entry.n += 1
      counts.set(key, entry)
    }
    const top = [...counts.values()].sort((a, b) => b.n - a.n)[0]
    const since = user?.createdAt
      ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })
      : "—"
    return [
      { label: "Member since", value: since, icon: Calendar },
      { label: "Total trips", value: String(trips.length), icon: Route },
      { label: "Most frequent route", value: top ? top.label : "No trips yet", icon: Star }
    ]
  }, [trips, user?.createdAt])

  return (
    <div className="p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Profile
            </span>
          </h1>
          <p className="text-muted-foreground">
            Manage your account information
          </p>
        </div>

        {/* Profile Card */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-8 border border-slate-200/60 dark:border-slate-700/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)] mb-6">
          <div className="flex flex-col md:flex-row items-start gap-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-black">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1">
              {isEditing ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-12 pl-12 rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button onClick={handleSave} className="rounded-xl">
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </Button>
                    <Button variant="outline" onClick={() => { setName(user?.name || ""); setIsEditing(false) }} className="rounded-xl">
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-bold">{user?.name || "User"}</h2>
                      <p className="text-muted-foreground flex items-center gap-2 mt-1">
                        <Mail className="w-4 h-4" />
                        {user?.email || "Guest account"}
                      </p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setIsEditing(true)}
                      className="rounded-xl"
                    >
                      <Pencil className="w-4 h-4 mr-2" />
                      Edit Profile
                    </Button>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mt-6">
                    {stats.map((stat) => (
                      <div key={stat.label} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                        <stat.icon className="w-5 h-5 text-blue-600 mb-2" />
                        <p className="text-lg font-bold">{stat.value}</p>
                        <p className="text-xs text-muted-foreground">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/60 dark:border-slate-700/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
          <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <Link href="/saved-places">
              <Button variant="outline" className="w-full justify-start rounded-xl h-12">
                <Star className="w-4 h-4 mr-3 text-amber-500" />
                Manage Saved Places
              </Button>
            </Link>
            <Link href="/analytics">
              <Button variant="outline" className="w-full justify-start rounded-xl h-12">
                <Route className="w-4 h-4 mr-3 text-blue-500" />
                View Trip History
              </Button>
            </Link>
            <Link href="/settings">
              <Button variant="outline" className="w-full justify-start rounded-xl h-12">
                <User className="w-4 h-4 mr-3 text-emerald-500" />
                Account Settings
              </Button>
            </Link>
            <Button variant="outline" className="w-full justify-start rounded-xl h-12" onClick={handleExport}>
              <Download className="w-4 h-4 mr-3 text-purple-500" />
              Download Data
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
