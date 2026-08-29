import { NextRequest, NextResponse } from 'next/server'
import { sanitizeQuery, rateLimit, clientIpFromHeaders } from '@/lib/security'

export async function POST(request: NextRequest) {
  const ip = clientIpFromHeaders(request.headers)
  const rl = rateLimit(`translate:${ip}`, 20, 60_000)
  if (!rl.ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429, headers: { 'Retry-After': '60' } })

  let text = ''
  let targetLanguage = ''
  try {
    const body = await request.json()
    text = sanitizeQuery(String(body.text || ''), 1500)
    targetLanguage = sanitizeQuery(String(body.targetLanguage || ''), 20)

    if (!text || !targetLanguage) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    if (text.length < 3) return NextResponse.json({ error: 'Text too short' }, { status: 400 })
    const allowed = ['tagalog', 'english']
    if (!allowed.includes(targetLanguage.toLowerCase())) {
      return NextResponse.json({ error: 'Unsupported language' }, { status: 400 })
    }

    const targetLang = targetLanguage.toLowerCase() === 'tagalog' ? 'tl' : 'en'
    if (targetLang === 'en') return NextResponse.json({ translatedText: text })

    const controller = new AbortController()
    const t = setTimeout(() => controller.abort(), 4000)
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLang}`,
      { signal: controller.signal, cache: 'no-store' }
    )
    clearTimeout(t)

    const data = await response.json()

    if (data.responseStatus === 200 && data.responseData?.translatedText) {
      return NextResponse.json({ translatedText: sanitizeQuery(String(data.responseData.translatedText), 1500) })
    }
    throw new Error(data.responseDetails || 'Translation failed')
  } catch (error) {
    // Fallback: return original text rather than 500 to keep UX smooth
    console.warn('Translation fallback:', (error as Error)?.message)
    if (text) return NextResponse.json({ translatedText: text })
    return NextResponse.json({ error: 'Failed to translate text' }, { status: 500 })
  }
}
