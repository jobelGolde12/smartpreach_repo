export interface Verse {
  id: string;
  reference: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
  translation: string;
  last_used_at: Date;
}

export interface Presentation {
  id: string;
  title: string;
  verse_references: string[];
  created_at: Date;
  updated_at: Date;
  offline_ready?: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  verse_references: string[];
  updated_at: Date;
  sync_status: 'pending' | 'synced';
}

export interface OfflineStorage {
  verses: Verse[];
  presentations: Presentation[];
  notes: Note[];
}

export interface SyncQueue {
  notes: {
    id: string;
    action: 'create' | 'update' | 'delete';
    data: Partial<Note>;
    timestamp: Date;
  }[];
  favorites: {
    reference: string;
    action: 'add' | 'remove';
    timestamp: Date;
  }[];
}