import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/inter'
import { Toaster } from 'sonner'
import { Analytics } from '@vercel/analytics/react'
import { ThemeProvider } from '@/components/theme-provider'
import './globals.css'

export const metadata: Metadata = {
  title: 'Navix — Transport Comparison & Navigation for Jaipur',
  description:
    'Compare cab, auto-rickshaw, bus and walking by time, fare and CO₂ for any trip in Jaipur, then navigate with live GPS and voice guidance.',
  keywords: ['navigation', 'Jaipur', 'transport', 'fare comparison', 'routes', 'commute'],
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: 'Navix — Transport Comparison & Navigation for Jaipur',
    description: 'Compare cab, auto, bus and walking by time, fare and CO₂ — then navigate with live GPS.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#2563EB',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster position="top-right" richColors />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
