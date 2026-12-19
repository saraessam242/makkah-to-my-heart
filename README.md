# من مكة إلى قلبي — From Makkah to My Heart

**Live journal:** https://saraessam242.github.io/makkah-to-my-heart/  
The `docs/` folder is the built website served by GitHub Pages (rebuild with `npx vite build --outDir docs` and commit).
A personal Umrah gift from **Teacher Sara Essam · Cordoba World Academy**: a printed A5 journal with an envelope, and a bilingual digital journal.

## الملفات · Files
| File | What it is |
|---|---|
| `1-Printed-Journal-A5.pdf` | Print-ready A5 journal (148×210 mm, 36 pages, multiple of 4 for saddle-stitch, fonts embedded, 19 mm binding margin, Arabic binds on the right). The student’s name is a **gold handwriting line** so the same file works for any student. |
| `2-Envelope-Letter-Instructions-A4.pdf` | Page 1 envelope die-line (C6, 162×114 mm), page 2 the letter “رسالة تُفتح قبل السفر” (A5, folds to A6), page 3 cutting/folding/assembly + printing specs. Print at 100 %. |
| `3-Digital-Journal.html` | The complete app in ONE file (works offline). Open it in Chrome/Safari/Edge. |
| `website.zip` | The same app as a normal website folder, for hosting (recommended for phones). |
| `source.zip` | React source code. |

## إهداء الدفتر لطالبة أخرى · Reusing it for another student
**In the app (no technical steps):** Menu → *التخصيص والإعدادات* → change the student name (and teacher/academy if needed). Then *الخصوصية* → *حذف الكتابات والصور فقط* to clear the previous student’s writing while keeping the names. The name appears on the cover, the dedication and the final message.

**Printed journal with the name typed in gold:** open the app → *تصدير PDF* → *الدفتر فارغًا للطباعة* → *طباعة / حفظ PDF من المتصفح* → choose “Save as PDF”, paper A5, margins “None”, background graphics ON.
(Or, for developers: `npm run build && node scripts/make-print.mjs print "اسم الطالبة"`.)

**Default names for everyone:** edit `src/config.js`. All journal text (Arabic + English) is in `src/content.js`; buttons and messages in `src/ui.js`.

## لينك الطالبة · The student link
- The plain link opens on *التخصيص والإعدادات* (for the teacher). Fill the names/date, then press **انسخي لينك الطالبة**.
- The copied link carries every setting as base64 JSON in `#/?s=…`. Opening it fills and saves the settings on her device and opens straight on the cover; later visits also open on the cover. Settings stay reachable from the small ⚙ icon.
- A broken or partial `s` never breaks the page: missing/invalid values fall back to the saved settings.
- **Settings lock:** a code in Settings (optional) is needed to open Settings again, so the student can’t change things by mistake. The code travels in the student link.
- **Back to the course** (cover + menu) opens https://saraessam242.github.io/umrah-journey/ (`COURSE_URL` in `src/config.js`).
- With no student name the cover shows no dedication line; it appears as soon as a name is typed. The printable *blank* edition keeps a gold line for a handwritten name.

## تشغيل التطبيق على الهاتف · Putting the app on her phone
A phone cannot reliably run an HTML file from WhatsApp/Files, so host it once (free, ~1 minute):
1. Go to **app.netlify.com/drop**, drag the unzipped `website` folder in, and copy the link.
2. Send the link to the student; she opens it in Chrome (Android) or Safari (iPhone) and can use *Add to Home Screen*.
Any static host works (cPanel, GitHub Pages, Vercel) — no server or database needed.

## الخصوصية · Privacy (honest notes)
- Writing is saved automatically in that browser on that device (localStorage; photos compressed in IndexedDB). **No cloud sync, no accounts, nothing is sent to anyone** — not even to the teacher.
- Opening the link on another phone/browser starts empty. Clearing browser data can erase it → the app offers *Download backup* / *Restore backup*.
- Delete options ask her to type «حذف» / DELETE to confirm.

## PDF export inside the app
- **Download PDF**: complete journal with her writing, reflections only, daily entries + memories, or blank; Arabic or English; optional photos. Pages are drawn by the browser (correct Arabic shaping), ~2 MB for the full journal.
- **Print / Save as PDF**: same pages as sharp vector text, smaller file.

## Sounds
Off by default. Original, synthesized, non-musical sounds (page turn, save, opening, a soft tap when a section is fully written). No music, no recitation, nothing plays automatically. On/off in the top bar; volume in Settings.

## Religious content & sources
- ﴿فَلَا تَظْلِمُوا فِيهِنَّ أَنْفُسَكُمْ﴾ — At-Tawbah 9:36 (English: Saheeh International).
- «العمرة إلى العمرة كفارة لما بينهما» — al-Bukhari 1773, Muslim 1349.
- «إنما الأعمال بالنيات» — al-Bukhari 1, Muslim 1907 (intention page).
- The four sacred months named — al-Bukhari 3197, Muslim 1679 (Rajab page, paraphrased, not quoted).
No Rajab virtues or rituals, no special dua for seeing the Kaaba, no invented texts. Everything else is clearly personal reflection. A final read by the academy’s religious supervisor is still recommended.

## Artwork
The Kaaba / Masjid al-Haram scene is original vector art (sharp at any print size; no people). No licensed photograph was available here; a real photo can replace it in `src/art.jsx` (`KaabaScene`). The logo is the academy logo with only the small diamond removed, background made transparent — not redrawn.

## Testing
`npm install && npm run build && npm test` runs 135 automated checks (photo fixtures expected at /tmp/fx/photo1.jpg and photo2.jpg) in headless Chrome at phone size (saving, editing, reload, navigation, photos, language switch, sound, PDF export, backup/restore, delete confirmation, student link, settings lock, every screen at 360/390/1280 px with no overlapping text, no JS errors). The original 60 checks pass on the single-file version opened offline.
