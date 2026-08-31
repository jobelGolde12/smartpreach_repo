// Analytics helpers (client wrappers) + server-side event tracking

export type AnalyticsEventType =
  | 'verse_displayed'
  | 'search_performed'
  | 'search_failed'
  | 'favorite_toggled'
  | 'favorite_added'
  | 'favorite_removed'
  | 'collection_created'
  | 'collection_deleted'
  | 'playlist_created'
  | 'playlist_item_added'
  | 'sync_session_created'
  | 'sync_session_updated'
  | 'feature_viewed'
  | 'settings_changed'
  | 'offline_download_started'
  | 'offline_download_completed';

export interface AnalyticsProperties {
  [key: string]: string | number | boolean | undefined;
}

export async function fetchAnalytics(sinceDays: number = 30) {
  const res = await fetch(`/api/analytics?days=${sinceDays}`)
  if (!res.ok) return null
  return res.json()
}

/** Client-side analytics event (fire-and-forget) */
export async function trackEvent(
  eventType: AnalyticsEventType,
  properties?: AnalyticsProperties
): Promise<void> {
  try {
    await fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType, properties, timestamp: Date.now() }),
    })
  } catch {
    // Silent fail — analytics must not break user experience
  }
}
