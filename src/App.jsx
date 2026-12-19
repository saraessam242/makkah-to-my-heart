import { useEffect, useMemo, useRef, useState } from 'react';
import logo from './assets/logo.png';
import { SECTIONS, SECTION_BY_ID, STAGES, TITLE } from './content';
import { tr } from './ui';
import {
  useStore, useDirty, getState, update, setEntry, setSetting, saveNow, addPhoto, removePhoto, patchPhoto, getPhoto,
  allPhotos, makeBackup, restoreBackup, deleteWriting, deleteEverything, uid, compressImage, putPhoto, delPhoto,
  encodeStudentLink, isStudentMode, linkStatus,
} from './store';
import { COURSE_URL } from './config';
import { play } from './sound';
import { KaabaScene, Rule, ArchMark, patternUrl } from './art';
import { Book, Letter, BASE, fontsReady } from './book/Book';
import { buildAtoms, sectionHasWriting } from './book/atoms';
import { EnvelopeSet } from './book/Envelope';
import { pagesToPdf, downloadBlob } from './export';

// ───────── tiny hash router ─────────
function useRoute() {
  const get = () => {
    const h = window.location.hash.replace(/^#/, '') || '/';
    const [path, q = ''] = h.split('?');
    return { path, q: Object.fromEntries(new URLSearchParams(q)) };
  };
  const [r, setR] = useState(get);
  useEffect(() => {
    const f = () => setR(get());
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return r;
}
const go = (p) => { window.location.hash = p; };

const ORDER = SECTIONS.map((s) => s.id);
// File names stay ASCII: some browsers silently rename non-Latin download names.
const safeName = (n) => { const a = (n || '').normalize('NFKD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase(); return a ? a + '-' : ''; };
const WRITABLE = SECTIONS.filter((s) => s.fields || s.id === 'memories');
const secTitle = (s, lang) => (s.appTitle || s.title)[lang];

// ───────── App ─────────
// First screen: a student link opens on the cover; the plain link opens on Settings (for the teacher).
let firstRoute = true;
function initialRedirect() {
  if (!firstRoute) return;
  firstRoute = false;
  const h = window.location.hash.replace(/^#/, '').split('?')[0] || '/';
  if (h !== '/') return;
  if (linkStatus === 'applied' || isStudentMode()) return;
  go('/settings');
}

export default function App() {
  initialRedirect();
  const { path, q } = useRoute();
  const st = useStore();
  const lang = st.settings.lang;

  useEffect(() => {
    if (path.startsWith('/print') || path.startsWith('/envelope')) return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = lang === 'ar' ? 'من مكة إلى قلبي · My Umrah Journal' : 'From Makkah to My Heart · My Umrah Journal';
  }, [lang, path]);

  if (path.startsWith('/print')) return <PrintView q={q} st={st} />;
  if (path.startsWith('/envelope')) return <EnvelopeView st={q.name !== undefined ? { ...st, settings: { ...st.settings, studentName: q.name } } : st} />;

  let screen;
  if (path.startsWith('/s/')) {
    const id = path.slice(3);
    screen = SECTION_BY_ID[id] ? <SectionScreen key={id} sec={SECTION_BY_ID[id]} st={st} lang={lang} /> : <Home st={st} lang={lang} />;
  } else if (path === '/settings') screen = <Settings st={st} lang={lang} />;
  else if (path === '/privacy') screen = <Privacy st={st} lang={lang} />;
  else if (path === '/export') screen = <ExportScreen st={st} lang={lang} />;
  else screen = <Home st={st} lang={lang} />;

  const isHome = !(path.startsWith('/s/') || ['/settings', '/privacy', '/export'].includes(path));
  return (
    <div className={`app lang-${lang}`} dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
      <TopBar st={st} lang={lang} path={path} isHome={isHome} />
      <main className="screen" key={path}>{screen}</main>
      <Toaster />
    </div>
  );
}

// ───────── Toasts ─────────
let toastFn = () => {};
export const toast = (msg) => toastFn(msg);
function Toaster() {
  const [m, setM] = useState(null);
  useEffect(() => {
    let t;
    toastFn = (msg) => { setM(msg); clearTimeout(t); t = setTimeout(() => setM(null), 2200); };
  }, []);
  return <div className={'toast' + (m ? ' show' : '')} role="status" aria-live="polite">{m}</div>;
}

// ───────── Top bar ─────────
function TopBar({ st, lang, path, isHome }) {
  const [open, setOpen] = useState(false);
  const { dirty } = useDirty();
  const toggleLang = () => setSetting('lang', lang === 'ar' ? 'en' : 'ar');
  const toggleSound = () => {
    const on = !st.settings.sound;
    setSetting('sound', on);
    if (on) play('save', true);
  };
  return (
    <>
      <header className={'topbar' + (isHome ? ' on-home' : '')}>
        <button className="icon-btn" onClick={() => setOpen(true)} aria-label={tr('menu', lang)} data-testid="menu">
          <svg width="22" height="22" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
        </button>
        <button className="brand" onClick={() => go('/')}>
          <span className="brand-ar">من مكة إلى قلبي</span>
          <span className="brand-en">My Umrah Journal</span>
        </button>
        <div className="top-actions">
          {!isHome && (
            <span className={'save-pill' + (dirty ? ' busy' : '')} data-testid="save-status" aria-label={tr('savedLong', lang)} title={st.savedAt ? tr('lastSaved', lang, { time: new Date(st.savedAt).toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) }) : ''}>
              <span className="dot" />{dirty ? tr('saving', lang) : tr('saved', lang)}
            </span>
          )}
          {isStudentMode() && (
            <button className="icon-btn gear" onClick={() => go('/settings')} aria-label={tr('settings', lang)} title={tr('settings', lang)} data-testid="settings-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
            </button>
          )}
          <button className="icon-btn" onClick={toggleSound} aria-pressed={st.settings.sound} aria-label={st.settings.sound ? tr('soundOn', lang) : tr('soundOff', lang)} title={st.settings.sound ? tr('soundOn', lang) : tr('soundOff', lang)} data-testid="sound-toggle">
            {st.settings.sound ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M17 9.5l5 5M22 9.5l-5 5" /></svg>
            )}
          </button>
          <button className="lang-btn" onClick={toggleLang} aria-label={tr('langLabel', lang)} data-testid="lang-toggle">
            <span className={lang === 'ar' ? 'on' : ''}>ع</span><span className={lang === 'en' ? 'on' : ''}>EN</span>
          </button>
        </div>
      </header>
      {open && <Drawer st={st} lang={lang} path={path} onClose={() => setOpen(false)} />}
    </>
  );
}

function Drawer({ st, lang, path, onClose }) {
  const nav = (p) => { onClose(); if (('#' + p) !== window.location.hash) play('page'); go(p); };
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const stages = ['before', 'during', 'after'];
  return (
    <div className="drawer-wrap" onClick={onClose}>
      <nav className="drawer" onClick={(e) => e.stopPropagation()} aria-label={tr('menu', lang)}>
        <div className="drawer-head">
          <b>{tr('menu', lang)}</b>
          <button className="icon-btn" onClick={onClose} aria-label={tr('close', lang)}>✕</button>
        </div>
        <button className={'nav-item' + (path === '/' ? ' cur' : '')} onClick={() => nav('/')}>{tr('home', lang)}</button>
        {stages.map((sg) => (
          <div key={sg} className="nav-group">
            <div className="nav-stage">{STAGES[sg][lang]}</div>
            {SECTIONS.filter((s) => s.stage === sg).map((s) => (
              <button key={s.id} className={'nav-item' + (path === '/s/' + s.id ? ' cur' : '')} onClick={() => nav('/s/' + s.id)} data-testid={'nav-' + s.id}>
                <span>{s.kind === 'day' ? `${tr('day', lang, { n: s.day })} · ` : ''}{s.kind === 'day' && st.dayTitles[s.id] ? st.dayTitles[s.id] : secTitle(s, lang)}</span>
                {sectionHasWriting(s, st) && <span className="written" aria-label="✓">✓</span>}
              </button>
            ))}
          </div>
        ))}
        <div className="nav-group">
          <div className="nav-stage">{tr('extras', lang)}</div>
          {!isStudentMode() && <button className="nav-item" onClick={() => nav('/settings')} data-testid="nav-settings">{tr('settings', lang)}</button>}
          <button className="nav-item" onClick={() => nav('/export')} data-testid="nav-export">{tr('exportPdf', lang)}</button>
          <button className="nav-item" onClick={() => nav('/privacy')} data-testid="nav-privacy">{tr('privacy', lang)}</button>
          <a className="nav-item" href={COURSE_URL} data-testid="nav-course">{tr('backToCourse', lang)}</a>
        </div>
      </nav>
    </div>
  );
}

// ───────── Home / cover ─────────
function Home({ st, lang }) {
  const name = st.settings.studentName.trim();
  const begin = () => {
    play('open');
    go('/s/' + (st.lastSection || 'dedication'));
  };
  return (
    <div className="home" style={{ backgroundImage: patternUrl('#b8924a', 0.1) }}>
      <div className="home-card">
        <img className="home-logo" src={logo} alt={st.settings.academyName} />
        <div className="home-art"><KaabaScene id="home" className="art-svg" label={lang === 'ar' ? 'الكعبة المشرفة' : 'The Kaaba'} /></div>
        <h1 className="home-title">{TITLE.ar}</h1>
        <div className="home-en">{TITLE.journal.en}</div>
        <div className="home-sub">{TITLE.sub.ar}{lang === 'en' && <span className="home-sub-en">{TITLE.sub.en}</span>}</div>
        {name && (
          <div className="home-ded" data-testid="home-name">
            <span>{TITLE.dedication.ar}</span>
            <b className="gold-name">{name}</b>
          </div>
        )}
        <div className="home-from">
          <div className="home-teacher">{st.settings.teacherName}</div>
          <div className="home-academy">{st.settings.academyName}</div>
        </div>
        <button className="begin" onClick={begin} data-testid="begin">
          <span className="b-main">{tr('begin', lang)}</span>
          <span className="b-sub">{tr('beginSub', lang)}</span>
        </button>
        <p className="home-note">{tr('footerNote', lang)}</p>
        <a className="ghost-btn course-btn" href={COURSE_URL} data-testid="back-to-course">{lang === 'ar' ? '→ ' : '← '}{tr('backToCourse', lang)}</a>
      </div>
    </div>
  );
}

// ───────── Writing field ─────────
function Field({ f, st, lang }) {
  const ref = useRef(null);
  const val = st.entries[f.id] || '';
  const resize = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(el.scrollHeight + 2, 0) + 'px';
  };
  useEffect(resize, [val, lang]);
  const rows = { s: 3, m: 4, d4: 4, l: 6, day: 7, xl: 9, list3: 4, line: 1 }[f.size] || 4;
  if (f.size === 'line') {
    const v = f.name ? st.settings.studentName : f.travelDate ? (val || st.settings.travelDate) : val;
    return (
      <label className="field line">
        <span className="f-label">{f.label[lang]}</span>
        <input
          dir="auto" value={v} type={f.travelDate ? 'text' : 'text'}
          onChange={(e) => (f.name ? setSetting('studentName', e.target.value) : setEntry(f.id, e.target.value))}
          placeholder={tr('writeHere', lang)} data-field={f.id}
        />
      </label>
    );
  }
  return (
    <label className={'field' + (f.open ? ' open' : '')}>
      <span className="f-label">{f.label[lang]}</span>
      <textarea
        ref={ref} dir="auto" rows={rows} value={val} data-field={f.id}
        placeholder={f.size === 'list3' ? (lang === 'ar' ? '١.\n٢.\n٣.' : '1.\n2.\n3.') : tr('writeHere', lang)}
        onChange={(e) => { setEntry(f.id, e.target.value); resize(); }}
      />
    </label>
  );
}

// ───────── Photos ─────────
function usePhoto(id) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let live = true;
    if (id) getPhoto(id).then((d) => live && setSrc(d || null));
    return () => { live = false; };
  }, [id]);
  return src;
}
function PhotoThumb({ owner, p, lang }) {
  const src = usePhoto(p.id);
  return (
    <figure className="thumb">
      {src ? <img src={src} alt="" /> : <div className="thumb-ph" />}
      <input dir="auto" className="caption" placeholder={tr('caption', lang)} value={p.caption} onChange={(e) => patchPhoto(owner, p.id, { caption: e.target.value })} />
      <div className="thumb-row">
        <label className="chk"><input type="checkbox" checked={p.inPdf} onChange={(e) => patchPhoto(owner, p.id, { inPdf: e.target.checked })} /> {tr('inPdf', lang)}</label>
        <button className="text-btn danger" onClick={() => removePhoto(owner, p.id)}>{tr('removePhoto', lang)}</button>
      </div>
    </figure>
  );
}
function Photos({ owner, st, lang }) {
  const inp = useRef(null);
  const list = st.photos[owner] || [];
  const onFiles = async (e) => {
    for (const f of e.target.files) {
      try { await addPhoto(owner, f); } catch { /* unreadable image */ }
    }
    e.target.value = '';
    toast(tr('savedToast', lang));
  };
  return (
    <section className="photos">
      <div className="ph-head"><b>{tr('photos', lang)}</b><span>{tr('photoNote', lang)}</span></div>
      <div className="thumbs">
        {list.map((p) => <PhotoThumb key={p.id} owner={owner} p={p} lang={lang} />)}
      </div>
      <input ref={inp} type="file" accept="image/*" multiple hidden onChange={onFiles} data-testid={'photo-input-' + owner} />
      <button className="ghost-btn" onClick={() => inp.current.click()}>＋ {tr('addPhoto', lang)}</button>
    </section>
  );
}

