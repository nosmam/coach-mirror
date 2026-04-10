import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { CoachingSession } from '@/types';

interface CoachMirrorDB extends DBSchema {
  sessions: {
    key: string;
    value: CoachingSession;
    indexes: { 'by-date': string };
  };
}

let dbPromise: Promise<IDBPDatabase<CoachMirrorDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<CoachMirrorDB>('coach-mirror', 1, {
      upgrade(db) {
        const store = db.createObjectStore('sessions', { keyPath: 'id' });
        store.createIndex('by-date', 'date');
      },
    });
  }
  return dbPromise;
}

export async function getAllSessions(): Promise<CoachingSession[]> {
  const db = await getDB();
  const sessions = await db.getAll('sessions');
  return sessions.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export async function getSession(id: string): Promise<CoachingSession | undefined> {
  const db = await getDB();
  return db.get('sessions', id);
}

export async function saveSession(session: CoachingSession): Promise<void> {
  const db = await getDB();
  await db.put('sessions', session);
}

export async function deleteSession(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('sessions', id);
}
