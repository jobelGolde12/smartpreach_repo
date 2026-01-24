import { offlineDB } from './indexedDB';

export interface OfflineLiveSession {
  id: string;
  current_verse_reference?: string;
  slide_index: number;
  font_size: number;
  is_blackout: boolean;
  created_at: Date;
  updated_at: Date;
  presentation_id?: string | number | null;
}

export class OfflineLiveSessionService {
  private readonly STORAGE_KEY = 'offline_live_session';
  
  async saveSession(session: OfflineLiveSession): Promise<void> {
    try {
      // Store in localStorage for immediate access
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(session));
      }
      
      // Also store in IndexedDB for persistence
      const store = await offlineDB.getStore('live_sessions', 'readwrite');
      return new Promise((resolve, reject) => {
        const request = store.put(session);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.warn('Failed to save offline live session:', error);
    }
  }

  async getSession(sessionId?: string): Promise<OfflineLiveSession | null> {
    try {
      // Try localStorage first for immediate access
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
          const session = JSON.parse(stored);
          // Convert date strings back to Date objects
          session.created_at = new Date(session.created_at);
          session.updated_at = new Date(session.updated_at);
          return session;
        }
      }
      
      // Fallback to IndexedDB
      if (sessionId) {
        const store = await offlineDB.getStore('live_sessions');
        return new Promise((resolve, reject) => {
          const request = store.get(sessionId);
          request.onsuccess = () => resolve(request.result || null);
          request.onerror = () => reject(request.error);
        });
      }
    } catch (error) {
      console.warn('Failed to get offline live session:', error);
    }
    
    return null;
  }

  async clearSession(): Promise<void> {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(this.STORAGE_KEY);
      }
      
      const store = await offlineDB.getStore('live_sessions', 'readwrite');
      return new Promise((resolve, reject) => {
        const request = store.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.warn('Failed to clear offline live session:', error);
    }
  }

  createSession(sessionId: string): OfflineLiveSession {
    return {
      id: sessionId,
      slide_index: 0,
      font_size: 24,
      is_blackout: false,
      created_at: new Date(),
      updated_at: new Date()
    };
  }

  canRestoreSession(): boolean {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem(this.STORAGE_KEY) !== null;
  }
}

export const offlineLiveSessionService = new OfflineLiveSessionService();