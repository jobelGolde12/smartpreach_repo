// analytics helpers (client wrappers)
export async function fetchAnalytics(sinceDays: number = 30) {
  const res = await fetch(`/api/analytics?days=${sinceDays}`)
  if (!res.ok) return null
  return res.json()
}
