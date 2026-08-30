'use client'
import { useState, useCallback, useRef, useEffect } from 'react'

type SRInstance = {
  lang: string; interimResults: boolean; continuous: boolean
  onstart: (() => void) | null; onend: (() => void) | null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onresult: ((e: any) => void) | null; onerror: (() => void) | null
  start: () => void; stop: () => void
}

export function useSpeechRecognition(onResult: (transcript: string) => void) {
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [supported, setSupported] = useState(true)
  const recRef = useRef<SRInstance | null>(null)

  useEffect(() => {
    const has = !!((window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition)
    setSupported(has)
  }, [])

  const start = useCallback(() => {
    const SR: new () => SRInstance = (window as unknown as { SpeechRecognition?: new() => SRInstance; webkitSpeechRecognition?: new() => SRInstance }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: new() => SRInstance }).webkitSpeechRecognition as new() => SRInstance
    if (!SR) { setSupported(false); return }
    const rec = new SR()
    rec.lang = 'en-US'
    rec.interimResults = true
    rec.continuous = false
    rec.onstart = () => setListening(true)
    rec.onend = () => setListening(false)
    rec.onresult = (e: { results: { isFinal: boolean; 0: { transcript: string } }[] }) => {
      let final = ''; let inter = ''
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) final += r[0].transcript
        else inter += r[0].transcript
      }
      setInterim(inter)
      if (final) { setInterim(''); onResult(final) }
    }
    rec.onerror = () => setListening(false)
    recRef.current = rec
    rec.start()
  }, [onResult])

  const stop = useCallback(() => { recRef.current?.stop(); setListening(false) }, [])

  return { listening, interim, supported, start, stop }
}
