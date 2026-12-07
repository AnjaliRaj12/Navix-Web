"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import {
  User,
  Globe,
  Info,
  Mail,
  Palette,
  Download,
  Trash2,
  ChevronRight,
  ShieldCheck
} from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { useLanguage, type Language } from "@/lib/language-context"
import {
  useAuthStore,
  useTripsStore,
  useSavedPlacesStore,
  useSavedRoutesStore
} from "@/lib/store"

const LANGUAGES: Language[] = ["English", "Hindi", "Tamil", "Telugu", "Bengali", "Marathi", "Gujarati", "Kannada"]

function Section({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/60 dark:border-slate-700/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)] mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon className="w-5 h-5 text-blue-600" />
        <h2 className="text-lg font-bold">{title}</h2>
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  )
}

function Row({
  icon: Icon,
  label,
  description,
  children,
  href,
  onClick
}: {
  icon: React.ElementType
  label: string
  description?: string
  children?: React.ReactNode
  href?: string
  onClick?: () => void
}) {
  const body = (
    <div
      className={cn(
        "flex items-center justify-between gap-4 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors",
        (href || onClick) && "cursor-pointer"
      )}
      onClick={onClick}
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
        </div>
        <div className="min-w-0">
          <p className="font-medium">{label}</p>
          {description && <p className="text-sm text-muted-foreground truncate">{description}</p>}
        </div>
      </div>
      {children ?? ((href || onClick) && <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />)}
    </div>
  )
  return href ? <Link href={href}>{body}</Link> : body
}

export default function SettingsPage() {
  const { t, language, setLanguage } = useLanguage()
  const { theme, setTheme } = useTheme()
  const { user } = useAuthStore()
  const trips = useTripsStore(s => s.trips)
  const places = useSavedPlacesStore(s => s.places)
  const savedRoutes = useSavedRoutesStore(s => s.routes)
  const [mounted, setMounted] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  useEffect(() => setMounted(true), [])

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

  const handleClear = () => {
    useTripsStore.getState().clearTrips()
    useSavedPlacesStore.getState().clearPlaces()
    useSavedRoutesStore.getState().clearRoutes()
    setConfirmClear(false)
    toast.success("All your Navix data has been deleted")
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{t.settingsTitle}</span>
          </h1>
          <p className="text-muted-foreground">{t.settingsSubtitle}</p>
        </div>

        <Section icon={User} title={t.account}>
          <Row icon={Mail} label={t.email} description={user?.email || "Guest account"} />
          <Row icon={User} label={t.profile} description="Edit your display name" href="/profile" />
        </Section>

        <Section icon={Globe} title={t.preferences}>
          <Row icon={Globe} label={t.language} description="Applies to navigation and this page">
            <Select value={language} onValueChange={(v) => { setLanguage(v as Language); toast.success(`Language set to ${v}`) }}>
              <SelectTrigger className="w-40 rounded-xl" aria-label={t.language}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
          </Row>
          <Row icon={Palette} label="Appearance" description="Light, dark or follow your system">
            {mounted && (
              <Select value={theme ?? "system"} onValueChange={setTheme}>
                <SelectTrigger className="w-40 rounded-xl" aria-label="Appearance">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="system">System</SelectItem>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                </SelectContent>
              </Select>
            )}
          </Row>
        </Section>

        <Section icon={ShieldCheck} title="Your data">
          <p className="px-4 pb-2 text-sm text-muted-foreground">
            Navix stores your trips, saved places and saved routes only in this browser (localStorage). Nothing is sent to a server.
          </p>
          <Row icon={Download} label="Download my data" description="Export trips, places and routes as JSON" onClick={handleExport} />
          <Row icon={Trash2} label="Delete my data" description="Remove all trips, places and routes for this account" onClick={() => setConfirmClear(true)} />
        </Section>

        <Section icon={Info} title={t.about}>
          <Row icon={Info} label={t.version} description={process.env.NEXT_PUBLIC_APP_VERSION} />
        </Section>
      </div>

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete all your data?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes {trips.length} trip(s), {places.length} saved place(s) and {savedRoutes.length} saved route(s) from this browser. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
            <AlertDialogAction onClick={handleClear} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
