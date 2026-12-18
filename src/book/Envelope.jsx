// Printable envelope (C6-size, 114 × 162 mm), the A5 letter that goes inside
import logo from '../assets/logo.png';
// (folds once to A6), and a production / assembly page. All on A4 sheets.
import { ENVELOPE } from '../content';
import { archD, Heart, Rule, ArchMark, patternUrl } from '../art';
import { BASE } from './Book';

const NAVY = '#1b2f5e';
const GOLD = '#c8a45a';
const IVORY = '#fbf6ec';

// geometry (mm) on an A4 portrait sheet
const EW = 162, EH = 114; // finished envelope
const SIDE = 17, TOP = 64, BOTTOM = 72;
const X0 = (210 - EW) / 2; // 24
const Y0 = 24 + TOP; // top of the front panel

function DieLine({ st }) {
  const name = (st.settings.studentName || '').trim();
  const x1 = X0 + EW;
  const y1 = Y0 + EH;
  // flap outlines
  const topFlap = `M${X0} ${Y0} L${X0 + 4} ${Y0 - 30} Q${X0 + EW / 2} ${Y0 - TOP - 8} ${x1 - 4} ${Y0 - 30} L${x1} ${Y0} Z`;
  const bottomFlap = `M${X0} ${y1} L${X0 + 6} ${y1 + BOTTOM - 8} Q${X0 + EW / 2} ${y1 + BOTTOM + 4} ${x1 - 6} ${y1 + BOTTOM - 8} L${x1} ${y1} Z`;
  const left = `M${X0} ${Y0} L${X0 - SIDE} ${Y0 + 14} L${X0 - SIDE} ${y1 - 14} L${X0} ${y1} Z`;
  const right = `M${x1} ${Y0} L${x1 + SIDE} ${Y0 + 14} L${x1 + SIDE} ${y1 - 14} L${x1} ${y1} Z`;
  const outline = `M${X0} ${Y0} L${X0 - SIDE} ${Y0 + 14} L${X0 - SIDE} ${y1 - 14} L${X0} ${y1} L${X0 + 6} ${y1 + BOTTOM - 8} Q${X0 + EW / 2} ${y1 + BOTTOM + 4} ${x1 - 6} ${y1 + BOTTOM - 8} L${x1} ${y1} L${x1 + SIDE} ${y1 - 14} L${x1 + SIDE} ${Y0 + 14} L${x1} ${Y0} L${x1 - 4} ${Y0 - 30} Q${X0 + EW / 2} ${Y0 - TOP - 8} ${X0 + 4} ${Y0 - 30} Z`;
  const pat = patternUrl('#cfae6a', 0.22);
  const sealY = Y0 - 34;
  return (
    <svg viewBox="0 0 210 297" width="210mm" height="297mm" style={{ display: 'block' }}>
      <defs>
        <pattern id="envpat" width="10" height="17.32" patternUnits="userSpaceOnUse">
          <image href={pat.slice(5, -2)} width="10" height="17.32" />
        </pattern>
        <clipPath id="flaps"><path d={`${topFlap} ${bottomFlap} ${left} ${right}`} /></clipPath>
      </defs>
      {/* flaps: navy with fine pattern */}
      <g clipPath="url(#flaps)">
        <rect width="210" height="297" fill={NAVY} />
        <rect width="210" height="297" fill="url(#envpat)" />
      </g>
      {/* front panel */}
      <rect x={X0} y={Y0} width={EW} height={EH} fill={IVORY} />
      <rect x={X0 + 5} y={Y0 + 5} width={EW - 10} height={EH - 10} fill="none" stroke={GOLD} strokeWidth=".35" />
      <rect x={X0 + 6.5} y={Y0 + 6.5} width={EW - 13} height={EH - 13} fill="none" stroke={GOLD} strokeWidth=".15" opacity=".7" />
      <g transform={`translate(${X0 + EW / 2 - 7} ${Y0 + 14})`}>
        <path d={archD(14, 17)} fill="none" stroke={GOLD} strokeWidth=".5" />
      </g>
      <text x={X0 + EW / 2} y={Y0 + 50} textAnchor="middle" fontFamily="Amiri" fontWeight="700" fontSize="11" fill={NAVY} direction="rtl">رسالة تُفتح قبل السفر</text>
      <text x={X0 + EW / 2} y={Y0 + 59} textAnchor="middle" fontFamily="Cormorant Garamond" fontStyle="italic" fontSize="5" fill={GOLD}>A letter to open before travelling</text>
      <line x1={X0 + EW / 2 - 22} y1={Y0 + 66} x2={X0 + EW / 2 + 22} y2={Y0 + 66} stroke={GOLD} strokeWidth=".3" />
      {name ? (
        <text x={X0 + EW / 2} y={Y0 + 80} textAnchor="middle" fontFamily="Amiri" fontSize="7" fill={NAVY} direction="rtl">إلى: {name}</text>
      ) : (
        <>
          <text x={X0 + EW / 2 + 30} y={Y0 + 80} textAnchor="end" fontFamily="Amiri" fontSize="6.5" fill={NAVY} direction="rtl">إلى:</text>
          <line x1={X0 + EW / 2 - 30} y1={Y0 + 81} x2={X0 + EW / 2 + 21} y2={Y0 + 81} stroke={GOLD} strokeWidth=".3" />
        </>
      )}
      <text x={X0 + EW / 2} y={Y0 + 99} textAnchor="middle" fontFamily="Cormorant Garamond" fontStyle="italic" fontSize="4.6" fill={NAVY}>{st.settings.teacherName}</text>
      {/* seal on the closing flap — printed upside down so it reads correctly once folded */}
      <g transform={`rotate(180 ${X0 + EW / 2} ${sealY})`}>
        <circle cx={X0 + EW / 2} cy={sealY} r="11" fill={IVORY} stroke={GOLD} strokeWidth=".6" />
        <circle cx={X0 + EW / 2} cy={sealY} r="9.2" fill="none" stroke={GOLD} strokeWidth=".2" />
        <text x={X0 + EW / 2} y={sealY + 2.2} textAnchor="middle" fontFamily="Amiri" fontWeight="700" fontSize="5.6" fill={NAVY} direction="rtl">افتحيني</text>
        <text x={X0 + EW / 2} y={sealY + 6.4} textAnchor="middle" fontFamily="Amiri" fontSize="3" fill={GOLD} direction="rtl">قبل السفر</text>
      </g>
      {/* cut line + fold lines */}
      <path d={outline} fill="none" stroke="#7d7d7d" strokeWidth=".25" />
      <g stroke="#9a9a9a" strokeWidth=".25" strokeDasharray="1.6 1.2">
        <line x1={X0} y1={Y0} x2={x1} y2={Y0} />
        <line x1={X0} y1={y1} x2={x1} y2={y1} />
        <line x1={X0} y1={Y0} x2={X0} y2={y1} />
        <line x1={x1} y1={Y0} x2={x1} y2={y1} />
      </g>
      <text x="105" y="290" textAnchor="middle" fontFamily="Source Sans 3" fontSize="2.8" fill="#8a8a8a">
        قصّ على الخط المتصل · اطوِ على الخطوط المتقطعة — Cut on the solid line · fold on the dashed lines · Print at 100% (actual size)
      </text>
    </svg>
  );
}

