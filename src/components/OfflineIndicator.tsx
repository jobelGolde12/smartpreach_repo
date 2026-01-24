'use client';

import { useOfflineStatus } from '../hooks/useOfflineStatus';
import { Wifi, WifiOff, Loader2 } from 'lucide-react';

export function OfflineIndicator() {
  const { isOnline, isOffline, isConnecting } = useOfflineStatus();

  if (isOnline && !isConnecting) return null;

  return (
    <div className="fixed top-4 right-4 z-50 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-3 flex items-center gap-2 max-w-xs">
      {isConnecting ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Reconnecting...</span>
        </>
      ) : isOffline ? (
        <>
          <WifiOff className="w-4 h-4 text-red-500" />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">Offline Mode</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">Limited functionality</span>
          </div>
        </>
      ) : (
        <>
          <Wifi className="w-4 h-4 text-green-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Online</span>
        </>
      )}
    </div>
  );
}