import { offlineDB } from './indexedDB';
import { Note, SyncQueue } from './types';

export class SyncService {
  async addNoteToSyncQueue(note: Note, action: 'create' | 'update' | 'delete'): Promise<void> {
    const syncItem = {
      id: note.id,
      action,
      data: action === 'delete' ? {} : note,
      timestamp: new Date()
    };

    await offlineDB.addToSyncQueue(syncItem);
  }

  async syncNotes(): Promise<{ success: number; failed: number; errors: string[] }> {
    const queue = await offlineDB.getSyncQueue();
    const results = { success: 0, failed: 0, errors: [] as string[] };

    // Sync notes
    for (const noteItem of queue.notes) {
      try {
        const response = await fetch('/api/notes', {
          method: noteItem.action === 'create' ? 'POST' : 
                   noteItem.action === 'update' ? 'PUT' : 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          body: noteItem.action === 'delete' ? 
                JSON.stringify({ id: noteItem.id }) : 
                JSON.stringify(noteItem.data)
        });

        if (response.ok) {
          // Update local note sync status
          if (noteItem.action !== 'delete') {
            const updatedNote: Note = { 
              ...noteItem.data, 
              sync_status: 'synced' as const,
              id: noteItem.id,
              title: noteItem.data.title || '',
              content: noteItem.data.content || '',
              verse_references: noteItem.data.verse_references || [],
              updated_at: noteItem.data.updated_at || new Date()
            };
            await offlineDB.saveNote(updatedNote);
          } else {
            // Remove deleted note from local storage
            // Note: This would need a delete method in offlineDB
          }
          results.success++;
        } else {
          results.failed++;
          results.errors.push(`Failed to sync note ${noteItem.id}: ${response.statusText}`);
        }
      } catch (error) {
        results.failed++;
        results.errors.push(`Error syncing note ${noteItem.id}: ${error}`);
      }
    }

    // Clear synced items from queue
    if (results.success > 0) {
      await offlineDB.clearSyncQueue();
    }

    return results;
  }

  async syncFavorites(): Promise<{ success: number; failed: number; errors: string[] }> {
    const queue = await offlineDB.getSyncQueue();
    const results = { success: 0, failed: 0, errors: [] as string[] };

    // Sync favorites
    for (const favoriteItem of queue.favorites) {
      try {
        const response = await fetch('/api/favorites', {
          method: favoriteItem.action === 'add' ? 'POST' : 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ reference: favoriteItem.reference })
        });

        if (response.ok) {
          results.success++;
        } else {
          results.failed++;
          results.errors.push(`Failed to sync favorite ${favoriteItem.reference}: ${response.statusText}`);
        }
      } catch (error) {
        results.failed++;
        results.errors.push(`Error syncing favorite ${favoriteItem.reference}: ${error}`);
      }
    }

    return results;
  }

  async hasPendingSync(): Promise<boolean> {
    const queue = await offlineDB.getSyncQueue();
    const pendingNotes = await offlineDB.getPendingNotes();
    
    return queue.notes.length > 0 || 
           queue.favorites.length > 0 || 
           pendingNotes.length > 0;
  }

  async getSyncStatus(): Promise<{
    hasPending: boolean;
    notesCount: number;
    favoritesCount: number;
  }> {
    const queue = await offlineDB.getSyncQueue();
    const pendingNotes = await offlineDB.getPendingNotes();

    return {
      hasPending: queue.notes.length > 0 || queue.favorites.length > 0 || pendingNotes.length > 0,
      notesCount: queue.notes.length + pendingNotes.length,
      favoritesCount: queue.favorites.length
    };
  }
}

export const syncService = new SyncService();