"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { 
  Navigation, 
  LayoutDashboard, 
  Navigation2, 
  MapPin, 
  Bot, 
  BarChart3, 
  User, 
  Settings, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Menu
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/lib/store"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/language-context"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { logout, user } = useAuthStore()
  const [collapsed, setCollapsed] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const { t } = useLanguage()

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: t.dashboard },
    { href: "/planner", icon: Navigation, label: t.routePlanner },
    { href: "/navigate", icon: Navigation2, label: t.liveNavigation },
    { href: "/saved", icon: Bookmark, label: t.savedRoutes },
    { href: "/saved-places", icon: MapPin, label: t.savedPlaces },
    { href: "/assistant", icon: Bot, label: t.aiAssistant },
    { href: "/analytics", icon: BarChart3, label: t.analytics },
    { href: "/profile", icon: User, label: t.profile },
    { href: "/settings", icon: Settings, label: t.settings },
  ]

  const primaryMobileItems = [
    { ...navItems[0], short: navItems[0].label },
    { ...navItems[1], short: navItems[1].label.split(' ')[0] },
    { ...navItems[3], short: navItems[3].label.split(' ')[0] },
    { ...navItems[5], short: navItems[5].label.split(' ')[0] },
  ]
  const moreItems = [navItems[2], navItems[4], navItems[6], navItems[7], navItems[8]]

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  return (
    <>
      <aside 
        className={cn(
          "hidden lg:flex flex-col fixed left-0 top-0 h-screen bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-r border-slate-200/60 dark:border-slate-800/60 z-40 transition-all duration-300",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div className="p-6 flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800/60">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center flex-shrink-0">
              <Navigation className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Navix
              </span>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                  isActive 
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25" 
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50"
                )}
              >
                <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive && "text-white")} />
                {!collapsed && (
                  <span className="font-medium">{item.label}</span>
                )}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-200/60 dark:border-slate-800/60">
          {!collapsed && user && (
            <div className="flex items-center gap-3 px-4 py-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20",
              collapsed && "justify-center px-0"
            )}
            onClick={handleLogout}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span className="ml-3">{t.logout}</span>}
          </Button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-t border-slate-200/60 dark:border-slate-800/60 z-40">
        <div className="flex items-center justify-around py-2">
          {primaryMobileItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 p-2 rounded-xl transition-colors min-w-[60px]",
                  isActive ? "text-blue-600" : "text-slate-500"
                )}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{item.short}</span>
              </Link>
            )
          })}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={cn(
              "flex flex-col items-center gap-1 p-2 rounded-xl transition-colors min-w-[60px]",
              moreItems.some(i => i.href === pathname) ? "text-blue-600" : "text-slate-500"
            )}
          >
            <Menu className="w-5 h-5" />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="rounded-t-3xl pb-8">
          <SheetHeader>
            <SheetTitle>Menu</SheetTitle>
          </SheetHeader>
          <div className="grid grid-cols-2 gap-3 px-4">
            {moreItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-2xl border",
                  pathname === item.href ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-600" : "border-slate-200 dark:border-slate-700"
                )}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            ))}
            <button
              type="button"
              onClick={() => { setMoreOpen(false); handleLogout() }}
              className="flex items-center gap-3 p-3 rounded-2xl border border-red-200 dark:border-red-900 text-red-500"
            >
              <LogOut className="w-5 h-5" />
              <span className="text-sm font-medium">{t.logout}</span>
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
