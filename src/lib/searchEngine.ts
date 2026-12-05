// Simple in-memory FTS with ranking; works offline once hydrated
export interface SearchHit { reference: string; text: string; book: string; chapter: number; verse: number; score: number; snippet: string }

function highlight(text: string, term: string) {
  const i = text.toLowerCase().indexOf(term.toLowerCase())
  if (i === -1) return text.slice(0, 80) + (text.length > 80 ? '…' : '')
  const start = Math.max(0, i - 30)
  const end = Math.min(text.length, i + term.length + 30)
  return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '')
}

export function rankedSearch(corpus: { reference: string; text: string; book: string; chapter: number; verse: number; testament?: string }[], query: string, filters?: { testament?: 'Old'|'New'; book?: string }): SearchHit[] {
  const q = query.trim()
  if (!q) return []
  const isPhrase = q.startsWith('"') && q.endsWith('"') && q.length > 2
  const term = isPhrase ? q.slice(1, -1) : q
  const lowerTerm = term.toLowerCase()
  const isPrefix = term.endsWith('*')
  const prefix = isPrefix ? lowerTerm.slice(0, -1) : null

  let candidates = corpus
  if (filters?.testament) candidates = candidates.filter(c => c.testament === filters.testament)
  if (filters?.book) candidates = candidates.filter(c => c.book === filters.book)

  const hits: SearchHit[] = []
  for (const v of candidates) {
    const textLower = v.text.toLowerCase()
    const refLower = v.reference.toLowerCase()
    let score = 0
    let matched = false

    if (refLower === lowerTerm) { score += 100; matched = true }
    else if (refLower.includes(lowerTerm)) { score += 50; matched = true }

    if (isPhrase) {
      if (textLower.includes(lowerTerm)) { score += 40; matched = true }
    } else if (prefix) {
      const words = textLower.split(/\W+/)
      if (words.some(w => w.startsWith(prefix))) { score += 20; matched = true }
    } else {
      if (textLower.includes(lowerTerm)) {
        // exact word boost
        const words = textLower.split(/\W+/)
        if (words.includes(lowerTerm)) score += 30
        else score += 15
        matched = true
      }
    }

    if (matched) hits.push({ ...v, score, snippet: highlight(v.text, isPhrase ? term : (prefix || term)) })
  }
  hits.sort((a, b) => b.score - a.score)
  return hits.slice(0, 50)
}

// Parse spoken variants like "John three sixteen" -> "John 3:16"
export function normalizeSpokenReference(transcript: string): string {
  const numWords: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 }
  // Work with lowercase for matching, but preserve original for output
  const trimmed = transcript.trim()
  let s = trimmed.toLowerCase()

  // Handle compound number words like "twenty three" -> "23"
  s = s.replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\s+(one|two|three|four|five|six|seven|eight|nine)\b/g, (_match, tens: string, ones: string) => {
    return String(numWords[tens] + numWords[ones])
  })

  // Replace remaining number words
  for (const [w, n] of Object.entries(numWords)) s = s.replace(new RegExp(`\\b${w}\\b`, 'g'), String(n))

  // e.g. "john 3 16" -> "john 3:16"
  s = s.replace(/\b(\d+)\s+(\d+)\b/, '$1:$2')
  s = s.replace(/\bchapter\s+(\d+)\s+verse\s+(\d+)\b/, '$1:$2')
  // Capitalize the first letter of the first word (book name)
  if (s.length > 0) s = s.charAt(0).toUpperCase() + s.slice(1)
  return s
}
