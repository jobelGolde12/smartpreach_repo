'use client'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { WifiOff } from 'lucide-react'
export default function OfflineBanner() {
  const online = useOnlineStatus()
  if (online) return null
  return (
    <div className="bg-amber-500 text-white text-xs font-medium px-3 py-2 flex items-center gap-2 justify-center" role="status" aria-live="polite">
      <WifiOff className="w-3.5 h-3.5" /> You are offline — showing cached verses where available.
    </div>
  )
}
