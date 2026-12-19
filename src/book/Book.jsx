import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import logo from '../assets/logo.png';
import { SECTION_BY_ID, STAGES, TITLE } from '../content';
import { tr } from '../ui';
import { KaabaScene, Rule, ArchMark } from '../art';
import { fill } from './atoms';

const other = (lang) => (lang === 'ar' ? 'en' : 'ar');
const num = (n, lang) => (lang === 'ar' ? n.toLocaleString('ar-EG') : String(n));
const BR = ({ text }) => text.split('\n').map((l, i, arr) => (
  <span key={i}>{l}{i < arr.length - 1 && <br />}</span>
));

export const BASE = typeof import.meta !== 'undefined' ? import.meta.env.BASE_URL : './';

function Name({ st, lang, big }) {
  const n = (st.settings.studentName || '').trim();
  if (n) return <bdi className={'name' + (big ? ' big' : '')}>{n}</bdi>;
  return <span className="blankline name-blank" aria-label={TITLE.namePlaceholder[lang]} />;
}

function withName(text, st, lang) {
  const parts = fill(text, st).split('{name}');
  return parts.flatMap((p, i) => (i ? [<Name key={i} st={st} lang={lang} />, p] : [p]));
}

function ArtBlock() {
  const id = 'a' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return <div className="art-block"><KaabaScene id={id} className="art-svg" /></div>;
}

// ───────── Atoms ─────────
export function Atom({ a, lang, st }) {
  const o = other(lang);
  switch (a.t) {
    case 'head': {
      const s = SECTION_BY_ID[a.section];
      const eyebrow = s.kind === 'day'
        ? `${tr('day', lang, { n: num(s.day, lang) })} · ${STAGES[s.stage][lang]}`
        : STAGES[s.stage][lang];
      return (
        <header className="sec-head">
          <ArchMark className="sec-mark" size={18} />
          <div className="eyebrow">{eyebrow}</div>
          <h2 className="sec-title">{s.title[lang]}</h2>
          <div className="sec-sub" dir={o === 'ar' ? 'rtl' : 'ltr'}>{s.title[o]}</div>
          <Rule width={150} className="gold" />
          {s.kind === 'day' && (
            <div className="day-meta">
              <span className="dm">
                <b>{lang === 'ar' ? 'عنواني لهذا اليوم:' : 'My title for this day:'}</b>
                {a.dayTitle ? <span className="ink-inline">{a.dayTitle}</span> : <span className="blankline grow" />}
              </span>
              <span className="dm date">
                <b>{tr('dayDate', lang)}:</b>
                {a.dayDate ? <span className="ink-inline">{a.dayDate}</span> : <span className="blankline short" />}
              </span>
            </div>
          )}
        </header>
      );
    }
    case 'art':
      return <ArtBlock />;
    case 'subtitle':
      return <p className="subtitle">{a.text[lang]}</p>;
    case 'text':
      return (
        <div className={'prose ' + (a.cls || '')}>
          <p><BR text={a.text[lang]} /></p>
          {a.ref && <div className="ref">{a.ref[lang]}</div>}
        </div>
      );
    case 'verse':
      return (
        <figure className="scripture verse">
          <div className="sc-label">{lang === 'ar' ? 'قال الله تعالى' : 'Allah says'}</div>
          <blockquote className="quran" dir="rtl" lang="ar">{a.v.ar}</blockquote>
          {lang === 'en' && <div className="translation">{a.v.en}</div>}
          <figcaption className="ref">{a.v.ref[lang]}{lang === 'en' && a.v.note?.en ? ` · ${a.v.note.en}` : ''}</figcaption>
        </figure>
      );
    case 'hadith':
      return (
        <figure className={'scripture hadith' + (a.small ? ' small' : '')}>
          <div className="sc-label">{lang === 'ar' ? 'قال رسول الله ﷺ' : 'The Prophet ﷺ said'}</div>
          <blockquote className="hadith-ar" dir="rtl" lang="ar">{a.v.ar}</blockquote>
          {lang === 'en' && <div className="translation">{a.v.en}</div>}
          <figcaption className="ref">{a.v.ref[lang]}</figcaption>
        </figure>
      );
    case 'message':
      return <div className="message"><BR text={a.text[lang]} /></div>;
    case 'tip':
      return (
        <div className="tip">
          <span className="tip-k">{tr('suggestion', lang)}</span>
          <span>{a.text[lang]}</span>
        </div>
      );
    case 'note':
      return <p className="small-note">{tr(a.key, lang)}</p>;
    case 'label':
      return <h3 className={'prompt' + (a.small ? ' small' : '') + (a.open ? ' open' : '')}>{a.label[lang]}</h3>;
    case 'ink':
      return <div className={'ink' + (a.memory ? ' memory' : '')}>{a.text}</div>;
    case 'lines':
      return <div className="lines" style={{ '--n': a.n }} />;
    case 'list':
      return (
        <ol className="list-lines">
          {[1, 2, 3].map((i) => <li key={i}><span className="li-n">{num(i, lang)}</span><span className="blankline grow" /></li>)}
        </ol>
      );
    case 'line1':
      return (
        <div className="line1">
          <b>{a.label[lang]}:</b>
          {a.value ? <span className="ink-inline">{a.value}</span> : <span className="blankline grow" />}
        </div>
      );
    case 'reminder':
      return <aside className="reminder"><Rule width={110} className="gold" /><p>{a.text[lang]}</p></aside>;
    case 'photo':
      return (
        <figure className="photo">
          <div className="photo-box"><img src={a.src} alt="" /></div>
          {a.caption ? <figcaption>{a.caption}</figcaption> : null}
        </figure>
      );
    case 'photoFrame':
      return (
        <div className="photo-frame">
          <span className="corner c1" /><span className="corner c2" /><span className="corner c3" /><span className="corner c4" />
          <span className="pf-text">{tr('photoSpace', lang)}</span>
        </div>
      );
    default:
      return null;
  }
}

