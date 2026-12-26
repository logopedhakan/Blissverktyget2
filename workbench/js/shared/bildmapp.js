/* bildmapp.js — the folder on the computer whose pictures show under Bilder (Håkan, 2026-12-26).
   Chosen in Inställningar → Bilder or in Bildspel; the choice is one and the same. Chrome and Edge
   (File System Access API) give a handle to the folder, which is kept in IndexedDB. */
'use strict';
/** Bildspel's little store on this computer: fn gets the object store, the answer is its request's result. */
function wbIdb(mode, fn) {
  return new Promise((res, rej) => {
    const rq = indexedDB.open('wb-bildspel', 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('kv');
    rq.onsuccess = () => {
      const db = rq.result, tx = db.transaction('kv', mode);
      const r = fn(tx.objectStore('kv'));
      tx.oncomplete = () => { db.close(); res(r && r.result); };
      tx.onerror = tx.onabort = () => { db.close(); rej(tx.error); };
    };
    rq.onerror = () => rej(rq.error);
  });
}
const wbPicDir = {
  can: 'showDirectoryPicker' in window,
  EXT: /\.(png|jpe?g|gif|webp|bmp|svg)$/i,
  get: () => wbIdb('readonly', st => st.get('imgDir')),
  put: (h) => wbIdb('readwrite', st => st.put(h, 'imgDir')),
  forget: () => wbIdb('readwrite', st => st.delete('imgDir')),
  /** The browser's own window for choosing a folder; it starts in the one there is. */
  pick: (from) => window.showDirectoryPicker({ mode: 'read', startIn: from || 'pictures' }),
  /** May the folder be read? ask: put the question too (needs a click or a key press just before). */
  async allowed(h, ask) {
    if (await h.queryPermission({ mode: 'read' }) === 'granted') return true;
    return !!ask && await h.requestPermission({ mode: 'read' }) === 'granted';
  },
  /** The folder's pictures by name, in number order. */
  async files(h, lang) {
    const l = [];
    for await (const f of h.values()) if (f.kind === 'file' && this.EXT.test(f.name)) l.push(f);
    return l.sort((a, b) => a.name.localeCompare(b.name, lang, { numeric: true }));
  },
};
