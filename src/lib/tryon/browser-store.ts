/**
 * Small on-device store for the try-on demo (browser only, IndexedDB).
 *
 * Two things are kept, and only in the visitor's own browser:
 *  - their photo, when they ask us to remember it, so they do not pick it again;
 *  - finished try-on images, so the same photo + garment shows instantly next time.
 *
 * Nothing here is sent anywhere. Entries expire after KEEP_DAYS.
 */

const DB_NAME = "tryonclick-tryon";
const STORE = "items";
const PERSON_KEY = "person";
const RESULT_PREFIX = "result:";
const REMEMBER_FLAG = "tryonclick.rememberPhoto";

export const KEEP_DAYS = 7;
const KEEP_MS = KEEP_DAYS * 24 * 60 * 60 * 1000;
const MAX_RESULTS = 12;

interface Entry {
  blob: Blob;
  savedAt: number;
  seconds?: number;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("no indexedDB"));
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("indexedDB failed"));
  });
}

async function withStore<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const request = work(db.transaction(STORE, mode).objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error("indexedDB failed"));
    });
  } finally {
    db.close();
  }
}

function fresh(entry: Entry | undefined): entry is Entry {
  return Boolean(entry && entry.blob instanceof Blob && Date.now() - entry.savedAt < KEEP_MS);
}

/** Every function below fails soft: private browsing or a full disk must never break the demo. */
async function safely<T>(work: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await work();
  } catch {
    return fallback;
  }
}

/** On unless the shopper unticked it: the photo is only kept in this browser, never on our servers. */
export function rememberPhotoEnabled(): boolean {
  try {
    return localStorage.getItem(REMEMBER_FLAG) !== "0";
  } catch {
    return false;
  }
}

export function setRememberPhoto(enabled: boolean): void {
  try {
    localStorage.setItem(REMEMBER_FLAG, enabled ? "1" : "0");
  } catch {
    /* storage blocked: the choice simply does not persist */
  }
}

export function savePersonPhoto(blob: Blob): Promise<void> {
  return safely(async () => {
    await withStore("readwrite", (store) => store.put({ blob, savedAt: Date.now() } satisfies Entry, PERSON_KEY));
  }, undefined);
}

export function loadPersonPhoto(): Promise<Blob | null> {
  return safely(async () => {
    const entry = await withStore<Entry | undefined>("readonly", (store) => store.get(PERSON_KEY));
    if (fresh(entry)) return entry.blob;
    if (entry) await withStore("readwrite", (store) => store.delete(PERSON_KEY));
    return null;
  }, null);
}

export function forgetPersonPhoto(): Promise<void> {
  return safely(async () => {
    await withStore("readwrite", (store) => store.delete(PERSON_KEY));
  }, undefined);
}

/** A stable key for "this photo + this garment + these options". Null when hashing is unavailable. */
export async function tryOnKey(person: Blob, garment: Blob, options: string): Promise<string | null> {
  return safely(async () => {
    const [a, b] = await Promise.all([person.arrayBuffer(), garment.arrayBuffer()]);
    const tail = new TextEncoder().encode(`|${a.byteLength}|${options}`);
    const joined = new Uint8Array(a.byteLength + b.byteLength + tail.byteLength);
    joined.set(new Uint8Array(a), 0);
    joined.set(new Uint8Array(b), a.byteLength);
    joined.set(tail, a.byteLength + b.byteLength);
    const digest = await crypto.subtle.digest("SHA-256", joined);
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }, null);
}

export function loadResult(key: string): Promise<{ blob: Blob; seconds?: number } | null> {
  return safely(async () => {
    const entry = await withStore<Entry | undefined>("readonly", (store) => store.get(RESULT_PREFIX + key));
    return fresh(entry) ? { blob: entry.blob, seconds: entry.seconds } : null;
  }, null);
}

export function saveResult(key: string, blob: Blob, seconds?: number): Promise<void> {
  return safely(async () => {
    await withStore("readwrite", (store) => store.put({ blob, savedAt: Date.now(), seconds } satisfies Entry, RESULT_PREFIX + key));
    await pruneResults();
  }, undefined);
}

/** Drop expired results and keep only the newest MAX_RESULTS. */
async function pruneResults(): Promise<void> {
  const db = await openDb();
  try {
    const found = await new Promise<{ key: string; savedAt: number }[]>((resolve, reject) => {
      const rows: { key: string; savedAt: number }[] = [];
      const cursor = db.transaction(STORE, "readonly").objectStore(STORE).openCursor();
      cursor.onsuccess = () => {
        const at = cursor.result;
        if (!at) return resolve(rows);
        if (typeof at.key === "string" && at.key.startsWith(RESULT_PREFIX)) {
          rows.push({ key: at.key, savedAt: Number((at.value as Entry | undefined)?.savedAt) || 0 });
        }
        at.continue();
      };
      cursor.onerror = () => reject(cursor.error ?? new Error("indexedDB failed"));
    });
    found.sort((x, y) => y.savedAt - x.savedAt);
    const remove = found.filter((row, index) => index >= MAX_RESULTS || Date.now() - row.savedAt >= KEEP_MS);
    if (remove.length === 0) return;
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      for (const row of remove) tx.objectStore(STORE).delete(row.key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("indexedDB failed"));
    });
  } finally {
    db.close();
  }
}

/** Remove everything this page has stored on the device. */
export function forgetEverything(): Promise<void> {
  return safely(async () => {
    await withStore("readwrite", (store) => store.clear());
  }, undefined);
}
