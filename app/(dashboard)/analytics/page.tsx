"use client"

import {
  Route,
  Clock,
  Leaf,
  TrendingUp,
  TrendingDown,
  Calendar,
  Car,
  Bus,
  Bike,
  Train,
  MapPin,
  Navigation
} from "lucide-react"
import { StatsCard } from "@/components/stats-card"
import { useTripsStore } from "@/lib/store"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts"
import { useMemo } from "react"
import { cn } from "@/lib/utils"

const MODE_COLORS: Record<string, string> = {
  cab:   "#F59E0B",
  auto:  "#10B981",
  bus:   "#F97316",
  metro: "#7C3AED",
  bike:  "#06B6D4",
  walk:  "#6B7280",
  mixed: "#2563EB"
}

const MODE_ICONS: Record<string, React.ElementType> = {
  cab: Car,
  auto: Car,
  bus: Bus,
  metro: Train,
  bike: Bike,
  walk: Navigation,
  mixed: Route
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatDate(d: Date) {
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-muted-foreground gap-2">
      <MapPin className="w-8 h-8 opacity-30" />
      <p className="text-sm text-center">{message}</p>
    </div>
  )
}

export default function AnalyticsPage() {
  const { trips } = useTripsStore()

  const stats = useMemo(() => {
    if (trips.length === 0) return { totalTrips: 0, hoursTravel: 0, co2Saved: 0, moneySaved: 0 }
    const totalTrips = trips.length
    const hoursTravel = Math.round(trips.reduce((s, t) => s + t.duration, 0) / 60 * 10) / 10
    const co2Saved = Math.round(trips.reduce((s, t) => s + t.co2Saved, 0) * 100) / 100
    // Money saved = what cab would have cost minus what user actually paid
    const moneySaved = trips.reduce((s, t) => {
      const cabCost = Math.round(50 + t.distance * 16)
      return s + Math.max(0, cabCost - t.cost)
    }, 0)
    return { totalTrips, hoursTravel, co2Saved, moneySaved }
  }, [trips])

  // Last 7 days activity
  const weeklyData = useMemo(() => {
    const today = new Date()
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today)
      d.setDate(today.getDate() - (6 - i))
      const dayTrips = trips.filter(t => {
        const td = new Date(t.completedAt)
        return td.toDateString() === d.toDateString()
      })
      return {
        day: DAYS[d.getDay()],
        trips: dayTrips.length,
        distance: Math.round(dayTrips.reduce((s, t) => s + t.distance, 0) * 10) / 10
      }
    })
  }, [trips])

  // Last 6 months CO2
  const monthlyData = useMemo(() => {
    const today = new Date()
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(today.getFullYear(), today.getMonth() - (5 - i), 1)
      const monthTrips = trips.filter(t => {
        const td = new Date(t.completedAt)
        return td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear()
      })
      return {
        month: MONTHS[d.getMonth()],
        co2: Math.round(monthTrips.reduce((s, t) => s + t.co2Saved, 0) * 100) / 100
      }
    })
  }, [trips])

  // Mode breakdown
  const modeBreakdown = useMemo(() => {
    if (trips.length === 0) return []
    const counts: Record<string, number> = {}
    trips.forEach(t => {
      const m = t.route?.mode || 'mixed'
      counts[m] = (counts[m] || 0) + 1
    })
    return Object.entries(counts).map(([name, count]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value: Math.round((count / trips.length) * 100),
      color: MODE_COLORS[name] || '#94a3b8'
    }))
  }, [trips])

  const recentTrips = useMemo(() =>
    [...trips]
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
      .slice(0, 8),
    [trips]
  )

  const hasTrips = trips.length > 0

  return (
    <div className="p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-1">
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Analytics
              </span>
            </h1>
            <p className="text-muted-foreground flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4" />
              Based on your real trips — {trips.length} {trips.length === 1 ? 'trip' : 'trips'} recorded
            </p>
          </div>
          {!hasTrips && (
            <div className="px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 text-sm">
              Complete a navigation trip to see real data here
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard icon={Route} label="Total Trips" value={stats.totalTrips} subtext={hasTrips ? "Completed journeys" : "No trips yet"} color="blue" delay={0} />
          <StatsCard icon={Clock} label="Hours Traveled" value={stats.hoursTravel} suffix="h" subtext={hasTrips ? "Total travel time" : "Start navigating"} color="green" delay={100} />
          <StatsCard icon={Leaf} label="CO₂ Saved" value={stats.co2Saved} suffix=" kg" subtext="vs. cab-only travel" color="emerald" delay={200} />
          <StatsCard icon={TrendingUp} label="Money Saved" value={stats.moneySaved} suffix="₹" subtext="By avoiding cabs" color="purple" delay={300} />
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Weekly Activity */}
          <div className="lg:col-span-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/60 dark:border-slate-700/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Last 7 Days</h2>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-blue-500" /><span className="text-xs text-muted-foreground">Trips</span></div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-emerald-500" /><span className="text-xs text-muted-foreground">km</span></div>
              </div>
            </div>
            {hasTrips ? (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="trips" fill="#2563EB" radius={[4, 4, 0, 0]} name="Trips" />
                  <Bar dataKey="distance" fill="#10B981" radius={[4, 4, 0, 0]} name="Distance (km)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="Your trips will appear here once you complete a navigation" />
            )}
          </div>

          {/* Transport Mode Breakdown */}
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/60 dark:border-slate-700/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
            <h2 className="text-xl font-bold mb-4">Transport Modes</h2>
            {hasTrips && modeBreakdown.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={modeBreakdown} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={4} dataKey="value">
                      {modeBreakdown.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => [`${v}%`]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {modeBreakdown.map(m => (
                    <div key={m.name} className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: m.color }} />
                      <span className="text-xs truncate">{m.name}</span>
                      <span className="text-xs text-muted-foreground ml-auto">{m.value}%</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState message="Mode breakdown will appear after trips" />
            )}
          </div>
        </div>

        {/* CO2 Trend */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/60 dark:border-slate-700/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)] mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold">CO₂ Saved Trend</h2>
              <p className="text-sm text-muted-foreground">Your environmental impact — last 6 months</p>
            </div>
            {stats.co2Saved > 0 && (
              <div className="flex items-center gap-1.5 text-emerald-600">
                <TrendingDown className="w-5 h-5" />
                <span className="font-bold">{stats.co2Saved} kg saved</span>
              </div>
            )}
          </div>
          {hasTrips ? (
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} formatter={(v) => [`${v} kg`, 'CO₂ Saved']} />
                <Line type="monotone" dataKey="co2" stroke="#10B981" strokeWidth={3} dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }} name="CO₂ Saved (kg)" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState message="CO₂ savings chart will fill up as you use eco-friendly transport" />
          )}
        </div>

        {/* Recent Trips */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/60 dark:border-slate-700/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
          <h2 className="text-xl font-bold mb-6">Recent Trips</h2>
          {recentTrips.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    {['Route', 'Mode', 'Date', 'Duration', 'Cost', 'CO₂ Saved'].map(h => (
                      <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentTrips.map((trip) => {
                    const mode = trip.route?.mode || 'mixed'
                    const Icon = MODE_ICONS[mode] || Route
                    const date = new Date(trip.completedAt)
                    return (
                      <tr key={trip.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="py-3.5 px-4">
                          <span className="font-medium text-sm truncate max-w-[100px] block">{trip.origin.name}</span>
                          <span className="text-muted-foreground text-xs">→ {trip.destination.name}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <Icon className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm capitalize">{mode}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-sm text-muted-foreground">{formatDate(date)}</td>
                        <td className="py-3.5 px-4 text-sm">{trip.duration} min</td>
                        <td className="py-3.5 px-4 text-sm font-medium">₹{trip.cost}</td>
                        <td className="py-3.5 px-4">
                          <span className={cn("text-sm font-medium", trip.co2Saved > 0 ? "text-emerald-600" : "text-muted-foreground")}>
                            {trip.co2Saved > 0 ? `+${trip.co2Saved} kg` : '0 kg'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState message="Complete a trip using Navigate to see your history here" />
          )}
        </div>
      </div>
    </div>
  )
}
