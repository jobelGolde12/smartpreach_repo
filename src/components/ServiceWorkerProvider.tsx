'use client';

import { useEffect } from 'react';
import { useServiceWorker } from '../lib/offline/serviceWorker';
import { offlineDB } from '../lib/offline/indexedDB';

export default function ServiceWorkerProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Initialize IndexedDB when the app starts
    offlineDB.init().catch(console.error);
  }, []);

  useServiceWorker();

  return <>{children}</>;
}