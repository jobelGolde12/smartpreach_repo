import { NextRequest, NextResponse } from 'next/server'
import { createPresentationSession, getSessionState, updateSessionState } from '@/lib/serverActions'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  if (body.action === 'create') {
    const id = await createPresentationSession(body.pin)
    return NextResponse.json({ id })
  }
  if (body.action === 'update' && body.id && body.state) {
    await updateSessionState(body.id, body.state)
    return NextResponse.json({ success: true })
  }
  return NextResponse.json({ error: 'Invalid' }, { status: 400 })
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  const s = await getSessionState(id)
  if (!s) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ session: s, state: s.state_json ? JSON.parse(s.state_json as string) : {} })
}