// ───────── Memories list ─────────
function MemoryCard({ m, lang }) {
  const src = usePhoto(m.photoId);
  const inp = useRef(null);
  const patch = (p, debounce) => update((s) => ({ ...s, memories: s.memories.map((x) => (x.id === m.id ? { ...x, ...p } : x)) }), { debounce });
  const setPhoto = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const data = await compressImage(f);
    const id = 'p_' + uid();
    await putPhoto(id, data);
    if (m.photoId) await delPhoto(m.photoId);
    patch({ photoId: id });
  };
  const del = async () => {
    if (!window.confirm(tr('confirmDeleteMemory', lang))) return;
    if (m.photoId) await delPhoto(m.photoId);
    update((s) => ({ ...s, memories: s.memories.filter((x) => x.id !== m.id) }));
  };
  return (
    <div className="memory-card">
      {src && <img className="mem-img" src={src} alt="" />}
      <textarea dir="auto" rows={3} value={m.text} placeholder={tr('memoryPlaceholder', lang)} onChange={(e) => patch({ text: e.target.value }, true)} data-testid="memory-text" />
      <div className="thumb-row">
        <input ref={inp} type="file" accept="image/*" hidden onChange={setPhoto} />
        <button className="text-btn" onClick={() => inp.current.click()}>{src ? '↺ ' : '＋ '}{tr('addPhoto', lang)}</button>
        <label className="chk"><input type="checkbox" checked={m.inPdf !== false} onChange={(e) => patch({ inPdf: e.target.checked })} /> {tr('inPdf', lang)}</label>
        <button className="text-btn danger" onClick={del}>{tr('deleteMemory', lang)}</button>
      </div>
    </div>
  );
}
function MemoryList({ st, lang }) {
  const add = () => update((s) => ({ ...s, memories: [...s.memories, { id: uid(), text: '', photoId: null, inPdf: true }] }));
  return (
    <section className="memories">
      <h3 className="block-title">{tr('memoryList', lang)}</h3>
      <p className="hint">{tr('memoryListHint', lang)}</p>
      {st.memories.map((m) => <MemoryCard key={m.id} m={m} lang={lang} />)}
      <button className="ghost-btn" onClick={add} data-testid="add-memory">＋ {tr('addMemory', lang)}</button>
    </section>
  );
}

