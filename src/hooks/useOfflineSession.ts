'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { offlineAuthService } from '@/lib/offline/authService';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';

interface User {
  id: string;
  name: string;
  email: string;
}

interface OfflineSession {
  user: User | null;
  data: { user: User | null };
  status: 'loading' | 'authenticated' | 'unauthenticated';
  isOffline: boolean;
}

export function useOfflineSession(): OfflineSession {
  const { data: onlineSession, status: onlineStatus } = useSession();
  const { isOnline } = useOfflineStatus();
  const [offlineSession, setOfflineSession] = useState<OfflineSession>({
    user: null,
    data: { user: null },
    status: 'loading',
    isOffline: false
  });

  useEffect(() => {
    if (onlineStatus === 'loading') {
      setOfflineSession(prev => ({ ...prev, status: 'loading' }));
      return;
    }

    if (onlineSession?.user) {
      // We have an online session
      const user = onlineSession.user as User;
      setOfflineSession({
        user,
        data: { user },
        status: 'authenticated',
        isOffline: false
      });
      return;
    }

    if (!isOnline) {
      // Try to get offline session
      const offlineAuthSession = offlineAuthService.getOfflineSession();
      
      if (offlineAuthSession) {
        setOfflineSession({
          user: offlineAuthSession.user,
          data: { user: offlineAuthSession.user },
          status: 'authenticated',
          isOffline: true
        });
      } else {
        setOfflineSession({
          user: null,
          data: { user: null },
          status: 'unauthenticated',
          isOffline: true
        });
      }
    } else {
      setOfflineSession({
        user: null,
        data: { user: null },
        status: 'unauthenticated',
        isOffline: false
      });
    }
  }, [onlineSession, onlineStatus, isOnline]);

  return offlineSession;
}