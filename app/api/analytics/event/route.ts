import { NextRequest, NextResponse } from 'next/server'
import { logUsageEvent } from '@/lib/serverActions'
import { sanitizeQuery, rateLimit, clientIpFromHeaders } from '@/lib/security'

export async function POST(request: NextRequest) {
  const ip = clientIpFromHeaders(request.headers)
  const rl = rateLimit(`analytics:event:${ip}`, 60, 60_000)
  if (!rl.ok) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  try {
    const body = await request.json()
    const eventType = sanitizeQuery(String(body.eventType || ''), 50)
    const properties = body.properties && typeof body.properties === 'object' ? body.properties : {}

    if (!eventType) {
      return NextResponse.json({ error: 'Missing eventType' }, { status: 400 })
    }

    await logUsageEvent(eventType, properties)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Analytics event error:', error)
    return NextResponse.json({ error: 'Failed to log event' }, { status: 500 })
  }
}