// ───────── Scripture boxes (app) ─────────
function Scripture({ v, kind, lang }) {
  return (
    <figure className={'scripture-app ' + kind}>
      <div className="sc-k">{kind === 'verse' ? (lang === 'ar' ? 'قال الله تعالى' : 'Allah says') : (lang === 'ar' ? 'قال رسول الله ﷺ' : 'The Prophet ﷺ said')}</div>
      <blockquote dir="rtl" lang="ar" className={kind === 'verse' ? 'q' : 'h'}>{v.ar}</blockquote>
      {lang === 'en' && <div className="tr">{v.en}</div>}
      <figcaption>{v.ref[lang]}{lang === 'en' && v.note?.en ? ` · ${v.note.en}` : ''}</figcaption>
    </figure>
  );
}
const Para = ({ text }) => <p className="para">{text.split('\n').map((l, i, a) => <span key={i}>{l}{i < a.length - 1 && <br />}</span>)}</p>;

// ───────── Section screen ─────────
function SectionScreen({ sec, st, lang }) {
  const i = ORDER.indexOf(sec.id);
  const prev = SECTIONS[i - 1];
  const next = SECTIONS[i + 1];
  const o = lang === 'ar' ? 'en' : 'ar';
  const written = WRITABLE.filter((s) => sectionHasWriting(s, st)).length;
  const wasComplete = useRef(null);

  useEffect(() => {
    if (getState().lastSection !== sec.id) update((s) => ({ ...s, lastSection: sec.id }));
    window.scrollTo(0, 0);
  }, [sec.id]);

  // a very soft sound the first time every prompt of this section has writing
  const complete = (sec.fields || []).length > 0 && sec.fields.every((f) => (f.name ? st.settings.studentName : st.entries[f.id] || '').trim());
  useEffect(() => {
    if (wasComplete.current === false && complete) play('complete');
    wasComplete.current = complete;
  }, [complete]);

  const nav = (s) => { play('page'); go(s ? '/s/' + s.id : '/'); };
  const manualSave = () => { saveNow(); play('save'); toast(tr('savedToast', lang)); };

  return (
    <article className={'section kind-' + (sec.kind || 'reflect')}>
      <div className="progress" aria-label={tr('sectionOf', lang, { i: i + 1, n: SECTIONS.length })}>
        <div className="bar"><span style={{ width: `${((i + 1) / SECTIONS.length) * 100}%` }} /></div>
        <div className="progress-t">
          <span data-testid="progress">{tr('sectionOf', lang, { i: i + 1, n: SECTIONS.length })}</span>
          <span>{tr('writtenIn', lang, { i: written, n: WRITABLE.length })}</span>
        </div>
      </div>

      <header className="s-head">
        <ArchMark size={20} className="s-mark" />
        <div className="s-eyebrow">{sec.kind === 'day' ? `${tr('day', lang, { n: sec.day })} · ` : ''}{STAGES[sec.stage][lang]}</div>
        <h1 className="s-title">{sec.kind === 'day' && st.dayTitles[sec.id] ? st.dayTitles[sec.id] : secTitle(sec, lang)}</h1>
        <div className="s-sub" dir={o === 'ar' ? 'rtl' : 'ltr'}>{secTitle(sec, o)}</div>
        <Rule width={140} className="gold" />
      </header>

      {sec.letter && (
        <div className="letter-app">
          <div className="book" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
            <div className={`lang-${lang} letter-wrap`}><Letter section={sec.id} st={st} lang={lang} /></div>
          </div>
          {!st.settings.studentName && <button className="text-btn" onClick={() => go('/settings')}>{tr('noName', lang)}</button>}
        </div>
      )}

      {sec.kind === 'day' && (
        <div className="day-edit">
          <label className="field line">
            <span className="f-label">{tr('dayTitleLabel', lang)}</span>
            <input dir="auto" value={st.dayTitles[sec.id] || ''} placeholder={sec.title[lang]} data-testid="day-title"
              onChange={(e) => update((s) => ({ ...s, dayTitles: { ...s.dayTitles, [sec.id]: e.target.value } }), { debounce: true })} />
          </label>
          <label className="field line date">
            <span className="f-label">{tr('dayDate', lang)}</span>
            <input dir="auto" value={st.dayDates[sec.id] || ''} placeholder={lang === 'ar' ? 'مثال: ١٥ رجب' : 'e.g. 15 Rajab'}
              onChange={(e) => update((s) => ({ ...s, dayDates: { ...s.dayDates, [sec.id]: e.target.value } }), { debounce: true })} />
          </label>
          {st.dayTitles[sec.id] && (
            <button className="text-btn" onClick={() => update((s) => ({ ...s, dayTitles: { ...s.dayTitles, [sec.id]: '' } }))}>{tr('dayReset', lang)}</button>
          )}
          <p className="hint">{tr('dayFlexible', lang)}</p>
        </div>
      )}

      {sec.kind === 'kaaba' && <div className="s-art"><KaabaScene id="sec-kaaba" className="art-svg" /></div>}
      {sec.subtitle && <p className="s-subtitle">{sec.subtitle[lang]}</p>}
      {(sec.intro || []).map((p, j) => <Para key={j} text={p[lang]} />)}
      {sec.introRef && <div className="ref-app">{sec.introRef[lang]}</div>}
      {sec.verse && <Scripture v={sec.verse} kind="verse" lang={lang} />}
      {sec.hadith && <Scripture v={sec.hadith} kind="hadith" lang={lang} />}
      {sec.hadithMain && <Scripture v={sec.hadithMain} kind="hadith" lang={lang} />}
      {sec.reflection && <div className="reflection"><span className="r-k">{tr('personalReflection', lang)}</span><Para text={sec.reflection[lang]} /></div>}
      {sec.message && <div className="day-message"><Para text={sec.message[lang]} /></div>}
      {sec.tip && <div className="tip-app"><b>{tr('suggestion', lang)}</b><span>{sec.tip[lang]}</span></div>}

      {sec.fields && (
        <div className="fields">
          {sec.fields.map((f) => <Field key={f.id} f={f} st={st} lang={lang} />)}
        </div>
      )}
      {sec.reminder && <aside className="reminder-app"><Rule width={100} className="gold" /><p>{sec.reminder[lang]}</p></aside>}
      {(sec.kind === 'day' || sec.kind === 'kaaba') && <Photos owner={sec.id} st={st} lang={lang} />}
      {sec.id === 'memories' && <><Photos owner="memories" st={st} lang={lang} /><MemoryList st={st} lang={lang} /></>}

      {(sec.fields || sec.id === 'memories') && (
        <div className="save-row">
          <button className="save-btn" onClick={manualSave} data-testid="save">{tr('saveNow', lang)}</button>
          <span className="hint">{tr('noPressure', lang)}</span>
        </div>
      )}

      <nav className="pager">
        <button className="pager-btn" onClick={() => nav(prev)} data-testid="prev">
          <span className="arrow">{lang === 'ar' ? '→' : '←'}</span>
          <span><small>{tr('prev', lang)}</small>{prev ? secTitle(prev, lang) : tr('home', lang)}</span>
        </button>
        {next && (
          <button className="pager-btn next" onClick={() => nav(next)} data-testid="next">
            <span><small>{tr('next', lang)}</small>{secTitle(next, lang)}</span>
            <span className="arrow">{lang === 'ar' ? '←' : '→'}</span>
          </button>
        )}
      </nav>
    </article>
  );
}

