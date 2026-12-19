// Turns the journal content (+ optionally the student's writing) into a flat
// list of "atoms" that the paginator packs into A5 pages.
import { SECTIONS, LINES, TITLE } from '../content';

export const fill = (s, st) =>
  s
    .replaceAll('{teacher}', st.settings.teacherName || '')
    .replaceAll('{academy}', st.settings.academyName || '');

const has = (v) => typeof v === 'string' && v.trim().length > 0;

export function sectionHasWriting(sec, st) {
  if ((sec.fields || []).some((f) => has(st.entries[f.id]))) return true;
  if ((st.photos[sec.id] || []).length) return true;
  if (sec.id === 'memories' && st.memories.some((m) => has(m.text) || m.photoId)) return true;
  if (sec.kind === 'day' && (has(st.dayTitles[sec.id]) || has(st.dayDates[sec.id]))) return true;
  return false;
}

/**
 * mode: 'blank' | 'full' | 'reflections' | 'days'
 * photos: { [photoId]: dataUrl } — only needed when includePhotos
 */
export function buildAtoms(st, { mode = 'blank', lang = 'ar', photos = {}, includePhotos = true, pad4 = false } = {}) {
  const A = [];
  const blank = mode === 'blank';
  const onlyFilled = mode === 'reflections' || mode === 'days';
  const entry = (id) => (blank ? '' : st.entries[id] || '');

  A.push({ t: 'page', kind: 'cover', blank });

  for (const sec of SECTIONS) {
    if (mode === 'reflections' && (sec.kind === 'day' || sec.id === 'memories')) continue;
    if (mode === 'days' && !(sec.kind === 'day' || sec.id === 'memories')) continue;
    if (onlyFilled && !sec.letter && !sectionHasWriting(sec, st)) continue;
    if (onlyFilled && sec.letter) continue;

    if (sec.letter) {
      A.push({ t: 'page', kind: 'letter', section: sec.id });
      continue;
    }

    const head = { t: 'head', section: sec.id, breakBefore: true, keepWithNext: true };
    if (sec.kind === 'day') {
      head.dayTitle = blank ? '' : st.dayTitles[sec.id] || '';
      head.dayDate = blank ? '' : st.dayDates[sec.id] || '';
    }
    A.push(head);

    if (sec.kind === 'kaaba') A.push({ t: 'art', keepWithNext: true });
    if (!onlyFilled) {
      if (sec.subtitle) A.push({ t: 'subtitle', text: sec.subtitle });
      for (const p of sec.intro || []) A.push({ t: 'text', text: p, ref: sec.intro.length === 1 ? sec.introRef : null });
      if (sec.verse) A.push({ t: 'verse', v: sec.verse });
      if (sec.hadith) A.push({ t: 'hadith', v: sec.hadith, small: true });
      if (sec.hadithMain) A.push({ t: 'hadith', v: sec.hadithMain });
      if (sec.reflection) A.push({ t: 'text', text: sec.reflection, cls: 'prose-reflect' });
      if (sec.message) A.push({ t: 'message', text: sec.message });
      if (sec.tip) A.push({ t: 'tip', text: sec.tip });
      if (sec.kind === 'day' && sec.day === 1) A.push({ t: 'note', key: 'dayFlexible' });
    }

    for (const f of sec.fields || []) {
      const val = entry(f.id);
      if (onlyFilled && !has(val)) continue;
      if (f.size === 'line') {
        let v = val;
        if (f.name) v = st.settings.studentName || val;
        if (f.travelDate) v = val || st.settings.travelDate || '';
        A.push({ t: 'line1', label: f.label, value: blank && !f.name && !f.travelDate ? '' : v });
        continue;
      }
      // day: everything from "best" onwards starts on a fresh page (page 2 of the day)
      const fresh = sec.kind === 'day' && f.id.endsWith('.best');
      A.push({ t: 'label', label: f.label, keepWithNext: true, breakBefore: fresh && blank, small: f.small, open: f.open });
      if (has(val)) {
        A.push({ t: 'ink', text: val.trim() });
      } else if (f.size === 'list3') {
        A.push({ t: 'list', n: 3 });
      } else {
        A.push({ t: 'lines', n: LINES[f.size] || 4, grow: true });
      }
    }

    if (sec.reminder && !onlyFilled) A.push({ t: 'reminder', text: sec.reminder });

    // photos attached to this section (days / kaaba / memories)
    const ph = (st.photos[sec.id] || []).filter((p) => p.inPdf && photos[p.id]);
    if (!blank && includePhotos) for (const p of ph) A.push({ t: 'photo', src: photos[p.id], caption: p.caption });

    if (sec.id === 'memories') {
      if (blank || (!onlyFilled && !st.memories.length)) {
        A.push({ t: 'photoFrame' });
        A.push({ t: 'label', label: { ar: 'تحت الصورة...', en: 'Beneath the photo...' }, keepWithNext: true });
        A.push({ t: 'lines', n: 4, grow: true });
      }
      if (!blank) {
        for (const m of st.memories.filter((m) => m.inPdf !== false && (has(m.text) || m.photoId))) {
          if (has(m.text)) A.push({ t: 'ink', text: m.text.trim(), memory: true, keepWithNext: !!(includePhotos && m.photoId && photos[m.photoId]) });
          if (includePhotos && m.photoId && photos[m.photoId]) A.push({ t: 'photo', src: photos[m.photoId] });
        }
      }
    }
  }

  A.push({ t: 'page', kind: 'back', pad4 });
  return A;
}

export const nameOrBlank = (st) => (st.settings.studentName || '').trim();
export { TITLE };
