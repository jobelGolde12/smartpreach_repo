import { NextRequest, NextResponse } from 'next/server'
import { sanitizeQuery, rateLimit, clientIpFromHeaders } from '@/lib/security'

type OutlinePoint = { title: string; body: string; verse_reference: string }

const MAX_POINTS = 6

/** Build a simple local outline when Gemini is not configured or fails. */
function fallbackOutline(title: string, topic: string, scripture: string, pointCount: number): OutlinePoint[] {
  const focus = topic || title || 'the message'
  const base: OutlinePoint[] = [
    { title: 'Introduction', body: `Open with the need for ${focus}.`, verse_reference: scripture || 'Psalm 119:105' },
    { title: 'Main Point 1', body: `Explain what Scripture says about ${focus}.`, verse_reference: '2 Timothy 3:16' },
    { title: 'Main Point 2', body: `Show how ${focus} changes daily life.`, verse_reference: 'Romans 12:2' },
    { title: 'Application', body: `Invite the listener to respond to ${focus}.`, verse_reference: 'James 1:22' },
    { title: 'Conclusion', body: 'Close with hope and a call to trust God.', verse_reference: 'Romans 15:13' },
    { title: 'Closing Prayer', body: 'Pray for the listener to live out the message.', verse_reference: 'Philippians 4:6' },
  ]
  return base.slice(0, Math.min(Math.max(pointCount, 3), MAX_POINTS))
}

function cleanPoints(raw: unknown): OutlinePoint[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => {
      const p = (item || {}) as Record<string, unknown>
      return {
        title: sanitizeQuery(String(p.title || ''), 120),
        body: sanitizeQuery(String(p.body || ''), 800),
        verse_reference: sanitizeQuery(String(p.verse_reference || ''), 60),
      }
    })
    .filter((p) => p.title.length > 0)
    .slice(0, MAX_POINTS)
}

export async function POST(request: NextRequest) {
  const ip = clientIpFromHeaders(request.headers)
  const rl = rateLimit(`sermon-ai:${ip}`, 10, 60_000)
  if (!rl.ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429, headers: { 'Retry-After': '60' } })

  let title = ''
  let topic = ''
  let scripture = ''
  let pointCount = 4
  let language = 'English'

  try {
    const body = await request.json()
    title = sanitizeQuery(String(body.title || ''), 80)
    topic = sanitizeQuery(String(body.topic || ''), 600)
    scripture = sanitizeQuery(String(body.scripture || ''), 60)
    language = sanitizeQuery(String(body.language || 'English'), 20) || 'English'
    const requested = Number(body.pointCount)
    if (Number.isFinite(requested)) pointCount = Math.min(Math.max(Math.round(requested), 3), MAX_POINTS)
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  if (!title && !topic) {
    return NextResponse.json({ error: 'Add a title or a topic first' }, { status: 400 })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json({
      points: fallbackOutline(title, topic, scripture, pointCount),
      source: 'fallback',
    })
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
  const systemPrompt = [
    'You are a sermon planning assistant for Christian pastors.',
    'Create a clear, biblical sermon outline that a pastor can preach from.',
    'Each point needs a short title, one to three sentences of notes, and one Bible verse reference.',
    'Start with an introduction and end with an application or conclusion.',
    'Return only JSON in the shape {"points":[{"title":"...","body":"...","verse_reference":"Book Chapter:Verse"}]}.',
    `Write in ${language}.`,
  ].join(' ')

  const userPrompt = [
    title ? `Sermon title: ${title}` : '',
    topic ? `Topic / theme / key thoughts: ${topic}` : '',
    scripture ? `Main Scripture: ${scripture}` : '',
    `Create ${pointCount} outline points.`,
  ].filter(Boolean).join('\n')

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 15000)

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 1400,
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                points: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      title: { type: 'STRING' },
                      body: { type: 'STRING' },
                      verse_reference: { type: 'STRING' },
                    },
                    required: ['title', 'body', 'verse_reference'],
                  },
                },
              },
              required: ['points'],
            },
          },
        }),
      }
    )
    clearTimeout(timeoutId)

    if (!response.ok) throw new Error(`Gemini responded ${response.status}`)

    const data = await response.json()
    const text: string = (data.candidates?.[0]?.content?.parts || [])
      .map((p: { text?: string }) => p.text || '')
      .join('')
      .trim()
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('Gemini returned no JSON')

    const parsed = JSON.parse(jsonMatch[0])
    const points = cleanPoints(parsed.points)
    if (points.length === 0) throw new Error('Gemini returned no outline points')

    return NextResponse.json({ points, source: 'gemini' })
  } catch (error) {
    clearTimeout(timeoutId)
    const err = error as Error
    if (err?.name !== 'AbortError') console.warn('Sermon AI fallback:', err?.message)
    return NextResponse.json({
      points: fallbackOutline(title, topic, scripture, pointCount),
      source: 'fallback',
    })
  }
}
