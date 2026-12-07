export interface TransportOption {
  mode: 'cab' | 'auto' | 'bus' | 'walk'
  name: string
  icon: string
  distance: number
  time: number
  totalCost: number
  co2: number
  savings: number
  tags: string[]
  pros: string[]
  cons: string[]
  tips: string[]
  bookingUrl?: string
}

export function calculateTransportOptions(
  distance: number,
  durationMinutes: number,
  origin: { name: string; lat: number; lng: number },
  destination: { name: string; lat: number; lng: number }
): TransportOption[] {
  const options: TransportOption[] = []

  const hour = new Date().getHours()
  const trafficMultiplier =
    (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20) ? 1.4
    : hour >= 11 && hour <= 16 ? 1.2
    : 1.0

  // CAB
  const cabCost = Math.round(50 + distance * 16)
  const cabTime = Math.round(durationMinutes * trafficMultiplier)

  options.push({
    mode: 'cab',
    name: 'Cab (Uber/Ola)',
    icon: '🚕',
    distance,
    time: cabTime,
    totalCost: cabCost,
    co2: parseFloat((distance * 0.15).toFixed(2)),
    savings: 0,
    tags: ['Fastest', 'Comfortable', 'AC'],
    pros: ['Door-to-door service', 'AC available', 'Safe for luggage', 'Book via app'],
    cons: ['Most expensive', 'Surge pricing possible', 'Wait time: 5-10 mins'],
    tips: ['Book via Uber or Ola app', `Estimated fare: ₹${cabCost}`, 'Check for offers/discounts'],
    bookingUrl: `https://m.uber.com/ul/?action=setPickup&pickup[latitude]=${origin.lat}&pickup[longitude]=${origin.lng}&dropoff[latitude]=${destination.lat}&dropoff[longitude]=${destination.lng}`
  })

  // AUTO
  const autoCost = Math.round(30 + distance * 12)
  const autoTime = Math.round(durationMinutes * trafficMultiplier * 1.15)

  options.push({
    mode: 'auto',
    name: 'Auto-rickshaw',
    icon: '🛺',
    distance,
    time: autoTime,
    totalCost: autoCost,
    co2: parseFloat((distance * 0.12).toFixed(2)),
    savings: cabCost - autoCost,
    tags: ['Budget Friendly', 'Quick'],
    pros: [`Save ₹${cabCost - autoCost} vs Cab`, 'Easy to find', 'Flexible routes', 'Good for short trips'],
    cons: ['No AC', 'Meter disputes possible', 'Limited luggage space', 'Weather dependent'],
    tips: [
      'Find auto stand or hail on road',
      `Tell driver: "${destination.name}"`,
      `Negotiate fare (~₹${autoCost}) or insist on meter`
    ]
  })

  // BUS (if > 2km)
  if (distance > 2) {
    const busCost = Math.round(10 + distance * 2)
    const busTime = Math.round(durationMinutes * trafficMultiplier * 1.8)

    options.push({
      mode: 'bus',
      name: 'City Bus',
      icon: '🚌',
      distance,
      time: busTime,
      totalCost: busCost,
      co2: parseFloat((distance * 0.05).toFixed(2)),
      savings: cabCost - busCost,
      tags: ['Cheapest', 'Eco-friendly'],
      pros: [`Save ₹${cabCost - busCost} vs Cab`, 'Most economical', 'Lowest emissions', 'No traffic stress'],
      cons: ['Slower journey', 'Crowded during peak hours', 'Walking to/from stops', 'Fixed routes only'],
      tips: [
        'Go to main bus stand',
        `Look for buses toward "${destination.name}"`,
        'Ask conductor for help',
        `Approximate fare: ₹${busCost}`,
        'Use Google Maps Transit for exact bus number'
      ]
    })
  }

  // WALK (if < 5km)
  if (distance < 5) {
    const walkTime = Math.round(distance * 12)

    options.push({
      mode: 'walk',
      name: 'Walking',
      icon: '🚶',
      distance,
      time: walkTime,
      totalCost: 0,
      co2: 0,
      savings: cabCost,
      tags: ['Free', 'Healthy', 'Zero Emissions'],
      pros: [`Save ₹${cabCost}`, 'No cost', 'Good exercise', 'No traffic', 'Eco-friendly'],
      cons: [`Takes ${walkTime} minutes`, 'Weather dependent', 'Not suitable for luggage'],
      tips: [
        `Distance: ${distance.toFixed(1)} km`,
        `Estimated time: ~${walkTime} minutes`,
        'Use Google Maps for turn-by-turn directions'
      ]
    })
  }

  return options.sort((a, b) => a.time - b.time)
}