function CropMarks({ x, y, w, h }) {
  const L = 6, G = 2;
  const m = [];
  for (const [cx, sx] of [[x, -1], [x + w, 1]]) for (const [cy, sy] of [[y, -1], [y + h, 1]]) {
    m.push(<line key={`h${cx}${cy}`} x1={cx + sx * G} y1={cy} x2={cx + sx * (G + L)} y2={cy} />);
    m.push(<line key={`v${cx}${cy}`} x1={cx} y1={cy + sy * G} x2={cx} y2={cy + sy * (G + L)} />);
  }
  // fold ticks at mid-height
  m.push(<line key="f1" x1={x - G} y1={y + h / 2} x2={x - G - L} y2={y + h / 2} strokeDasharray="1 1" />);
  m.push(<line key="f2" x1={x + w + G} y1={y + h / 2} x2={x + w + G + L} y2={y + h / 2} strokeDasharray="1 1" />);
  return (
    <svg className="crop" viewBox="0 0 210 297" width="210mm" height="297mm" style={{ position: 'absolute', inset: 0 }}>
      <g stroke="#555" strokeWidth=".2">{m}</g>
    </svg>
  );
}

function LetterSheet({ st }) {
  return (
    <div className="a4 env-sheet">
      <CropMarks x={31} y={43.5} w={148} h={210} />
      <div className="env-letter" dir="rtl" lang="ar">
        <ArchMark size={24} className="el-mark" />
        <div className="el-title">{ENVELOPE.title.ar}</div>
        <div className="el-title-en">{ENVELOPE.title.en}</div>
        <Rule width={120} className="gold" />
        <div className="el-body">
          <p className="el-open">{ENVELOPE.opening} <Heart size={15} /></p>
          {ENVELOPE.lines.map((l, i) => <p key={i} className={i === ENVELOPE.lines.length - 1 ? 'el-last' : ''}>{l}</p>)}
        </div>
        <div className="signature el-sign" dir="ltr">
          <div>With love,</div>
          <div className="sig-name">{st.settings.teacherName}</div>
          <div className="sig-ac">{st.settings.academyName}</div>
        </div>
      </div>
    </div>
  );
}

