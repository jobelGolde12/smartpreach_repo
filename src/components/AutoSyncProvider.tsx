'use client';

import { useEffect } from 'react';
import { useOfflineStatus } from '../hooks/useOfflineStatus';
import { syncService } from '../lib/offline/sync';

export function AutoSyncProvider() {
  const { isOnline, isConnecting } = useOfflineStatus();

  useEffect(() => {
    const handleAutoSync = async () => {
      if (isOnline && !isConnecting) {
        try {
          console.log('Starting auto-sync...');
          const notesResult = await syncService.syncNotes();
          const favoritesResult = await syncService.syncFavorites();
          
          const totalFailed = notesResult.failed + favoritesResult.failed;
          const totalSuccess = notesResult.success + favoritesResult.success;
          
          if (totalSuccess > 0) {
            console.log(`Auto-sync completed: ${totalSuccess} items synced`);
          }
          
          if (totalFailed > 0) {
            console.warn(`Auto-sync had ${totalFailed} failures:`, [
              ...notesResult.errors,
              ...favoritesResult.errors
            ]);
          }
        } catch (error) {
          console.error('Auto-sync failed:', error);
        }
      }
    };

    // Sync immediately when coming online
    if (isOnline && !isConnecting) {
      // Add a small delay to ensure the network is stable
      const timeoutId = setTimeout(handleAutoSync, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [isOnline, isConnecting]);

  return null;
}