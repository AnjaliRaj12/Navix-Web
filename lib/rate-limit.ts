const requests = new Map<string, number[]>()

export function rateLimit(ip: string, limit = 20, windowMs = 60000): boolean {
  const now = Date.now()
  const userRequests = requests.get(ip) || []
  const recentRequests = userRequests.filter(time => now - time < windowMs)

  if (recentRequests.length >= limit) return false

  recentRequests.push(now)
  requests.set(ip, recentRequests)
  return true
}