// ───────── Settings ─────────
let settingsUnlocked = false;
function PinGate({ lang, pin, onOpen }) {
  const [v, setV] = useState('');
  const [bad, setBad] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    if (v.trim() === String(pin).trim()) { settingsUnlocked = true; onOpen(); } else { setBad(true); play('page'); }
  };
  return (
    <article className="section tools">
      <header className="s-head"><h1 className="s-title">{tr('settings', lang)}</h1><Rule width={140} className="gold" /></header>
      <form className="card pin-gate" onSubmit={submit} data-testid="pin-gate">
        <p className="hint">{tr('pinPrompt', lang)}</p>
        <input type="password" inputMode="numeric" autoComplete="off" dir="ltr" value={v} onChange={(e) => { setV(e.target.value); setBad(false); }} aria-label={tr('teacherPin', lang)} data-testid="pin-input" />
        {bad && <p className="pin-bad" role="alert">{tr('pinWrong', lang)}</p>}
        <button className="save-btn" type="submit" data-testid="pin-open">{tr('pinOpen', lang)}</button>
      </form>
    </article>
  );
}

function StudentLink({ st, lang }) {
  const [link, setLink] = useState('');
  const make = async () => {
    saveNow();
    const url = `${window.location.origin}${window.location.pathname}#/?s=${encodeStudentLink(getState().settings)}`;
    setLink(url);
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; } catch { /* fall back below */ }
    if (!ok) {
      try {
        const t = document.createElement('textarea');
        t.value = url; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select(); ok = document.execCommand('copy'); t.remove();
      } catch { ok = false; }
    }
    play('save');
    toast(tr(ok ? 'linkCopied' : 'linkCopyManual', lang));
  };
  return (
    <section className="card">
      <h2>{tr('copyStudentLink', lang)}</h2>
      <p className="hint">{tr('studentLinkHint', lang)}</p>
      <button className="save-btn" onClick={make} data-testid="copy-student-link">{tr('copyStudentLink', lang)}</button>
      {link && <input className="link-box" readOnly dir="ltr" value={link} onFocus={(e) => e.target.select()} data-testid="student-link" />}
    </section>
  );
}