// ───────── Full pages ─────────
export function Cover({ st, lang, handwrite = false }) {
  const en = lang === 'en';
  // No name → no dedication line at all (it appears as soon as a name is typed).
  // The printable "blank" edition keeps a line so the name can be handwritten.
  const showDed = handwrite || !!(st.settings.studentName || '').trim();
  return (
    <div className="cover">
      <img className="cover-logo" src={logo} alt={st.settings.academyName} />
      <div className="cover-art"><KaabaScene id="cover" className="art-svg" /></div>
      <div className="cover-text">
        {en ? (
          <>
            <h1 className="cover-title en">From Makkah to My Heart</h1>
            <div className="cover-ar-small" lang="ar" dir="rtl">من مكة إلى قلبي</div>
          </>
        ) : (
          <>
            <h1 className="cover-title">من مكة إلى قلبي</h1>
            <div className="cover-en">My Umrah Journal</div>
          </>
        )}
        <div className="cover-sub">{en ? 'My Umrah Journal · My journey of faith in Rajab' : TITLE.sub.ar}</div>
        {showDed && (
          <div className="cover-ded" data-testid="cover-ded">
            <span>{TITLE.dedication[lang]}{en ? '' : ':'}</span>
            <Name st={st} lang={lang} big />
          </div>
        )}
      </div>
      <div className="cover-sign">{st.settings.teacherName}</div>
    </div>
  );
}

export function Letter({ section, st, lang }) {
  const s = SECTION_BY_ID[section];
  const L = s.letter;
  return (
    <div className={'letter-page ' + section}>
      <div className="letter-card">
        <ArchMark className="letter-mark" size={22} />
        <div className="letter-k">{s.title[lang]}<span dir={lang === 'ar' ? 'ltr' : 'rtl'}>{s.title[other(lang)]}</span></div>
        <p className="letter-open">{withName(L.open[lang], st, lang)}</p>
        {L.body.map((p, i) => <p key={i}>{withName(p[lang], st, lang)}</p>)}
        {L.end && (
          <div className="letter-end">
            {L.end.map((p, i) => <p key={i} className={i === 0 ? 'big' : ''}>{p[lang]}</p>)}
          </div>
        )}
        <div className="signature" dir="ltr">
          <div>With love,</div>
          <div className="sig-name">{st.settings.teacherName}</div>
          <div className="sig-ac">{st.settings.academyName}</div>
        </div>
      </div>
    </div>
  );
}

