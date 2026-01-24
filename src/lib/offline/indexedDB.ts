import { Verse, Presentation, Note, SyncQueue } from './types';

const DB_NAME = 'smartpreach_offline';
const DB_VERSION = 1;
const STORES = {
  verses: 'verses',
  presentations: 'presentations',
  notes: 'notes',
  sync_queue: 'sync_queue'
} as const;

class OfflineDB {
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  async init(): Promise<void> {
    if (this.db) return;
    
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        this.initPromise = null;
        reject(request.error);
      };
      request.onsuccess = () => {
        this.db = request.result;
        this.initPromise = null;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

    // Verses store
    if (!db.objectStoreNames.contains(STORES.verses)) {
      const versesStore = db.createObjectStore(STORES.verses, { keyPath: 'id' });
      versesStore.createIndex('reference', 'reference', { unique: false });
      versesStore.createIndex('book_chapter', ['book', 'chapter'], { unique: false });
      versesStore.createIndex('last_used_at', 'last_used_at', { unique: false });
    }

    // Presentations store
    if (!db.objectStoreNames.contains(STORES.presentations)) {
      const presentationsStore = db.createObjectStore(STORES.presentations, { keyPath: 'id' });
      presentationsStore.createIndex('offline_ready', 'offline_ready', { unique: false });
      presentationsStore.createIndex('updated_at', 'updated_at', { unique: false });
    }

    // Notes store
    if (!db.objectStoreNames.contains(STORES.notes)) {
      const notesStore = db.createObjectStore(STORES.notes, { keyPath: 'id' });
      notesStore.createIndex('sync_status', 'sync_status', { unique: false });
      notesStore.createIndex('updated_at', 'updated_at', { unique: false });
    }

    // Sync queue store
    if (!db.objectStoreNames.contains(STORES.sync_queue)) {
      db.createObjectStore(STORES.sync_queue, { keyPath: 'id', autoIncrement: true });
    }

    // Live sessions store
    if (!db.objectStoreNames.contains('live_sessions')) {
      const liveSessionsStore = db.createObjectStore('live_sessions', { keyPath: 'id' });
      liveSessionsStore.createIndex('updated_at', 'updated_at', { unique: false });
    }

    // Users store for offline authentication
    if (!db.objectStoreNames.contains('users')) {
      const usersStore = db.createObjectStore('users', { keyPath: 'email' });
      usersStore.createIndex('name', 'name', { unique: false });
    }
      };
    });
  }

  async getStore(storeName: string, mode: IDBTransactionMode = 'readonly'): Promise<IDBObjectStore> {
    if (!this.db) {
      await this.init();
    }
    if (!this.db) throw new Error('Database initialization failed');
    const transaction = this.db.transaction([storeName], mode);
    return transaction.objectStore(storeName);
  }

  // Verses
  async saveVerse(verse: Verse): Promise<void> {
    const store = await this.getStore(STORES.verses, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.put(verse);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async saveVerses(verses: Verse[]): Promise<void> {
    const store = await this.getStore(STORES.verses, 'readwrite');
    return new Promise((resolve, reject) => {
      let completed = 0;
      let hasError = false;

      verses.forEach(verse => {
        const request = store.put(verse);
        request.onsuccess = () => {
          if (!hasError) {
            completed++;
            if (completed === verses.length) resolve();
          }
        };
        request.onerror = () => {
          if (!hasError) {
            hasError = true;
            reject(request.error);
          }
        };
      });
    });
  }

  async getVerse(id: string): Promise<Verse | null> {
    const store = await this.getStore(STORES.verses);
    return new Promise((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async searchVerses(query: string): Promise<Verse[]> {
    const store = await this.getStore(STORES.verses);
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const verses: Verse[] = request.result || [];
        const filtered = verses.filter(verse => 
          verse.text.toLowerCase().includes(query.toLowerCase()) ||
          verse.reference.toLowerCase().includes(query.toLowerCase()) ||
          verse.book.toLowerCase().includes(query.toLowerCase())
        );
        resolve(filtered);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getVersesByReference(reference: string): Promise<Verse[]> {
    const store = await this.getStore(STORES.verses);
    const index = store.index('reference');
    return new Promise((resolve, reject) => {
      const request = index.getAll(reference);
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  // Presentations
  async savePresentation(presentation: Presentation): Promise<void> {
    const store = await this.getStore(STORES.presentations, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.put(presentation);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getPresentation(id: string): Promise<Presentation | null> {
    const store = await this.getStore(STORES.presentations);
    return new Promise((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getOfflinePresentations(): Promise<Presentation[]> {
    const store = await this.getStore(STORES.presentations);
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const presentations = request.result || [];
        const offlinePresentations = presentations.filter(p => p.offline_ready === true);
        resolve(offlinePresentations);
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Notes
  async saveNote(note: Note): Promise<void> {
    const store = await this.getStore(STORES.notes, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.put(note);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getNote(id: string): Promise<Note | null> {
    const store = await this.getStore(STORES.notes);
    return new Promise((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getPendingNotes(): Promise<Note[]> {
    const store = await this.getStore(STORES.notes);
    const index = store.index('sync_status');
    return new Promise((resolve, reject) => {
      const request = index.getAll('pending');
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  // Sync Queue
  async addToSyncQueue(item: SyncQueue['notes'][0] | SyncQueue['favorites'][0]): Promise<void> {
    const store = await this.getStore(STORES.sync_queue, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.add(item);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getSyncQueue(): Promise<SyncQueue> {
    const store = await this.getStore(STORES.sync_queue);
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const items = request.result || [];
        const queue: SyncQueue = {
          notes: items.filter(item => 'id' in item && 'action' in item && 'data' in item) as SyncQueue['notes'],
          favorites: items.filter(item => 'reference' in item && 'action' in item) as SyncQueue['favorites']
        };
        resolve(queue);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async clearSyncQueue(): Promise<void> {
    const store = await this.getStore(STORES.sync_queue, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getStorageSize(): Promise<{ verses: number; presentations: number; notes: number }> {
    const versesStore = await this.getStore(STORES.verses);
    const presentationsStore = await this.getStore(STORES.presentations);
    const notesStore = await this.getStore(STORES.notes);

    const [versesCount, presentationsCount, notesCount] = await Promise.all([
      new Promise<number>((resolve) => {
        const request = versesStore.count();
        request.onsuccess = () => resolve(request.result);
      }),
      new Promise<number>((resolve) => {
        const request = presentationsStore.count();
        request.onsuccess = () => resolve(request.result);
      }),
      new Promise<number>((resolve) => {
        const request = notesStore.count();
        request.onsuccess = () => resolve(request.result);
      })
    ]);

    return {
      verses: versesCount,
      presentations: presentationsCount,
      notes: notesCount
    };
  }

  // Users - Offline Authentication
  async saveUser(user: { id: string; name: string; email: string; hashedPassword: string }): Promise<void> {
    const store = await this.getStore('users', 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.put(user);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getUser(email: string): Promise<{ id: string; name: string; email: string; hashedPassword: string } | null> {
    const store = await this.getStore('users');
    return new Promise((resolve, reject) => {
      const request = store.get(email);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async clearAllData(): Promise<void> {
    const stores = [STORES.verses, STORES.presentations, STORES.notes, STORES.sync_queue, 'live_sessions', 'users'];
    
    for (const storeName of stores) {
      const store = await this.getStore(storeName, 'readwrite');
      await new Promise<void>((resolve, reject) => {
        const request = store.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    }
  }
}

export const offlineDB = new OfflineDB();