function Instructions({ st }) {
  return (
    <div className="a4 env-sheet instr">
      <div className="instr-in">
        <img src={logo} alt="" style={{ height: '16mm' }} />
        <h1>تعليمات الإنتاج والتجميع <span>Production &amp; assembly</span></h1>
        <h2>١. المظروف والرسالة <span>Envelope &amp; letter</span></h2>
        <ol>
          <li>اطبعي الصفحتين ١ و٢ على ورق A4 بمقاس <b>100٪ (الحجم الفعلي)</b> — بلا «ملاءمة للصفحة».<br /><em>Print pages 1–2 on A4 at 100% / actual size (no “fit to page”).</em></li>
          <li>ورق المظروف: ١٦٠–٢٠٠ جم (كريمي أو أبيض مطفأ). ورق الرسالة: ١٢٠–١٦٠ جم.<br /><em>Envelope paper 160–200 gsm; letter paper 120–160 gsm.</em></li>
          <li>قصّي المظروف على الخط الرمادي المتصل.<br /><em>Cut the envelope along the solid grey outline.</em></li>
          <li>اطوي الجناحين الجانبيين للداخل، ثم اطوي الجناح السفلي لأعلى والصقيه على الجناحين (شريط لاصق مزدوج أو صمغ).<br /><em>Fold both side flaps in, then fold the bottom flap up and glue it onto the side flaps.</em></li>
          <li>قصّي الرسالة عند علامات القص لتصبح A5، ثم اطويها نصفين والكتابة للداخل (علامة الطي المتقطعة على الجانبين). تصبح A6 وتدخل المظروف بسهولة.<br /><em>Trim the letter at the crop marks (A5), fold it in half with the text inside, and slide it in.</em></li>
          <li>أغلقي الجناح العلوي (عليه ختم «افتحيني قبل السفر») بملصق ذهبي صغير أو نقطة صمغ.<br /><em>Close the top flap (with the “open me before travelling” seal) using a small gold sticker or glue dot.</em></li>
        </ol>
        <p className="instr-size">المقاس النهائي للمظروف: ١٦٢ × ١١٤ مم (C6) · Finished envelope: 162 × 114 mm (C6)</p>
        <h2>٢. الدفتر المطبوع <span>The printed journal</span></h2>
        <ul>
          <li>المقاس: A5 (١٤٨ × ٢١٠ مم)، عمودي. عدد الصفحات من مضاعفات ٤ ليناسب التدبيس في المنتصف.<br /><em>Size A5 portrait (148 × 210 mm); page count is a multiple of 4 for saddle-stitch.</em></li>
          <li>التجليد المقترح: تدبيس في المنتصف (Saddle stitch) أو تجليد سلكي (Wire-O) ليُفتح الدفتر بسهولة أثناء الكتابة. الكتاب عربي: يُجلَّد من جهة اليمين.<br /><em>Saddle-stitch or Wire-O so it lies open for writing. Arabic book: binding on the right-hand side.</em></li>
          <li>الورق الداخلي: ١٠٠–١٢٠ جم غير لامع (كريمي/عاجي) — مناسب للكتابة بالقلم. الغلاف: ٢٥٠–٣٠٠ جم مطفأ (Matte) مع سلوفان مطفأ.<br /><em>Interior 100–120 gsm uncoated cream paper; cover 250–300 gsm with matte lamination.</em></li>
          <li>الهوامش جاهزة للتجليد (هامش داخلي ١٩ مم). الملف بمقاس القص النهائي دون زيادة (Bleed)؛ إذا طلبت المطبعة ٣ مم زيادة فاطلبي منهم «تكبير الخلفية» أو أخبريني لأجهز نسخة بالزيادة.<br /><em>Binding margins are built in (19 mm inner). File is trim-size; if the printer requires 3 mm bleed, ask for it or request a bleed version.</em></li>
        </ul>
        <p className="instr-foot">{st.settings.teacherName} · {st.settings.academyName}</p>
      </div>
    </div>
  );
}

export function EnvelopeSet({ st }) {
  return (
    <div className="env-set">
      <div className="a4 env-sheet"><DieLine st={st} /></div>
      <LetterSheet st={st} />
      <Instructions st={st} />
    </div>
  );
}
