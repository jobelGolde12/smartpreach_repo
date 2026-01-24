'use client';

import { useState, useEffect } from 'react';
import { offlineDB } from '../lib/offline/indexedDB';
import { Note } from '../lib/offline/types';
import { syncService } from '../lib/offline/sync';
import { useOfflineStatus } from '../hooks/useOfflineStatus';

interface UseNotesReturn {
  notes: Note[];
  loading: boolean;
  error: string | null;
  createNote: (note: Omit<Note, 'id' | 'updated_at'>) => Promise<void>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  syncStatus: { hasPending: boolean; notesCount: number; favoritesCount: number };
  forceSync: () => Promise<void>;
}

export function useNotes(): UseNotesReturn {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState({ hasPending: false, notesCount: 0, favoritesCount: 0 });
  const { isOnline } = useOfflineStatus();

  const loadNotes = async () => {
    try {
      setLoading(true);
      setError(null);

      if (isOnline) {
        // Try to load from server first
        const response = await fetch('/api/notes');
        if (response.ok) {
          const serverNotes = await response.json();
          // Update local cache with server data
          for (const note of serverNotes) {
            const localNote: Note = {
              ...note,
              sync_status: 'synced',
              last_used_at: new Date()
            };
            await offlineDB.saveNote(localNote);
          }
          setNotes(serverNotes);
        } else {
          throw new Error('Failed to load notes from server');
        }
      } else {
        // Load from offline storage
        const allNotes = await offlineDB.getStore('notes').then(store => 
          new Promise<Note[]>((resolve, reject) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => reject(request.error);
          })
        );
        setNotes(allNotes);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notes');
    } finally {
      setLoading(false);
    }
  };

  const createNote = async (noteData: Omit<Note, 'id' | 'updated_at'>) => {
    const newNote: Note = {
      ...noteData,
      id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      updated_at: new Date(),
      sync_status: 'pending'
    };

    try {
      // Save to local storage first
      await offlineDB.saveNote(newNote);
      setNotes(prev => [...prev, newNote]);

      if (isOnline) {
        // Try to sync immediately
        try {
          const response = await fetch('/api/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newNote)
          });

          if (response.ok) {
            const syncedNote = await response.json();
            const updatedNote = { ...syncedNote, sync_status: 'synced' as const };
            await offlineDB.saveNote(updatedNote);
            setNotes(prev => prev.map(n => n.id === newNote.id ? updatedNote : n));
          } else {
            // Add to sync queue if server sync fails
            await syncService.addNoteToSyncQueue(newNote, 'create');
          }
        } catch (err) {
          // Add to sync queue if network fails
          await syncService.addNoteToSyncQueue(newNote, 'create');
        }
      } else {
        // Add to sync queue for when we come back online
        await syncService.addNoteToSyncQueue(newNote, 'create');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create note');
      throw err;
    }
  };

  const updateNote = async (id: string, updates: Partial<Note>) => {
    const existingNote = notes.find(n => n.id === id);
    if (!existingNote) throw new Error('Note not found');

    const updatedNote: Note = {
      ...existingNote,
      ...updates,
      updated_at: new Date(),
      sync_status: 'pending'
    };

    try {
      // Update local storage first
      await offlineDB.saveNote(updatedNote);
      setNotes(prev => prev.map(n => n.id === id ? updatedNote : n));

      if (isOnline) {
        // Try to sync immediately
        try {
          const response = await fetch('/api/notes', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedNote)
          });

          if (response.ok) {
            const syncedNote = await response.json();
            const finalNote = { ...syncedNote, sync_status: 'synced' as const };
            await offlineDB.saveNote(finalNote);
            setNotes(prev => prev.map(n => n.id === id ? finalNote : n));
          } else {
            // Add to sync queue if server sync fails
            await syncService.addNoteToSyncQueue(updatedNote, 'update');
          }
        } catch (err) {
          // Add to sync queue if network fails
          await syncService.addNoteToSyncQueue(updatedNote, 'update');
        }
      } else {
        // Add to sync queue for when we come back online
        await syncService.addNoteToSyncQueue(updatedNote, 'update');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update note');
      throw err;
    }
  };

  const deleteNote = async (id: string) => {
    const existingNote = notes.find(n => n.id === id);
    if (!existingNote) throw new Error('Note not found');

    try {
      // Remove from local storage first
      setNotes(prev => prev.filter(n => n.id !== id));
      
      // Note: We'd need to add a delete method to offlineDB
      // For now, just remove from the UI

      if (isOnline) {
        // Try to sync immediately
        try {
          const response = await fetch('/api/notes', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
          });

          if (!response.ok) {
            // Add to sync queue if server sync fails
            await syncService.addNoteToSyncQueue(existingNote, 'delete');
          }
        } catch (err) {
          // Add to sync queue if network fails
          await syncService.addNoteToSyncQueue(existingNote, 'delete');
        }
      } else {
        // Add to sync queue for when we come back online
        await syncService.addNoteToSyncQueue(existingNote, 'delete');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete note');
      throw err;
    }
  };

  const forceSync = async () => {
    if (!isOnline) return;
    
    try {
      const notesResult = await syncService.syncNotes();
      const favoritesResult = await syncService.syncFavorites();
      
      // Reload notes after sync
      await loadNotes();
      
      // Update sync status
      const status = await syncService.getSyncStatus();
      setSyncStatus(status);
      
      if (notesResult.failed > 0 || favoritesResult.failed > 0) {
        setError(`Sync completed with ${notesResult.failed + favoritesResult.failed} errors`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed');
    }
  };

  // Update sync status periodically
  useEffect(() => {
    const updateSyncStatus = async () => {
      const status = await syncService.getSyncStatus();
      setSyncStatus(status);
    };

    updateSyncStatus();
    const interval = setInterval(updateSyncStatus, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  // Load notes on mount and when online status changes
  useEffect(() => {
    loadNotes();
  }, [isOnline]);

  return {
    notes,
    loading,
    error,
    createNote,
    updateNote,
    deleteNote,
    syncStatus,
    forceSync
  };
}