import { NextRequest, NextResponse } from 'next/server'
import { getAnalytics } from '@/lib/serverActions'
export async function GET(req: NextRequest) {
  const days = Number(req.nextUrl.searchParams.get('days') || '30')
  const data = await getAnalytics(Math.min(Math.max(days, 1), 365))
  return NextResponse.json(data)
}