function Settings({ st, lang }) {
  const [, setOpened] = useState(0);
  if (st.settings.teacherPin && !settingsUnlocked) return <PinGate lang={lang} pin={st.settings.teacherPin} onOpen={() => setOpened((n) => n + 1)} />;
  return <SettingsBody st={st} lang={lang} />;
}

function SettingsBody({ st, lang }) {
  const s = st.settings;
  const input = (k, label, ph) => (
    <label className="field line">
      <span className="f-label">{tr(label, lang)}</span>
      <input dir="auto" value={s[k]} placeholder={ph} onChange={(e) => setSetting(k, e.target.value)} data-setting={k} />
    </label>
  );
  return (
    <article className="section tools">
      <header className="s-head"><h1 className="s-title">{tr('settings', lang)}</h1><Rule width={140} className="gold" /></header>
      <section className="card">
        <h2>{tr('personalization', lang)}</h2>
        <p className="hint">{tr('personalHint', lang)}</p>
        {input('studentName', 'studentName', lang === 'ar' ? 'مثال: مريم' : 'e.g. Maryam')}
        {input('teacherName', 'teacherName')}
        {input('academyName', 'academyName')}
        {input('travelDate', 'travelDate', lang === 'ar' ? 'مثال: ١٠ رجب ١٤٤٨' : 'e.g. 10 Rajab 1448')}
        <button className="save-btn" onClick={() => { saveNow(); play('save'); toast(tr('savedToast', lang)); }} data-testid="save-settings">{tr('saveNow', lang)}</button>
      </section>
      <StudentLink st={st} lang={lang} />
      <section className="card">
        <h2>{tr('language', lang)}</h2>
        <div className="seg">
          <button className={lang === 'ar' ? 'on' : ''} onClick={() => setSetting('lang', 'ar')}>العربية</button>
          <button className={lang === 'en' ? 'on' : ''} onClick={() => setSetting('lang', 'en')}>English</button>
        </div>
      </section>
      <section className="card">
        <h2>{tr('sound', lang)}</h2>
        <p className="hint">{tr('soundHint', lang)}</p>
        <div className="seg">
          <button className={!s.sound ? 'on' : ''} onClick={() => setSetting('sound', false)} data-testid="sound-off">{tr('soundOff', lang)}</button>
          <button className={s.sound ? 'on' : ''} onClick={() => setSetting('sound', true)} data-testid="sound-on">{tr('soundOn', lang)}</button>
        </div>
        <label className="vol">
          <span>{tr('volume', lang)}</span>
          <input type="range" min="0" max="1" step="0.05" value={s.volume} disabled={!s.sound} onChange={(e) => setSetting('volume', Number(e.target.value))} data-testid="volume" />
          <button className="text-btn" disabled={!s.sound} onClick={() => play('page')}>{tr('testSound', lang)}</button>
        </label>
      </section>
      <section className="card">
        <h2>{tr('teacherLock', lang)}</h2>
        <p className="hint">{tr('teacherPinHint', lang)}</p>
        <label className="field line">
          <span className="f-label">{tr('teacherPin', lang)}</span>
          <input dir="ltr" inputMode="numeric" autoComplete="off" maxLength={12} value={s.teacherPin || ''} onChange={(e) => { settingsUnlocked = true; setSetting('teacherPin', e.target.value.trim()); }} data-setting="teacherPin" />
        </label>
      </section>
    </article>
  );
}

