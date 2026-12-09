'use client'

import { useSyncExternalStore } from 'react'

export type NotificationPermissionState = NotificationPermission | 'unsupported'

/**
 * The browser notification permission can change outside of the app (the user
 * can allow or block notifications in browser settings), so it is read from a
 * small external store instead of being captured once on mount.
 */
let cachedPermission: NotificationPermissionState | null = null
const listeners = new Set<() => void>()

function readPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
  return Notification.permission
}

function getSnapshot(): NotificationPermissionState {
  if (cachedPermission === null) cachedPermission = readPermission()
  return cachedPermission
}

function getServerSnapshot(): NotificationPermissionState {
  return 'default'
}

function subscribe(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange)

  const onFocus = () => {
    cachedPermission = null
    onStoreChange()
  }
  window.addEventListener('focus', onFocus)

  return () => {
    listeners.delete(onStoreChange)
    window.removeEventListener('focus', onFocus)
  }
}

/** Re-reads the permission after the user answers the browser prompt. */
export function refreshNotificationPermission() {
  cachedPermission = null
  listeners.forEach((listener) => listener())
}

export function useNotificationPermission() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