export function Back({ st }) {
  return (
    <div className="back">
      <ArchMark size={34} className="back-mark" />
      <div className="back-ar">من مكة إلى قلبي</div>
      <div className="back-en">FROM MAKKAH TO MY HEART</div>
      <div className="back-k">A PERSONAL UMRAH JOURNAL</div>
      <Rule width={140} className="gold" />
      <div className="back-from">A special gift from</div>
      <div className="back-t">{st.settings.teacherName}</div>
      <div className="back-a">{st.settings.academyName}</div>
    </div>
  );
}

function Notes({ lang }) {
  return (
    <>
      <header className="sec-head notes-head">
        <div className="sec-title small">{lang === 'ar' ? 'ملاحظات' : 'Notes'}</div>
        <div className="sec-sub">{lang === 'ar' ? 'Notes' : 'ملاحظات'}</div>
      </header>
      <div className="lines" style={{ '--n': 17 }} />
    </>
  );
}

// ───────── Pagination ─────────
function paginate(root, atoms) {
  const probe = (css) => {
    const d = document.createElement('div');
    d.style.cssText = css;
    root.appendChild(d);
    const h = d.getBoundingClientRect().height;
    d.remove();
    return h;
  };
  const H = probe('height:var(--content-h)');
  const lineH = probe('height:var(--line-h)');
  const textLine = probe('height:calc(var(--ink-lh) * 1em);font-size:var(--ink-size)');
  const hOf = (i) => root.querySelector(`[data-i="${i}"]`)?.getBoundingClientRect().height ?? 0;

  // ink measuring node
  const inkNode = document.createElement('div');
  inkNode.className = 'atom atom-ink';
  const inner = document.createElement('div');
  inner.className = 'ink';
  inkNode.appendChild(inner);
  root.appendChild(inkNode);
  const inkH = (txt, memory) => {
    inner.className = 'ink' + (memory ? ' memory' : '');
    inner.textContent = txt;
    return inkNode.getBoundingClientRect().height;
  };

  const linesBase = (i, n) => hOf(i) - n * lineH; // padding etc.
  const minH = (j) => {
    const a = atoms[j];
    if (!a || a.t === 'page') return 0;
    if (a.t === 'lines') return linesBase(j, a.n) + Math.max(2, Math.ceil(a.n * 0.6)) * lineH;
    if (a.t === 'ink') return Math.min(hOf(j), inkH('x\nx', a.memory));
    return hOf(j);
  };
  const minNext = (j, depth = 0) => {
    const a = atoms[j];
    if (!a || a.t === 'page' || depth > 4) return 0;
    if (a.breakBefore) return 0;
    return minH(j) + (a.keepWithNext ? minNext(j + 1, depth + 1) : 0);
  };

  const out = [];
  let cur = { items: [], used: 0 };
  const flush = () => {
    if (cur.items.length) out.push(cur);
    cur = { items: [], used: 0 };
  };
  const place = (a, h) => { cur.items.push(a); cur.used += h; };

  for (let i = 0; i < atoms.length; i++) {
    const a = atoms[i];
    if (a.t === 'page') {
      flush();
      if (a.kind === 'back' && a.pad4) {
        while ((out.length + 1) % 4) out.push({ notes: true });
      }
      out.push({ full: a });
      continue;
    }
    if (a.breakBefore && cur.items.length) flush();
    const h = hOf(i);
    const need = h + (a.keepWithNext ? minNext(i + 1) : 0);
    if (cur.used + need <= H + 0.5) { place(a, h); continue; }

    if (a.t === 'ink') {
      // split long writing across pages, word by word
      const tokens = a.text.split(/(\s+)/);
      let start = 0;
      while (start < tokens.length) {
        let rem = H - cur.used;
        if (rem < textLine * 2.2) { flush(); rem = H; }
        const rest = tokens.slice(start).join('');
        const hr = inkH(rest, a.memory);
        if (hr <= rem) { place({ ...a, text: rest }, hr); break; }
        let lo = 1, hi = tokens.length - start, best = 0;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          if (inkH(tokens.slice(start, start + mid).join(''), a.memory) <= rem) { best = mid; lo = mid + 1; } else hi = mid - 1;
        }
        if (best === 0) {
          if (!cur.items.length) best = 1; // a single giant word: force
          else { flush(); continue; }
        }
        const chunk = tokens.slice(start, start + best).join('');
        place({ ...a, text: chunk.trimEnd(), cont: start > 0 }, inkH(chunk, a.memory));
        start += best;
        flush();
      }
      continue;
    }
    if (a.t === 'lines') {
      const base = linesBase(i, a.n);
      const k = Math.floor((H - cur.used - base) / lineH);
      if (k >= Math.max(2, Math.ceil(a.n * 0.6))) { place({ ...a, n: k }, base + k * lineH); continue; }
      flush();
      const n = Math.min(a.n, Math.floor((H - base) / lineH));
      place({ ...a, n }, base + n * lineH);
      continue;
    }
    if (cur.items.length) flush();
    place(a, h);
  }
  flush();
  inkNode.remove();

  // give every page that ends in writing lines all the remaining space
  for (const p of out) {
    if (!p.items) continue;
    const last = p.items[p.items.length - 1];
    if (last?.t === 'lines' && last.grow) {
      const extra = Math.floor((H - p.used - 2) / lineH);
      if (extra > 0) p.items[p.items.length - 1] = { ...last, n: last.n + extra };
    }
  }
  return out;
}