// ───────── Privacy, backup, delete ─────────
function Confirm({ lang, text, onYes, onNo }) {
  const [v, setV] = useState('');
  const word = tr('confirmWord', lang);
  return (
    <div className="modal-wrap" role="dialog" aria-modal="true">
      <div className="modal">
        <h2>{tr('confirmTitle', lang)}</h2>
        <p>{text}</p>
        <label className="field line"><span className="f-label">{tr('typeToConfirm', lang)}</span>
          <input value={v} onChange={(e) => setV(e.target.value)} data-testid="confirm-input" autoFocus />
        </label>
        <div className="modal-row">
          <button className="ghost-btn" onClick={onNo} data-testid="confirm-cancel">{tr('cancel', lang)}</button>
          <button className="danger-btn" disabled={v.trim().toUpperCase() !== word.toUpperCase()} onClick={onYes} data-testid="confirm-yes">{tr('confirmDelete', lang)}</button>
        </div>
      </div>
    </div>
  );
}
function Privacy({ st, lang }) {
  const [ask, setAsk] = useState(null);
  const fileRef = useRef(null);
  const backup = async () => {
    const txt = await makeBackup();
    downloadBlob(new Blob([txt], { type: 'application/json' }), `makkah-to-my-heart-backup-${safeName(st.settings.studentName)}${new Date().toISOString().slice(0, 10)}.json`);
  };
  const restore = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (!window.confirm(tr('restoreConfirm', lang))) return;
    try { await restoreBackup(await f.text()); toast(tr('restored', lang)); } catch { toast(tr('badBackup', lang)); }
  };
  return (
    <article className="section tools">
      <header className="s-head"><h1 className="s-title">{tr('privacy', lang)}</h1><Rule width={140} className="gold" /></header>
      <section className="card privacy-card" data-testid="privacy-text">
        <h2>{tr('privacyTitle', lang)}</h2>
        <p>{tr('privacyText', lang)}</p>
      </section>
      <section className="card">
        <h2>{tr('backup', lang)}</h2>
        <p className="hint">{tr('backupHint', lang)}</p>
        <div className="btn-row">
          <button className="save-btn" onClick={backup} data-testid="backup">{tr('downloadBackup', lang)}</button>
          <button className="ghost-btn" onClick={() => fileRef.current.click()}>{tr('restoreBackup', lang)}</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={restore} data-testid="restore-input" />
        </div>
      </section>
      <section className="card danger-zone">
        <h2>{tr('deleteTitle', lang)}</h2>
        <p className="hint">{tr('deleteWritingHint', lang)}</p>
        <div className="btn-row">
          <button className="danger-btn ghost" onClick={() => setAsk('writing')} data-testid="delete-writing">{tr('deleteWriting', lang)}</button>
          <button className="danger-btn" onClick={() => setAsk('all')} data-testid="delete-all">{tr('deleteAll', lang)}</button>
        </div>
      </section>
      {ask && (
        <Confirm
          lang={lang}
          text={tr(ask === 'all' ? 'confirmDeleteAll' : 'confirmDeleteWriting', lang)}
          onNo={() => setAsk(null)}
          onYes={async () => { const a = ask; setAsk(null); await (a === 'all' ? deleteEverything() : deleteWriting()); toast(tr('deleted', lang)); }}
        />
      )}
    </article>
  );
}

