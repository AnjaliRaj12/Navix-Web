"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { useAuthStore, useTripsStore, useSavedPlacesStore, useSavedRoutesStore } from "@/lib/store"
import { LanguageProvider } from "@/lib/language-context"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { isAuthenticated, user } = useAuthStore()

  // The persisted auth state is only reliable after the first client render, so
  // wait until the component has mounted before deciding to redirect (otherwise a
  // page refresh would briefly look "logged out" and bounce to /login).
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (mounted && !useAuthStore.getState().isAuthenticated) {
      router.replace("/login")
    }
  }, [mounted, isAuthenticated, router])

  useEffect(() => {
    const userId = user?.id ?? null
    useTripsStore.getState().setCurrentUser(userId)
    useSavedPlacesStore.getState().setCurrentUser(userId)
    useSavedRoutesStore.getState().setCurrentUser(userId)
  }, [user?.id])

  if (!mounted || !isAuthenticated) {
    return null
  }

  return (
    <LanguageProvider>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 dark:from-slate-950 dark:via-blue-950/20 dark:to-indigo-950/30">
        <Sidebar />
        <main className="lg:pl-64 pb-20 lg:pb-0">
          {children}
        </main>
      </div>
    </LanguageProvider>
  )
}
