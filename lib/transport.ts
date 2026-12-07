// Real Jaipur locations with actual coordinates
export const JAIPUR_LOCATIONS = [
  { id: '1', name: 'Jaipur International Airport', lat: 26.8242, lng: 75.8122, type: 'transport' },
  { id: '2', name: 'Jaipur Railway Station', lat: 26.9176, lng: 75.7878, type: 'transport' },
  { id: '3', name: 'Hawa Mahal', lat: 26.9239, lng: 75.8267, type: 'landmark' },
  { id: '4', name: 'City Palace', lat: 26.9258, lng: 75.8237, type: 'landmark' },
  { id: '5', name: 'Amber Fort', lat: 26.9855, lng: 75.8513, type: 'landmark' },
  { id: '6', name: 'Nahargarh Fort', lat: 26.9367, lng: 75.8154, type: 'landmark' },
  { id: '7', name: 'Jal Mahal', lat: 26.9539, lng: 75.8461, type: 'landmark' },
  { id: '8', name: 'Albert Hall Museum', lat: 26.9122, lng: 75.8212, type: 'landmark' },
  { id: '9', name: 'Birla Mandir', lat: 26.8889, lng: 75.7983, type: 'landmark' },
  { id: '10', name: 'Jantar Mantar', lat: 26.9247, lng: 75.8249, type: 'landmark' },
  { id: '11', name: 'Sindhi Camp Bus Stand', lat: 26.9228, lng: 75.7899, type: 'transport' },
  { id: '12', name: 'World Trade Park', lat: 26.8977, lng: 75.8209, type: 'shopping' },
  { id: '13', name: 'Pink Square Mall', lat: 26.8941, lng: 75.8169, type: 'shopping' },
  { id: '14', name: 'GT Central Mall', lat: 26.8936, lng: 75.7654, type: 'shopping' },
  { id: '15', name: 'SMS Hospital', lat: 26.9168, lng: 75.8080, type: 'hospital' },
  { id: '16', name: 'Fortis Hospital', lat: 26.8556, lng: 75.7945, type: 'hospital' },
  { id: '17', name: 'C-Scheme', lat: 26.9073, lng: 75.7925, type: 'area' },
  { id: '18', name: 'Malviya Nagar', lat: 26.8554, lng: 75.8154, type: 'area' },
  { id: '19', name: 'Vaishali Nagar', lat: 26.9122, lng: 75.7423, type: 'area' },
  { id: '20', name: 'Mansarovar', lat: 26.8677, lng: 75.7569, type: 'area' },
] as const

export type Location = {
  id: string
  name: string
  lat: number
  lng: number
  type?: string
}

// Haversine formula for real distance calculation
export function calculateDistance(origin: Location, destination: Location): number {
  const R = 6371 // Earth radius in km
  const dLat = (destination.lat - origin.lat) * Math.PI / 180
  const dLon = (destination.lng - origin.lng) * Math.PI / 180
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(origin.lat * Math.PI / 180) * Math.cos(destination.lat * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return Math.round(R * c * 10) / 10
}

// Get current traffic level based on time
export function getTrafficLevel(): 'low' | 'medium' | 'heavy' {
  const hour = new Date().getHours()
  if ((hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20)) return 'heavy'
  if ((hour >= 11 && hour <= 16) || (hour >= 21 && hour <= 23)) return 'medium'
  return 'low'
}

// Calculate real fare based on mode and distance
export function calculateFare(mode: string, distance: number): number {
  const rates: Record<string, number> = {
    cab: 16,      // ₹16/km
    auto: 12,     // ₹12/km
    bus: 2,       // ₹2/km
    metro: 3,     // ₹3/km
    bike: 0,      // Free
    walk: 0       // Free
  }
  const base: Record<string, number> = {
    cab: 50,
    auto: 30,
    bus: 10,
    metro: 20,
    bike: 0,
    walk: 0
  }
  return Math.round(base[mode] + (rates[mode] || 0) * distance)
}

// Calculate CO2 emissions (kg per km)
export function calculateCO2(mode: string, distance: number): number {
  const emissions: Record<string, number> = {
    cab: 0.15,
    auto: 0.12,
    bus: 0.05,
    metro: 0.03,
    bike: 0,
    walk: 0
  }
  return Math.round((emissions[mode] || 0) * distance * 100) / 100
}
