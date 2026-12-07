"use client"

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Navigation,
  MessageSquare,
  Volume2,
  Car,
  Leaf,
  Activity,
  Bookmark,
  Route,
  BarChart3,
  ArrowRight,
  Globe,
  MapPin,
  Shield,
  ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'

const features = [
  {
    icon: Route,
    badge: 'Compare',
    badgeColor: 'bg-cyan-500/20 text-cyan-600 border-cyan-500/30',
    iconBg: 'bg-cyan-500/20',
    iconColor: 'text-cyan-600',
    title: 'Multi-Modal Comparison',
    description: 'Cab, auto-rickshaw, city bus and walking compared side by side with time, fare and CO₂ for the same trip.'
  },
  {
    icon: Activity,
    badge: 'Traffic-aware',
    badgeColor: 'bg-pink-500/20 text-pink-600 border-pink-500/30',
    iconBg: 'bg-pink-500/20',
    iconColor: 'text-pink-600',
    title: 'Time-of-Day Estimates',
    description: 'Travel times are adjusted for peak, midday and off-peak traffic so estimates reflect when you actually travel.'
  },
  {
    icon: Navigation,
    badge: 'Live GPS',
    badgeColor: 'bg-blue-500/20 text-blue-600 border-blue-500/30',
    iconBg: 'bg-blue-500/20',
    iconColor: 'text-blue-600',
    title: 'Live Navigation',
    description: 'Follow your trip on the map with real-time GPS tracking and step-by-step guidance that advances as you arrive at each waypoint.'
  },
  {
    icon: Volume2,
    badge: 'Hands-free',
    badgeColor: 'bg-orange-500/20 text-orange-600 border-orange-500/30',
    iconBg: 'bg-orange-500/20',
    iconColor: 'text-orange-600',
    title: 'Voice Guidance',
    description: 'Each new step is read aloud using your browser\u2019s speech synthesis. Mute it any time.'
  },
  {
    icon: Car,
    badge: 'Booking',
    badgeColor: 'bg-green-500/20 text-green-600 border-green-500/30',
    iconBg: 'bg-green-500/20',
    iconColor: 'text-green-600',
    title: 'Uber & Ola Shortcuts',
    description: 'Open Uber with pickup and drop-off pre-filled, or jump straight to Ola from the results page.'
  },
  {
    icon: Leaf,
    badge: 'Eco',
    badgeColor: 'bg-emerald-500/20 text-emerald-600 border-emerald-500/30',
    iconBg: 'bg-emerald-500/20',
    iconColor: 'text-emerald-600',
    title: 'Carbon Footprint',
    description: 'See estimated CO₂ for every option and track how much you have saved compared with taking a cab.'
  },
  {
    icon: Bookmark,
    badge: 'Personal',
    badgeColor: 'bg-purple-500/20 text-purple-600 border-purple-500/30',
    iconBg: 'bg-purple-500/20',
    iconColor: 'text-purple-600',
    title: 'Saved Routes & Places',
    description: 'Save Home, Work and favourite places, bookmark routes and start a commute in one tap.'
  },
  {
    icon: BarChart3,
    badge: 'Insights',
    badgeColor: 'bg-amber-500/20 text-amber-600 border-amber-500/30',
    iconBg: 'bg-amber-500/20',
    iconColor: 'text-amber-600',
    title: 'Travel Analytics',
    description: 'Charts for your weekly activity, transport-mode mix and CO₂ saved, built from the trips you complete.'
  },
  {
    icon: MessageSquare,
    badge: 'Assistant',
    badgeColor: 'bg-indigo-500/20 text-indigo-600 border-indigo-500/30',
    iconBg: 'bg-indigo-500/20',
    iconColor: 'text-indigo-600',
    title: 'Travel Assistant',
    description: 'Ask about airport routes, current traffic levels, tourist spots and fares in a simple chat.'
  }
]

const stats = [
  { icon: Route, label: '4 Modes', description: 'Cab · Auto · Bus · Walk' },
  { icon: Navigation, label: 'Live GPS', description: 'Step-by-step guidance' },
  { icon: Globe, label: '8 Languages', description: 'Hindi, Tamil & more' },
  { icon: Shield, label: 'Private', description: 'Data stays on your device' }
]

const howItWorks = [
  {
    step: '01',
    icon: MapPin,
    title: 'Enter Your Destination',
    description: 'Search landmarks, neighbourhoods and addresses in Jaipur. Suggestions appear as you type.'
  },
  {
    step: '02',
    icon: Route,
    title: 'Compare Your Options',
    description: 'See time, estimated fare and CO₂ for each way of travelling, with pros, cons and practical tips.'
  },
  {
    step: '03',
    icon: Navigation,
    title: 'Navigate & Arrive',
    description: 'Follow live GPS tracking with step-by-step guidance and optional voice prompts.'
  }
]

