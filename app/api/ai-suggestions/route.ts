import { NextRequest, NextResponse } from 'next/server'
import { sanitizeQuery, isValidVerseQuery, rateLimit, clientIpFromHeaders } from '@/lib/security'

type Suggestion = { reference: string; reason: string }

const FALLBACK_BY_KEYWORD: Record<string, Suggestion[]> = {
  love: [
    { reference: 'John 3:16', reason: 'God’s love for the world — the heart of the gospel.' },
    { reference: '1 Corinthians 13:4', reason: 'Love is patient and kind — the character of Christian love.' },
    { reference: '1 John 4:8', reason: 'God is love — our model for loving others.' },
  ],
  faith: [
    { reference: 'Hebrews 11:1', reason: 'Definition of faith as substance of things hoped for.' },
    { reference: 'Romans 10:17', reason: 'Faith comes by hearing the Word of God.' },
    { reference: 'Ephesians 2:8', reason: 'Saved by grace through faith — not of ourselves.' },
  ],
  grace: [
    { reference: 'Ephesians 2:8', reason: 'Saved by grace through faith.' },
    { reference: '2 Corinthians 12:9', reason: 'My grace is sufficient for you.' },
    { reference: 'Titus 2:11', reason: 'The grace of God has appeared to all.' },
  ],
  hope: [
    { reference: 'Jeremiah 29:11', reason: 'God’s plans to give you a future and hope.' },
    { reference: 'Romans 15:13', reason: 'The God of hope fills you with joy and peace.' },
    { reference: 'Psalm 42:11', reason: 'Hope in God — He is your salvation.' },
  ],
  peace: [
    { reference: 'Philippians 4:7', reason: 'Peace that passes understanding guards your heart.' },
    { reference: 'John 14:27', reason: 'Christ’s peace, not as the world gives.' },
    { reference: 'Isaiah 26:3', reason: 'Perfect peace for those who trust in Him.' },
  ],
  strength: [
    { reference: 'Philippians 4:13', reason: 'I can do all things through Christ.' },
    { reference: 'Isaiah 40:31', reason: 'Those who wait on the Lord renew strength.' },
    { reference: 'Psalm 46:1', reason: 'God is our refuge and strength.' },
  ],
  prayer: [
    { reference: 'Philippians 4:6', reason: 'Pray with thanksgiving — present requests to God.' },
    { reference: 'Matthew 6:9', reason: 'The Lord’s Prayer — model for prayer.' },
    { reference: 'James 5:16', reason: 'The prayer of a righteous person is powerful.' },
  ],
  forgiveness: [
    { reference: '1 John 1:9', reason: 'If we confess, He forgives and cleanses.' },
    { reference: 'Ephesians 4:32', reason: 'Forgive as God forgave you in Christ.' },
    { reference: 'Psalm 103:12', reason: 'Far as east from west — sins removed.' },
  ],
}

const DEFAULT_SUGGESTIONS: Suggestion[] = [
  { reference: 'Romans 8:28', reason: 'God works all things together for good for those who love Him.' },
  { reference: 'Psalm 119:105', reason: 'Your word is a lamp to my feet and light to my path.' },
  { reference: '2 Timothy 3:16', reason: 'All Scripture is God-breathed and useful for teaching.' },
]

function getFallbackSuggestions(reference: string, text: string): Suggestion[] {
  const haystack = `${reference} ${text}`.toLowerCase()
  for (const [keyword, suggestions] of Object.entries(FALLBACK_BY_KEYWORD)) {
    if (haystack.includes(keyword)) return suggestions
  }
  // also check explicit reference books
  if (haystack.includes('psalm')) return [{ reference: 'Psalm 23:1', reason: 'The Lord is my shepherd.' }, { reference: 'Psalm 46:1', reason: 'God is our refuge.' }, ...DEFAULT_SUGGESTIONS.slice(0, 1)]
  if (haystack.includes('john')) return FALLBACK_BY_KEYWORD.love
  return DEFAULT_SUGGESTIONS
}

export async function POST(request: NextRequest) {
  const ip = clientIpFromHeaders(request.headers)
  const rl = rateLimit(`ai:${ip}`, 20, 60_000)
  if (!rl.ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429, headers: { 'Retry-After': '60' } })
  try {
    const { reference, text } = await request.json()
    if (!reference || !text) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    const cleanRef = sanitizeQuery(String(reference), 80)
    const cleanText = sanitizeQuery(String(text), 2000)
    if (!isValidVerseQuery(cleanRef)) return NextResponse.json({ error: 'Invalid reference' }, { status: 400 })

    // OpenRouter is optional. Without a key (or when the request fails),
    // return curated suggestions so AI never blocks the preaching workflow.
    const openRouterApiKey = process.env.OPENROUTER_API_KEY
    const model = process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini'

    if (!openRouterApiKey) {
      return NextResponse.json({ suggestions: getFallbackSuggestions(cleanRef, cleanText) })
    }

    const systemPrompt = `You are an AI assistant for live church preaching. Given a Bible verse reference and text, suggest 3-5 supporting verses commonly used in sermons. Return ONLY JSON in this exact format: {"suggestions": [{"reference": "Book Chapter:Verse", "reason": "Short explanation"}]} Keep reasons under 1 sentence.`

    const userPrompt = `Current Verse: ${cleanRef}\nVerse Text: "${cleanText}"\n\nSuggest 3-5 supporting verses. Return JSON only.`

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000)

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openRouterApiKey}`,
          'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'https://smartpreach.app',
          'X-Title': 'SmartPreach',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.3,
          max_tokens: 300,
        }),
      })

      clearTimeout(timeoutId)

      if (!response.ok) throw new Error(`OpenRouter responded ${response.status}`)

      const data = await response.json()
      if (data.error) throw new Error(data.error?.message || 'OpenRouter returned an error')

      const content: string = (data.choices?.[0]?.message?.content || '').trim()
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (!jsonMatch) return NextResponse.json({ suggestions: getFallbackSuggestions(cleanRef, cleanText) })

      const parsed = JSON.parse(jsonMatch[0])
      if (!parsed.suggestions || !Array.isArray(parsed.suggestions) || parsed.suggestions.length === 0) {
        return NextResponse.json({ suggestions: getFallbackSuggestions(cleanRef, cleanText) })
      }
      // Sanitize model output
      const sanitized = parsed.suggestions.slice(0, 5).map((s: Suggestion) => ({
        reference: sanitizeQuery(String(s.reference), 40),
        reason: sanitizeQuery(String(s.reason), 140),
      }))
      return NextResponse.json({ suggestions: sanitized })
    } catch (fetchError: unknown) {
      clearTimeout(timeoutId)
      const err = fetchError as Error
      // Timeouts are expected on slow models; avoid noisy error logging.
      if (err?.name !== 'AbortError') {
        console.warn('AI suggestions OpenRouter fallback:', err?.message)
      }
      return NextResponse.json({ suggestions: getFallbackSuggestions(cleanRef, cleanText) })
    }
  } catch (error) {
    console.error('AI suggestions error:', error)
    return NextResponse.json({ suggestions: DEFAULT_SUGGESTIONS }, { status: 200 })
  }
}
