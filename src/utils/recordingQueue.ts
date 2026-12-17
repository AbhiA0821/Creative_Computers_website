export interface QueuedRecordingClip {
  id: string; // `${attemptId}_task_${taskNumber}`
  attemptId: string;
  testId: string;
  startToken: string;
  taskNumber: 1 | 2;
  mimeType: string;
  base64: string;
  durationSeconds: number;
  createdAt: string;
}

const DB_NAME = 'cc_proctored_recordings';
const STORE_NAME = 'pending_clips';
const DB_VERSION = 1;

function openRecordingDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

export async function saveClipToQueue(clip: QueuedRecordingClip): Promise<void> {
  const db = await openRecordingDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(clip);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to cache audio clip'));
  });
  db.close();
}

export async function getClipFromQueue(id: string): Promise<QueuedRecordingClip | null> {
  const db = await openRecordingDb();
  const result = await new Promise<QueuedRecordingClip | null>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve((req.result as QueuedRecordingClip | undefined) ?? null);
    req.onerror = () => reject(req.error || new Error('Failed to read audio clip'));
  });
  db.close();
  return result;
}

export async function removeClipFromQueue(id: string): Promise<void> {
  const db = await openRecordingDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to delete queued audio clip'));
  });
  db.close();
}