export default function LandingPage() {
  const router = useRouter()
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                <Navigation className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">Navix</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
              <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">How it Works</a>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" size="sm">Sign In</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-50" />
          <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-secondary/20 rounded-full blur-3xl opacity-50" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            <span className="text-sm font-medium">Built for getting around Jaipur</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight mb-6 text-balance">
            Compare Transport
            <br />
            <span className="text-primary">Costs Instantly</span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-4 text-pretty leading-relaxed">
            Know exactly how much your trip costs before stepping out.
            Cab, auto, bus and walking — compared in seconds.
          </p>

          {/* Transport mode pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {['🚕 Cab', '🛺 Auto', '🚌 Bus', '🚶 Walk'].map(m => (
              <span key={m} className="px-4 py-1.5 rounded-full bg-card border border-border text-sm font-medium">{m}</span>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Button 
              size="lg" 
              onClick={() => router.push('/signup')} 
              className="w-full sm:w-auto gap-2 h-12 px-8 text-base"
            >
              <Navigation className="w-5 h-5" />
              Plan Your Route
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              onClick={() => router.push('/login')} 
              className="w-full sm:w-auto h-12 px-8 text-base gap-2"
            >
              Sign In
              <ArrowRight className="w-5 h-5" />
            </Button>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {stats.map((stat) => (
              <div 
                key={stat.label} 
                className="flex flex-col items-center p-5 rounded-2xl bg-card border border-border hover:border-primary/30 transition-colors"
              >
                <stat.icon className="w-6 h-6 text-primary mb-2" />
                <span className="font-bold text-lg">{stat.label}</span>
                <span className="text-xs text-muted-foreground">{stat.description}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section - 9 Cards Grid */}
      <section id="features" className="py-24 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">Powerful Features</h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Everything you need to choose how to travel — and get there.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card 
                key={feature.title} 
                className="group hover:shadow-lg transition-all duration-300 border-border/50 hover:border-primary/30 bg-card/80 backdrop-blur-sm"
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                      feature.iconBg
                    )}>
                      <feature.icon className={cn("w-6 h-6", feature.iconColor)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={cn(
                        "inline-flex px-2.5 py-1 rounded-full text-xs font-medium border mb-2",
                        feature.badgeColor
                      )}>
                        {feature.badge}
                      </div>
                      <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Use Navix */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">Why Use Navix?</h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              We focus on what matters — saving you money and time.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: '₹',
                color: 'bg-green-500/10 text-green-600',
                title: 'Instant Cost Comparison',
                desc: 'See all transport costs at a glance. No switching between apps — Cab, Auto, Bus and Walk compared in one screen.'
              },
              {
                icon: '✅',
                color: 'bg-blue-500/10 text-blue-600',
                title: 'Honest & Transparent',
                desc: 'Fares come from a transparent per-kilometre model and are clearly shown as estimates — no hidden numbers.'
              },
              {
                icon: '🚕',
                color: 'bg-yellow-500/10 text-yellow-600',
                title: 'Quick Booking Shortcuts',
                desc: 'Open Uber with pickup and destination pre-filled, or jump to Ola, straight from the results page.'
              },
              {
                icon: '⚡',
                color: 'bg-purple-500/10 text-purple-600',
                title: 'Smart Recommendations',
                desc: 'Fastest, cheapest, comfort or eco — pick your priority and the options are ranked to match.'
              },
              {
                icon: '🌱',
                color: 'bg-emerald-500/10 text-emerald-600',
                title: 'Eco-Conscious',
                desc: 'See the CO₂ footprint for every option and make an informed choice for the environment.'
              },
              {
                icon: '🔒',
                color: 'bg-rose-500/10 text-rose-600',
                title: 'Secure by Design',
                desc: 'Map API keys never reach your browser. All map calls go through a rate-limited server-side proxy.'
              }
            ].map(item => (
              <Card key={item.title} className="border-border/50 hover:border-primary/30 hover:shadow-md transition-all">
                <CardContent className="p-6 flex items-start gap-4">
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold shrink-0", item.color)}>
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-1">{item.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 px-4 bg-muted/30">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground">
              Get started in minutes with three simple steps.
            </p>
          </div>

          <div className="relative">
            {/* Connection Line */}
            <div className="absolute top-16 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-primary/20 via-primary to-primary/20 hidden md:block" />

            <div className="grid md:grid-cols-3 gap-8">
              {howItWorks.map((item, index) => (
                <div key={item.step} className="relative text-center">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary text-primary-foreground mb-6 relative z-10 shadow-lg shadow-primary/30">
                    <item.icon className="w-8 h-8" />
                  </div>
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 text-6xl font-bold text-muted/20 -z-10">
                    {item.step}
                  </div>
                  <h3 className="font-bold text-xl mb-3">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                  {index < howItWorks.length - 1 && (
                    <ChevronRight className="absolute top-8 -right-4 w-8 h-8 text-primary/30 hidden md:block" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-muted/30">
        <div className="max-w-3xl mx-auto text-center">
          <div className="p-8 sm:p-12 rounded-3xl bg-card border border-border shadow-xl">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <MapPin className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Ready to Navigate Smarter?</h2>
            <p className="text-muted-foreground mb-8 text-lg">
              Create a free account and plan your first trip in under a minute.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" onClick={() => router.push('/signup')} className="h-12 px-8 gap-2">
                Get Started <ArrowRight className="w-4 h-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => router.push('/login')} className="h-12 px-8">
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                <Navigation className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">Navix</span>
            </div>
            <div className="flex items-center gap-8 text-sm text-muted-foreground">
              <Link href="/login" className="hover:text-foreground transition-colors">Sign In</Link>
              <Link href="/signup" className="hover:text-foreground transition-colors">Sign Up</Link>
            </div>
            <p className="text-sm text-muted-foreground">
              Smarter urban navigation for Jaipur.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
