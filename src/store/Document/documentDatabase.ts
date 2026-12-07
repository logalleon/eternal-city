/**
 * The smallest IndexedDB there is: one database, one object store, one record
 * — the serialized save of the single document a browser tab keeps. It exists
 * only because localStorage tops out at a few megabytes and image `src` is a
 * data URL. Every call opens and closes its own connection, so nothing is
 * held between a save and the next one, and a failure rejects with the
 * browser's own error for the caller to classify.
 */

const DATABASE = "candlelight";
const STORE = "project";
const RECORD = "document";

const open = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    // Throws rather than fails in some private modes, and is simply missing
    // in others; the promise executor turns both into a rejection.
    const request = window.indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(request.error);
  });

const transact = async <T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> => {
  const database = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(STORE, mode);
      const request = run(transaction.objectStore(STORE));
      // Settled on the transaction, not the request: a write is only on disk
      // once it commits, and running out of room surfaces as an abort.
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error ?? request.error);
      transaction.onabort = () => reject(transaction.error ?? request.error);
    });
  } finally {
    database.close();
  }
};

export const readRecord = (): Promise<unknown> =>
  transact("readonly", (store) => store.get(RECORD));

export const writeRecord = async (contents: string): Promise<void> => {
  await transact("readwrite", (store) => store.put(contents, RECORD));
};