export async function fontsReady() {
  const fams = ['400 16px "Noto Naskh Arabic"', '700 16px "Noto Naskh Arabic"', '700 16px "Aref Ruqaa"', '400 16px "Amiri"', '700 16px "Amiri"',
    '500 16px "Cormorant Garamond"', '600 16px "Cormorant Garamond"', 'italic 500 16px "Cormorant Garamond"', '400 16px "Source Sans 3"', '600 16px "Source Sans 3"'];
  const sample = 'من مكة Makkah ﴿﴾';
  await Promise.all(fams.map((f) => document.fonts.load(f, sample).catch(() => {})));
  await document.fonts.ready;
}

export function Book({ atoms, st, lang, onPages, className = '' }) {
  const measureRef = useRef(null);
  const [pages, setPages] = useState(null);

  useLayoutEffect(() => { setPages(null); }, [atoms]);
  useEffect(() => {
    if (pages) return undefined;
    let cancel = false;
    (async () => {
      await fontsReady();
      await new Promise((r) => requestAnimationFrame(() => r()));
      if (cancel || !measureRef.current) return;
      setPages(paginate(measureRef.current, atoms));
    })();
    return () => { cancel = true; };
  }, [atoms, pages]);
  useEffect(() => { if (pages) onPages?.(pages); }, [pages]); // eslint-disable-line

  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  return (
    <div className={`book lang-${lang} ${className}`} dir={dir} lang={lang}>
      {!pages && (
        <div className="book-measure" ref={measureRef} aria-hidden="true">
          {atoms.map((a, i) => (a.t === 'page' ? null : (
            <div className={`atom atom-${a.t}`} data-i={i} key={i}><Atom a={a} lang={lang} st={st} /></div>
          )))}
        </div>
      )}
      {pages && pages.map((p, i) => {
        const no = i + 1;
        const recto = no % 2 === 1;
        // Arabic books bind on the right: recto pages have the spine on their right.
        const bind = (lang === 'ar') === recto ? 'bind-right' : 'bind-left';
        const kind = p.full?.kind;
        return (
          <section className={`page ${bind} ${kind ? 'full full-' + kind : ''}`} key={i} data-page={no}>
            {kind === 'cover' && <Cover st={st} lang={lang} handwrite={!!p.full.blank} />}
            {kind === 'letter' && <Letter section={p.full.section} st={st} lang={lang} />}
            {kind === 'back' && <Back st={st} />}
            {p.notes && <div className="page-inner"><Notes lang={lang} /></div>}
            {p.items && (
              <div className="page-inner">
                {p.items.map((a, j) => (
                  <div className={`atom atom-${a.t}`} key={j}><Atom a={a} lang={lang} st={st} /></div>
                ))}
              </div>
            )}
            {kind !== 'cover' && kind !== 'back' && (
              <footer className="folio"><span className="folio-n">{num(no, lang)}</span></footer>
            )}
          </section>
        );
      })}
    </div>
  );
}
