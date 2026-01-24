import { offlineDB } from './indexedDB';
import { Verse } from './types';

export interface SearchResult {
  verses: Verse[];
  isOffline: boolean;
  totalResults: number;
}

export class VerseSearchService {
  async searchVerses(query: string): Promise<SearchResult> {
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    
    if (isOnline) {
      try {
        // Try online search first
        const response = await fetch(`/api/verses?q=${encodeURIComponent(query)}`);
        if (response.ok) {
          const data = await response.json();
          
          // Cache results for offline use
          if (data.verses && Array.isArray(data.verses)) {
            const versesToCache = data.verses.map((verse: any) => ({
              ...verse,
              id: `${verse.book}-${verse.chapter}-${verse.verse}-${verse.translation || 'KJV'}`,
              last_used_at: new Date()
            }));
            
            await offlineDB.saveVerses(versesToCache);
          }
          
          return {
            verses: data.verses || [],
            isOffline: false,
            totalResults: data.total || data.verses?.length || 0
          };
        }
      } catch (error) {
        console.log('Online search failed, falling back to offline:', error);
      }
    }
    
    // Fallback to offline search
    try {
      const verses = await offlineDB.searchVerses(query);
      return {
        verses,
        isOffline: true,
        totalResults: verses.length
      };
    } catch (error) {
      console.error('Offline search failed:', error);
      return {
        verses: [],
        isOffline: true,
        totalResults: 0
      };
    }
  }

  async getVerseByReference(reference: string): Promise<Verse | null> {
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    
    if (isOnline) {
      try {
        const response = await fetch(`/api/verses?reference=${encodeURIComponent(reference)}`);
        if (response.ok) {
          const data = await response.json();
          if (data.verse) {
            const verse = {
              ...data.verse,
              id: `${data.verse.book}-${data.verse.chapter}-${data.verse.verse}-${data.verse.translation || 'KJV'}`,
              last_used_at: new Date()
            };
            
            await offlineDB.saveVerse(verse);
            return verse;
          }
        }
      } catch (error) {
        console.log('Online verse fetch failed, falling back to offline:', error);
      }
    }
    
    try {
      const verses = await offlineDB.getVersesByReference(reference);
      return verses[0] || null;
    } catch (error) {
      console.error('Offline verse fetch failed:', error);
      return null;
    }
  }

  async preloadPresentationVerses(verseReferences: string[]): Promise<void> {
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    if (!isOnline) return;

    for (const reference of verseReferences) {
      try {
        const response = await fetch(`/api/verses?reference=${encodeURIComponent(reference)}`);
        if (response.ok) {
          const data = await response.json();
          if (data.verse) {
            const verse = {
              ...data.verse,
              id: `${data.verse.book}-${data.verse.chapter}-${data.verse.verse}-${data.verse.translation || 'KJV'}`,
              last_used_at: new Date()
            };
            
            await offlineDB.saveVerse(verse);
          }
        }
      } catch (error) {
        console.warn(`Failed to preload verse ${reference}:`, error);
      }
    }
  }
}

export const verseSearchService = new VerseSearchService();