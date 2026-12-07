"use client"

import type { LucideIcon } from "lucide-react"

const colorMap: Record<string, { bg: string; icon: string; border: string }> = {
  blue: {
    bg: "bg-blue-50 dark:bg-blue-950/40",
    icon: "text-blue-600 dark:text-blue-400",
    border: "border-blue-100 dark:border-blue-900/40",
  },
  green: {
    bg: "bg-green-50 dark:bg-green-950/40",
    icon: "text-green-600 dark:text-green-400",
    border: "border-green-100 dark:border-green-900/40",
  },
  emerald: {
    bg: "bg-emerald-50 dark:bg-emerald-950/40",
    icon: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-100 dark:border-emerald-900/40",
  },
  purple: {
    bg: "bg-purple-50 dark:bg-purple-950/40",
    icon: "text-purple-600 dark:text-purple-400",
    border: "border-purple-100 dark:border-purple-900/40",
  },
}

interface StatsCardProps {
  icon: LucideIcon
  label: string
  value: number
  suffix?: string
  subtext?: string
  color?: "blue" | "green" | "emerald" | "purple"
  delay?: number
}

export function StatsCard({
  icon: Icon,
  label,
  value,
  suffix,
  subtext,
  color = "blue",
}: StatsCardProps) {
  const colors = colorMap[color] ?? colorMap.blue

  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-5 border border-slate-200/60 dark:border-slate-700/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)] flex flex-col gap-3">
      <div className={`w-10 h-10 rounded-2xl ${colors.bg} ${colors.border} border flex items-center justify-center`}>
        <Icon className={`w-5 h-5 ${colors.icon}`} />
      </div>
      <div>
        <p className="text-sm text-muted-foreground mb-0.5">{label}</p>
        <p className="text-2xl font-black tracking-tight">
          {value.toLocaleString()}
          {suffix && <span className="text-lg font-semibold text-muted-foreground">{suffix}</span>}
        </p>
        {subtext && (
          <p className="text-xs text-muted-foreground mt-1">{subtext}</p>
        )}
      </div>
    </div>
  )
}