// ───────── Export ─────────
function ExportScreen({ st, lang }) {
  const [mode, setMode] = useState('full');
  const [pLang, setPLang] = useState(lang);
  const [withPhotos, setWithPhotos] = useState(true);
  const [job, setJob] = useState(null); // { atoms, photos }
  const [status, setStatus] = useState('');
  const stageRef = useRef(null);
  const busy = !!job;

  const start = async () => {
    const photos = withPhotos && mode !== 'blank' ? await allPhotos() : {};
    const atoms = buildAtoms(getState(), { mode, lang: pLang, photos, includePhotos: withPhotos });
    if ((mode === 'reflections' || mode === 'days') && atoms.length <= 2) toast(tr('exEmpty', lang));
    setStatus(tr('exBuilding', lang, { i: 0, n: '…' }));
    setJob({ atoms });
  };
  const onPages = async () => {
    await new Promise((r) => setTimeout(r, 60));
    try {
      const n = (st.settings.studentName || '').trim() || 'journal';
      const r = await pagesToPdf(stageRef.current, {
        fileName: `makkah-to-my-heart-${safeName(n)}${mode}.pdf`,
        title: `${TITLE.ar} · My Umrah Journal · ${n}`,
        onProgress: (i, total) => setStatus(tr('exBuilding', lang, { i, n: total })),
      });
      window.__lastExport = { pages: r.pages, bytes: r.bytes, mode };
      setStatus(tr('exDone', lang) + ` · ${tr('pages', lang, { n: r.pages })} · ${(r.bytes / 1048576).toFixed(1)} MB`);
      play('save');
    } catch (e) {
      console.error(e);
      setStatus(tr('exFailed', lang));
    }
    setJob(null);
  };
  const opt = (k, title, hint) => (
    <label className={'opt' + (mode === k ? ' on' : '')}>
      <input type="radio" name="mode" checked={mode === k} onChange={() => setMode(k)} data-testid={'mode-' + k} />
      <span><b>{tr(title, lang)}</b><small>{tr(hint, lang)}</small></span>
    </label>
  );
  return (
    <article className="section tools">
      <header className="s-head"><h1 className="s-title">{tr('exportTitle', lang)}</h1><Rule width={140} className="gold" /></header>
      <p className="hint center">{tr('exportHint', lang)}</p>
      <section className="card">
        <h2>{tr('exWhat', lang)}</h2>
        {opt('full', 'exFull', 'exFullHint')}
        {opt('reflections', 'exReflections', 'exReflectionsHint')}
        {opt('days', 'exDays', 'exDaysHint')}
        {opt('blank', 'exBlank', 'exBlankHint')}
      </section>
      <section className="card">
        <h2>{tr('exLang', lang)}</h2>
        <div className="seg">
          <button className={pLang === 'ar' ? 'on' : ''} onClick={() => setPLang('ar')}>{tr('exLangAr', lang)}</button>
          <button className={pLang === 'en' ? 'on' : ''} onClick={() => setPLang('en')}>{tr('exLangEn', lang)}</button>
        </div>
        {mode !== 'blank' && (
          <label className="chk big"><input type="checkbox" checked={withPhotos} onChange={(e) => setWithPhotos(e.target.checked)} /> {tr('exPhotos', lang)}</label>
        )}
      </section>
      <div className="export-actions">
        <button className="begin small" disabled={busy} onClick={start} data-testid="export-download">
          <span className="b-main">{tr('exDownload', lang)}</span>
        </button>
        <p className="status" data-testid="export-status" aria-live="polite">{status}</p>
        <button className="ghost-btn" disabled={busy} onClick={() => go(`/print?mode=${mode}&lang=${pLang}&photos=${withPhotos ? 1 : 0}&auto=1`)} data-testid="export-print">{tr('exPrint', lang)}</button>
        <p className="hint">{tr('exPrintHint', lang)}</p>
      </div>
      {job && (
        <div className="export-stage" ref={stageRef} aria-hidden="true">
          <Book atoms={job.atoms} st={getState()} lang={pLang} onPages={onPages} />
        </div>
      )}
    </article>
  );
}

