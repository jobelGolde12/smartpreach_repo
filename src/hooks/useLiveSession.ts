'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { getLiveSession, updateLiveSession, LiveSession } from '@/lib/serverActions'
import { useOfflineStatus } from './useOfflineStatus'
import { offlineLiveSessionService, OfflineLiveSession } from '../lib/offline/liveSession'

export function useLiveSession(sessionId: string | null) {
  const [session, setSession] = useState<LiveSession | OfflineLiveSession | null>(null)
  const [loading, setLoading] = useState(false)
  const [isOfflineMode, setIsOfflineMode] = useState(false)
  const prevSessionRef = useRef<LiveSession | OfflineLiveSession | null>(null)
  const { isOnline } = useOfflineStatus()

  const loadSession = useCallback(async () => {
    if (!sessionId) return
    
    try {
      if (isOnline) {
        const sessionData = await getLiveSession(sessionId)
        
        // Only update session if data actually changed
        if (!prevSessionRef.current || 
            JSON.stringify(prevSessionRef.current) !== JSON.stringify(sessionData)) {
          setSession(sessionData)
          prevSessionRef.current = sessionData
          setIsOfflineMode(false)
        }
      } else {
        // Load from offline storage
        const offlineSession = await offlineLiveSessionService.getSession(sessionId)
        if (offlineSession) {
          setSession(offlineSession)
          prevSessionRef.current = offlineSession
          setIsOfflineMode(true)
        } else {
          // Create a new offline session if none exists
          const newSession = offlineLiveSessionService.createSession(sessionId)
          await offlineLiveSessionService.saveSession(newSession)
          setSession(newSession)
          prevSessionRef.current = newSession
          setIsOfflineMode(true)
        }
      }
    } catch (error) {
      console.error('Failed to load session:', error)
      // Fallback to offline mode
      const offlineSession = await offlineLiveSessionService.getSession(sessionId)
      if (offlineSession) {
        setSession(offlineSession)
        setIsOfflineMode(true)
      }
    }
  }, [sessionId, isOnline])

  const updateSession = useCallback(async (updates: Partial<Omit<LiveSession | OfflineLiveSession, 'id' | 'created_at' | 'updated_at'>>) => {
    if (!sessionId) return
    
    setLoading(true)
    try {
      if (isOnline && !isOfflineMode) {
        await updateLiveSession(sessionId, updates as Partial<Omit<LiveSession, 'id' | 'created_at' | 'updated_at'>>)
      } else {
        // Update offline session
        const currentSession = session as OfflineLiveSession | null
        if (currentSession) {
          const updatedSession: OfflineLiveSession = {
            ...currentSession,
            ...updates,
            updated_at: new Date()
          }
          await offlineLiveSessionService.saveSession(updatedSession)
          setSession(updatedSession)
          prevSessionRef.current = updatedSession
        }
      }
    } catch (error) {
      console.error('Failed to update session:', error)
      // Fallback to offline update
      const currentSession = session as OfflineLiveSession | null
      if (currentSession) {
        const updatedSession: OfflineLiveSession = {
          ...currentSession,
          ...updates,
          updated_at: new Date()
        }
        await offlineLiveSessionService.saveSession(updatedSession)
        setSession(updatedSession)
        prevSessionRef.current = updatedSession
        setIsOfflineMode(true)
      }
    } finally {
      setLoading(false)
    }
  }, [sessionId, isOnline, isOfflineMode, session])

  useEffect(() => {
    if (!sessionId) return

    // Initial load
    loadSession()

    // Set up polling for real-time updates with reduced frequency (5 seconds)
    const interval = setInterval(loadSession, 5000)

    return () => {
      clearInterval(interval)
      prevSessionRef.current = null
    }
  }, [sessionId, loadSession])

  return { session, loading, updateSession, isOfflineMode }
}