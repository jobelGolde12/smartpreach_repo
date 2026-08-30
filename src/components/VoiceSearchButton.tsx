'use client'
import { Mic, MicOff, AlertCircle } from 'lucide-react'
import { useCallback } from 'react'
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition'

export default function VoiceSearchButton({ onTranscript }: { onTranscript: (t: string) => void }) {
  const { listening, interim, supported, start, stop } = useSpeechRecognition(useCallback((t: string) => onTranscript(t), [onTranscript]))

  // Gracefully hide when not supported — no broken UI
  if (!supported) return null

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => listening ? stop() : start()}
        aria-label={listening ? 'Stop listening' : 'Start voice search'}
        title={listening ? 'Stop listening' : 'Voice search'}
        className={`relative w-9 h-9 rounded-lg flex items-center justify-center border transition-all duration-200 cursor-pointer ${
          listening
            ? 'bg-red-500 border-red-600 text-white shadow-sm shadow-red-500/20'
            : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300'
        }`}
      >
        {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        {listening && (
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-400 rounded-full animate-ping" />
        )}
      </button>
      {listening && (
        <span className="text-xs text-slate-500 dark:text-zinc-400 max-w-[140px] truncate hidden sm:inline">
          {interim || 'Listening…'}
        </span>
      )}
    </div>
  )
}
