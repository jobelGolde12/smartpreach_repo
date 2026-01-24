'use client';

import { useState, useEffect } from 'react';

export interface OfflineStatus {
  isOnline: boolean;
  isOffline: boolean;
  isConnecting: boolean;
  lastOnlineTime: Date | null;
}

export function useOfflineStatus(): OfflineStatus {
  const [status, setStatus] = useState<OfflineStatus>({
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
    isConnecting: false,
    lastOnlineTime: null
  });

  useEffect(() => {
    const updateStatus = () => {
      const isOnline = navigator.onLine;
      
      setStatus(prev => ({
        isOnline,
        isOffline: !isOnline,
        isConnecting: false,
        lastOnlineTime: isOnline ? new Date() : prev.lastOnlineTime
      }));
    };

    const handleOnline = () => {
      setStatus(prev => ({ 
        ...prev, 
        isOnline: true, 
        isOffline: false, 
        isConnecting: true 
      }));
      
      // Clear connecting state after a delay
      setTimeout(() => {
        setStatus(prev => ({ ...prev, isConnecting: false }));
      }, 2000);
    };

    const handleOffline = () => {
      setStatus(prev => ({ 
        ...prev, 
        isOnline: false, 
        isOffline: true, 
        lastOnlineTime: new Date() 
      }));
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      
      // Initial status
      updateStatus();

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  }, []);

  return status;
}