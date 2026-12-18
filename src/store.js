// Private, on-device storage.
//  • Text + settings → localStorage (key below)
//  • Photos          → IndexedDB (compressed JPEG data URLs)
// Nothing is ever sent over the network.
import { useSyncExternalStore } from 'react';
import { DEFAULTS } from './config';

const KEY = 'makkah-to-my-heart.v1';
const DB = 'makkah-to-my-heart';

const blank = () => ({
  v: 1,
  settings: { ...DEFAULTS },
  entries: {},
  dayTitles: {},
  dayDates: {},
  photos: {}, // ownerId → [{ id, caption, inPdf }]
  memories: [], // [{ id, text, photoId, inPdf }]
  lastSection: null,
  savedAt: null,
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const s = JSON.parse(raw);
    const b = blank();
    return { ...b, ...s, settings: { ...b.settings, ...(s.settings || {}) } };
  } catch {
    return blank();
  }
}

let state = load();
let dirty = false;
let timer = null;
const subs = new Set();
const emit = () => subs.forEach((f) => f());

export const getState = () => state;
export const isDirty = () => dirty;

export function useStore(sel = (s) => s) {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => sel(state),
  );
}
let dirtyFlag = { dirty: false };
export function useDirty() {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => dirtyFlag,
  );
}

function persist() {
  clearTimeout(timer);
  timer = null;
  try {
    state = { ...state, savedAt: new Date().toISOString() };
    localStorage.setItem(KEY, JSON.stringify(state));
    dirty = false;
    dirtyFlag = { dirty: false };
    emit();
    return true;
  } catch {
    return false;
  }
}

/** Update state. Text edits autosave after a short pause; others save at once. */
export function update(fn, { debounce = false } = {}) {
  state = fn(state);
  dirty = true;
  dirtyFlag = { dirty: true };
  emit();
  clearTimeout(timer);
  if (debounce) timer = setTimeout(persist, 700);
  else persist();
}

export const saveNow = () => persist();

export const setEntry = (id, text) =>
  update((s) => ({ ...s, entries: { ...s.entries, [id]: text } }), { debounce: true });
export const setSetting = (k, v) =>
  update((s) => ({ ...s, settings: { ...s.settings, [k]: v } }), { debounce: k.endsWith('Name') || k === 'travelDate' });

// Save on tab hide / close so nothing typed is ever lost.
if (typeof window !== 'undefined') {
  const flush = () => dirty && persist();
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
}

// ── Photos (IndexedDB) ──
function db() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction('photos', mode);
    const out = fn(t.objectStore('photos'));
    t.oncomplete = () => res(out?.result);
    t.onerror = () => rej(t.error);
  });
}
export const putPhoto = (id, dataUrl) => tx('readwrite', (s) => s.put(dataUrl, id));
export const getPhoto = (id) => tx('readonly', (s) => s.get(id));
export const delPhoto = (id) => tx('readwrite', (s) => s.delete(id));
export const clearPhotos = () => tx('readwrite', (s) => s.clear());
export async function allPhotos() {
  const d = await db();
  return new Promise((res, rej) => {
    const out = {};
    const t = d.transaction('photos', 'readonly');
    const r = t.objectStore('photos').openCursor();
    r.onsuccess = () => {
      const c = r.result;
      if (c) { out[c.key] = c.value; c.continue(); }
    };
    t.oncomplete = () => res(out);
    t.onerror = () => rej(t.error);
  });
}

/** Resize + compress an image file to a JPEG data URL (max 1400 px). */
export function compressImage(file, max = 1400, q = 0.8) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', q));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('image')); };
    img.src = url;
  });
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export async function addPhoto(owner, file) {
  const data = await compressImage(file);
  const id = 'p_' + uid();
  await putPhoto(id, data);
  update((s) => ({ ...s, photos: { ...s.photos, [owner]: [...(s.photos[owner] || []), { id, caption: '', inPdf: true }] } }));
  return id;
}
export async function removePhoto(owner, id) {
  await delPhoto(id);
  update((s) => ({ ...s, photos: { ...s.photos, [owner]: (s.photos[owner] || []).filter((p) => p.id !== id) } }));
}
export const patchPhoto = (owner, id, patch) =>
  update((s) => ({ ...s, photos: { ...s.photos, [owner]: (s.photos[owner] || []).map((p) => (p.id === id ? { ...p, ...patch } : p)) } }), { debounce: 'caption' in patch });

// ── Backup / delete ──
export async function makeBackup() {
  return JSON.stringify({ app: 'makkah-to-my-heart', exportedAt: new Date().toISOString(), state, photos: await allPhotos() });
}
export async function restoreBackup(text) {
  const b = JSON.parse(text);
  if (b?.app !== 'makkah-to-my-heart' || !b.state) throw new Error('bad');
  await clearPhotos();
  for (const [id, data] of Object.entries(b.photos || {})) await putPhoto(id, data);
  const base = blank();
  state = { ...base, ...b.state, settings: { ...base.settings, ...b.state.settings } };
  persist();
}
export async function deleteWriting() {
  await clearPhotos();
  state = { ...blank(), settings: state.settings };
  persist();
}
export async function deleteEverything() {
  await clearPhotos();
  localStorage.removeItem(KEY);
  state = blank();
  dirty = false;
  emit();
}