// ───────── Print views (print-ready journal & envelope) ─────────
function PrintView({ q, st }) {
  const lang = q.lang === 'en' ? 'en' : 'ar';
  const mode = ['blank', 'full', 'reflections', 'days'].includes(q.mode) ? q.mode : 'blank';
  const [photos, setPhotos] = useState(null);
  const [ready, setReady] = useState(false);
  // ?name=… lets the print PDF be produced for any student without touching saved data
  const view = useMemo(() => (q.name !== undefined ? { ...st, settings: { ...st.settings, studentName: q.name } } : st), [st, q.name]);
  useEffect(() => {
    if (mode === 'blank' || q.photos === '0') setPhotos({});
    else allPhotos().then(setPhotos).catch(() => setPhotos({}));
  }, [mode, q.photos]);
  const atoms = useMemo(() => photos && buildAtoms(view, { mode, lang, photos, includePhotos: q.photos !== '0', pad4: mode === 'blank' }), [view, mode, lang, photos, q.photos]);
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = `${TITLE.ar} · My Umrah Journal`;
  }, [lang]);
  const onPages = () => {
    setReady(true);
    document.body.dataset.ready = '1';
    if (q.auto === '1') setTimeout(() => window.print(), 400);
  };
  return (
    <div className="print-view">
      <div className="print-bar no-print">
        <button className="ghost-btn" onClick={() => go('/export')}>{lang === 'ar' ? '→ رجوع' : '← Back'}</button>
        <button className="save-btn" disabled={!ready} onClick={() => window.print()}>{lang === 'ar' ? 'طباعة / حفظ PDF' : 'Print / Save as PDF'}</button>
      </div>
      {atoms && <Book atoms={atoms} st={view} lang={lang} onPages={onPages} className="book-sheets" />}
    </div>
  );
}

function EnvelopeView({ st }) {
  useEffect(() => {
    const s = document.createElement('style');
    s.textContent = '@page { size: 210mm 297mm; margin: 0; }';
    document.head.appendChild(s);
    let live = true;
    fontsReady().then(() => { if (live) document.body.dataset.ready = '1'; });
    return () => { live = false; s.remove(); };
  }, []);
  return <EnvelopeSet st={st} />;
}
