import type { Metadata } from 'next'
import { getAnalytics } from '@/lib/serverActions'
import AnalyticsDashboard from './AnalyticsDashboard'

export const metadata: Metadata = {
  title: 'Pastor Analytics',
  description: 'See which verses, searches, and books your preaching actually uses.',
}

// Analytics is live operational data: render per request instead of baking a
// snapshot at build time.
export const dynamic = 'force-dynamic'

export default async function AnalyticsPage() {
  // Direct server-side data access — no internal HTTP hop through /api/analytics.
  const data = await getAnalytics(30)
  return <AnalyticsDashboard initialData={data} initialDays={30} />
}
