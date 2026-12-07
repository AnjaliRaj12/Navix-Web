"use client"

import { useEffect, useRef } from "react"
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { type Location } from "@/lib/store"

// ─── Icons ────────────────────────────────────────────────────────────────────

const greenIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
})

const redIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
})

L.Marker.prototype.options.icon = redIcon

// Pulsing blue dot — exactly like Google Maps live location
function makeGpsDotIcon(heading: number | null) {
  const rot = heading !== null ? heading : 0
  const hasHeading = heading !== null

  return L.divIcon({
    className: '',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `
      <div style="width:44px;height:44px;position:relative;display:flex;align-items:center;justify-content:center;">
        <!-- Accuracy / halo ring -->
        <div style="
          position:absolute;
          width:44px;height:44px;
          border-radius:50%;
          background:rgba(37,99,235,0.15);
          animation:gps-pulse 2s ease-out infinite;
        "></div>
        <!-- White ring -->
        <div style="
          position:absolute;
          width:22px;height:22px;
          border-radius:50%;
          background:#fff;
          box-shadow:0 2px 8px rgba(0,0,0,0.3);
        "></div>
        <!-- Blue filled dot -->
        <div style="
          position:absolute;
          width:16px;height:16px;
          border-radius:50%;
          background:#2563EB;
        "></div>
        ${hasHeading ? `
        <!-- Heading beam -->
        <div style="
          position:absolute;
          width:0;height:0;
          border-left:7px solid transparent;
          border-right:7px solid transparent;
          border-bottom:18px solid rgba(37,99,235,0.65);
          transform:rotate(${rot}deg) translateY(-20px);
          transform-origin:center bottom;
          top:3px;left:15px;
        "></div>` : ''}
      </div>
      <style>
        @keyframes gps-pulse {
          0%   { transform:scale(1); opacity:0.9; }
          70%  { transform:scale(2.4); opacity:0; }
          100% { transform:scale(2.4); opacity:0; }
        }
      </style>
    `
  })
}

// ─── Map controller — smooth follow ──────────────────────────────────────────

function MapController({
  center,
  origin,
  destination,
  navigationPos,
  followUser,
  isNavigating
}: {
  center: [number, number]
  origin?: Location | null
  destination?: Location | null
  navigationPos?: { lat: number; lng: number } | null
  followUser?: boolean
  isNavigating?: boolean
}) {
  const map = useMap()
  const prevPos = useRef<{ lat: number; lng: number } | null>(null)
  const initialFit = useRef(false)

  // Stop any running pan/zoom animation when the map unmounts (avoids a Leaflet
  // "_leaflet_pos" error when the user navigates away mid-animation).
  useEffect(() => {
    return () => {
      try {
        map.stop()
      } catch {
        // The map container may already be removed from the DOM — nothing to stop.
      }
    }
  }, [map])

  useEffect(() => {
    // During navigation: smoothly follow the GPS dot
    if (followUser && navigationPos) {
      const moved =
        !prevPos.current ||
        Math.abs(prevPos.current.lat - navigationPos.lat) > 0.00005 ||
        Math.abs(prevPos.current.lng - navigationPos.lng) > 0.00005

      if (moved) {
        map.flyTo([navigationPos.lat, navigationPos.lng], 17, {
          animate: true,
          duration: 0.8,
          easeLinearity: 0.5
        })
        prevPos.current = navigationPos
      }
      return
    }

    // Results page / first load: fit bounds to show full route
    if (!isNavigating && origin && destination && !initialFit.current) {
      const bounds = L.latLngBounds(
        [origin.lat, origin.lng],
        [destination.lat, destination.lng]
      )
      map.fitBounds(bounds, { padding: [60, 60], animate: false })
      initialFit.current = true
      return
    }

    if (!origin && !destination) {
      map.setView(center, 12, { animate: false })
    }
  }, [map, center, origin, destination, navigationPos, followUser, isNavigating])

  return null
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface MapViewProps {
  center: [number, number]
  zoom?: number
  origin?: Location | null
  destination?: Location | null
  userLocation?: { lat: number; lng: number } | null
  navigationPos?: { lat: number; lng: number; heading?: number | null } | null
  routeCoordinates?: [number, number][]
  showRoute?: boolean
  followUser?: boolean
  isNavigating?: boolean
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function MapView({
  center,
  zoom = 13,
  origin,
  destination,
  navigationPos,
  routeCoordinates,
  showRoute = true,
  followUser = false,
  isNavigating = false
}: MapViewProps) {
  // Full route line: origin → destination (straight line or custom coords)
  const fullRoute: [number, number][] =
    routeCoordinates ||
    (origin && destination
      ? [[origin.lat, origin.lng], [destination.lat, destination.lng]]
      : [])

  // Remaining route: from current GPS pos → destination
  const remainingRoute: [number, number][] =
    navigationPos && destination
      ? [[navigationPos.lat, navigationPos.lng], [destination.lat, destination.lng]]
      : fullRoute

  // Completed route: origin → current GPS pos
  const doneRoute: [number, number][] =
    navigationPos && origin
      ? [[origin.lat, origin.lng], [navigationPos.lat, navigationPos.lng]]
      : []

  const gpsDot =
    navigationPos
      ? makeGpsDotIcon(navigationPos.heading ?? null)
      : null

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className="h-full w-full z-0"
      scrollWheelZoom={true}
      zoomControl={!isNavigating}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapController
        center={center}
        origin={origin}
        destination={destination}
        navigationPos={navigationPos}
        followUser={followUser}
        isNavigating={isNavigating}
      />

      {/* ── Route lines ─────────────────────────────────────────────── */}
      {showRoute && isNavigating ? (
        <>
          {/* Completed portion — gray */}
          {doneRoute.length >= 2 && (
            <Polyline
              positions={doneRoute}
              pathOptions={{ color: '#94a3b8', weight: 6, opacity: 0.55 }}
            />
          )}
          {/* Remaining portion — bright blue */}
          {remainingRoute.length >= 2 && (
            <Polyline
              positions={remainingRoute}
              pathOptions={{ color: '#2563EB', weight: 6, opacity: 0.9 }}
            />
          )}
        </>
      ) : (
        showRoute && fullRoute.length >= 2 && (
          <Polyline
            positions={fullRoute}
            pathOptions={{ color: '#2563EB', weight: 5, opacity: 0.8, dashArray: '10, 7' }}
          />
        )
      )}

      {/* ── GPS pulsing dot ─────────────────────────────────────────── */}
      {navigationPos && gpsDot && (
        <Marker
          position={[navigationPos.lat, navigationPos.lng]}
          icon={gpsDot}
          zIndexOffset={1000}
        />
      )}

      {/* ── Origin marker (green) ────────────────────────────────────── */}
      {origin && (
        <Marker position={[origin.lat, origin.lng]} icon={greenIcon}>
          <Popup>
            <div className="text-center">
              <p className="font-bold text-green-600">Start</p>
              <p className="text-sm">{origin.name}</p>
            </div>
          </Popup>
        </Marker>
      )}

      {/* ── Destination marker (red) ─────────────────────────────────── */}
      {destination && (
        <Marker position={[destination.lat, destination.lng]} icon={redIcon}>
          <Popup>
            <div className="text-center">
              <p className="font-bold text-red-600">Destination</p>
              <p className="text-sm">{destination.name}</p>
            </div>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  )
}
