// Original vector artwork (no people, no photographs, resolution-independent
// for 300-DPI printing). The Kaaba is drawn with its real features — black
// Kiswa, gold Hizam band, raised gold door near the Black-Stone corner —
// but the band is abstract (no imitation lettering).
const C = {
  night: '#0A1530', navy: '#13254F', royal: '#1E3A78', gold: '#C8A45A', gold2: '#E6CF95',
  ivory: '#FBF6EC', beige: '#EADFC8',
};

// Andalusian pointed arch, in a W×H box.
export function archD(w, h, k = 0.56, R = 0.78) {
  const y = w * k;
  const r = w * R;
  return `M0 ${h} V${y} A${r} ${r} 0 0 1 ${w / 2} 0 A${r} ${r} 0 0 1 ${w} ${y} V${h} Z`;
}

// bilinear point on a quad (tl, tr, br, bl)
const P = (q, u, v) => {
  const [tl, tr, br, bl] = q;
  const top = [tl[0] + (tr[0] - tl[0]) * u, tl[1] + (tr[1] - tl[1]) * u];
  const bot = [bl[0] + (br[0] - bl[0]) * u, bl[1] + (br[1] - bl[1]) * u];
  return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v];
};
const poly = (q, u0, u1, v0, v1) =>
  [P(q, u0, v0), P(q, u1, v0), P(q, u1, v1), P(q, u0, v1)].map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');

function Kaaba({ id }) {
  // near corner x=338; left (door) face, right face
  const L = [[192, 396], [338, 384], [338, 602], [192, 588]];
  const R = [[338, 384], [420, 393], [420, 590], [338, 602]];
  const bandL = [];
  const bandR = [];
  for (let i = 0; i < 9; i++) bandL.push(poly(L, 0.03 + i * 0.108, 0.1 + i * 0.108, 0.245, 0.3));
  for (let i = 0; i < 5; i++) bandR.push(poly(R, 0.05 + i * 0.19, 0.17 + i * 0.19, 0.245, 0.3));
  return (
    <g>
      {/* floor shadow */}
      <ellipse cx="306" cy="604" rx="150" ry="16" fill="#000" opacity=".28" filter={`url(#${id}-blur)`} />
      <polygon points={L.map((p) => p.join(',')).join(' ')} fill={`url(#${id}-kiswaL)`} />
      <polygon points={R.map((p) => p.join(',')).join(' ')} fill={`url(#${id}-kiswaR)`} />
      {/* Hizam (gold band) */}
      <polygon points={poly(L, 0, 1, 0.23, 0.315)} fill={`url(#${id}-gold)`} />
      <polygon points={poly(R, 0, 1, 0.23, 0.315)} fill={`url(#${id}-goldDark)`} />
      {bandL.map((p, i) => <polygon key={'l' + i} points={p} fill="#0d0d10" opacity=".55" />)}
      {bandR.map((p, i) => <polygon key={'r' + i} points={p} fill="#0d0d10" opacity=".5" />)}
      <polygon points={poly(L, 0, 1, 0.236, 0.242)} fill={C.gold2} opacity=".8" />
      <polygon points={poly(L, 0, 1, 0.303, 0.309)} fill={C.gold2} opacity=".8" />
      {/* faint woven texture */}
      {[0.12, 0.42, 0.55, 0.7].map((v, i) => (
        <polygon key={'t' + i} points={poly(L, 0, 1, v, v + 0.004)} fill="#fff" opacity=".035" />
      ))}
      {/* Door, raised above the floor, near the Black-Stone corner */}
      <polygon points={poly(L, 0.655, 0.805, 0.6, 0.845)} fill={`url(#${id}-gold)`} />
      <polygon points={poly(L, 0.672, 0.788, 0.62, 0.83)} fill="none" stroke="#7a5a22" strokeWidth="1" opacity=".7" />
      <polygon points={poly(L, 0.728, 0.732, 0.62, 0.83)} fill="#7a5a22" opacity=".6" />
      {/* Black Stone corner (silver frame) */}
      <ellipse cx={P(L, 0.985, 0.9)[0]} cy={P(L, 0.985, 0.9)[1]} rx="4.5" ry="6" fill="#bfc3c9" />
      <ellipse cx={P(L, 0.985, 0.9)[0]} cy={P(L, 0.985, 0.9)[1]} rx="2.2" ry="3.2" fill="#2a2a2e" />
      {/* light on the near edge */}
      <line x1="338" y1="384" x2="338" y2="602" stroke="#fff" strokeOpacity=".12" strokeWidth="1.2" />
    </g>
  );
}

function Arcade({ id }) {
  const arches = [];
  for (let i = 0; i < 14; i++) {
    const x = 10 + i * 44;
    arches.push(<path key={'a' + i} d={`M${x} 468 V446 Q${x} 432 ${x + 15} 430 Q${x + 30} 432 ${x + 30} 446 V468 Z`} fill={`url(#${id}-lamp)`} />);
  }
  const upper = [];
  for (let i = 0; i < 20; i++) {
    const x = 6 + i * 30;
    upper.push(<path key={'u' + i} d={`M${x} 424 V412 Q${x} 404 ${x + 9} 403 Q${x + 18} 404 ${x + 18} 412 V424 Z`} fill={C.gold2} opacity=".28" />);
  }
  const minaret = (x, top) => (
    <g key={x}>
      <rect x={x - 7} y={top + 26} width="14" height={460 - top - 26} fill="#1a3166" />
      <rect x={x - 11} y={top + 70} width="22" height="5" fill={C.gold2} opacity=".5" />
      <rect x={x - 10} y={top + 150} width="20" height="5" fill={C.gold2} opacity=".45" />
      <rect x={x - 5} y={top + 10} width="10" height="18" fill="#1d376f" />
      <path d={`M${x - 6} ${top + 11} Q${x} ${top - 14} ${x + 6} ${top + 11} Z`} fill={C.gold2} opacity=".55" />
      <line x1={x} y1={top - 16} x2={x} y2={top - 4} stroke={C.gold2} strokeWidth="1.4" opacity=".7" />
      <circle cx={x} cy={top - 19} r="2.2" fill={C.gold2} opacity=".8" />
      {[...Array(6)].map((_, i) => (
        <rect key={i} x={x - 1.5} y={top + 40 + i * 30} width="3" height="8" fill={C.gold2} opacity=".35" />
      ))}
    </g>
  );
  return (
    <g>
      {minaret(64, 238)}
      {minaret(536, 238)}
      {minaret(150, 300)}
      {minaret(450, 300)}
      <rect x="0" y="398" width="600" height="30" fill="#172d5e" />
      {upper}
      <rect x="0" y="426" width="600" height="46" fill="#1b3368" />
      {arches}
      <rect x="0" y="470" width="600" height="4" fill={C.gold2} opacity=".25" />
    </g>
  );
}

export function KaabaScene({ id = 'k', arch = true, border = true, className, label = 'Kaaba' }) {
  const W = 600;
  const H = 760;
  const d = archD(W, H);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#081128" />
          <stop offset=".55" stopColor="#13285a" />
          <stop offset="1" stopColor="#2a4480" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx=".5" cy=".62" r=".5">
          <stop offset="0" stopColor="#f6e7bf" stopOpacity=".55" />
          <stop offset=".5" stopColor="#e9d3a0" stopOpacity=".12" />
          <stop offset="1" stopColor="#e9d3a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efe6d4" />
          <stop offset="1" stopColor="#fbf7ee" />
        </linearGradient>
        <linearGradient id={`${id}-kiswaL`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#141418" />
          <stop offset="1" stopColor="#060608" />
        </linearGradient>
        <linearGradient id={`${id}-kiswaR`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#232329" />
          <stop offset="1" stopColor="#16161a" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0d99a" />
          <stop offset=".5" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#e8cd86" />
        </linearGradient>
        <linearGradient id={`${id}-goldDark`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b8913f" />
          <stop offset="1" stopColor="#8e6d2c" />
        </linearGradient>
        <linearGradient id={`${id}-lamp`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3dca0" stopOpacity=".75" />
          <stop offset="1" stopColor="#d9b46a" stopOpacity=".35" />
        </linearGradient>
        <filter id={`${id}-blur`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        <clipPath id={`${id}-clip`}>{arch ? <path d={d} /> : <rect width={W} height={H} />}</clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect width={W} height={H} fill={`url(#${id}-sky)`} />
        {[[90, 90], [170, 150], [260, 70], [380, 120], [470, 80], [520, 170], [120, 220], [430, 220], [330, 40]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 ? 1.1 : 1.7} fill="#fff" opacity={i % 2 ? 0.55 : 0.8} />
        ))}
        <path d="M468 132 a26 26 0 1 0 20 -44 a20 20 0 1 1 -20 44z" fill={C.gold2} opacity=".85" />
        <rect width={W} height={H} fill={`url(#${id}-glow)`} />
        <Arcade id={id} />
        <path d={`M0 474 H600 V${H} H0 Z`} fill={`url(#${id}-floor)`} />
        {[130, 175, 220, 265, 310, 360].map((rx, i) => (
          <ellipse key={i} cx="306" cy="598" rx={rx} ry={rx * 0.2} fill="none" stroke="#c8b48a" strokeOpacity={0.32 - i * 0.04} strokeWidth="1.2" />
        ))}
        <Kaaba id={id} />
      </g>
      {border && arch && (
        <>
          <path d={d} fill="none" stroke={C.gold} strokeWidth="5" />
          <path d={archD(W - 28, H - 14)} transform="translate(14 14)" fill="none" stroke={C.gold2} strokeWidth="1.3" opacity=".8" />
        </>
      )}
    </svg>
  );
}

// Fine gold divider: line · three dots · line (no diamonds or crosses)
export function Rule({ className = '', width = 180 }) {
  const m = width / 2;
  return (
    <svg className={`rule ${className}`} viewBox={`0 0 ${width} 12`} width={width} height="12" aria-hidden="true">
      <line x1="0" y1="6" x2={m - 20} y2="6" stroke="currentColor" strokeWidth=".9" />
      <line x1={m + 20} y1="6" x2={width} y2="6" stroke="currentColor" strokeWidth=".9" />
      <circle cx={m} cy="6" r="3" fill="none" stroke="currentColor" strokeWidth=".9" />
      <circle cx={m - 11} cy="6" r="1.4" fill="currentColor" />
      <circle cx={m + 11} cy="6" r="1.4" fill="currentColor" />
    </svg>
  );
}

// Small Andalusian arch mark used as a section ornament
export function ArchMark({ size = 26, className = '' }) {
  return (
    <svg className={className} width={size} height={size * 1.25} viewBox="0 0 40 50" aria-hidden="true">
      <path d={archD(40, 50)} fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d={archD(28, 40)} transform="translate(6 8)" fill="none" stroke="currentColor" strokeWidth=".9" opacity=".7" />
    </svg>
  );
}

// Delicate heart for the envelope letter (instead of an emoji, so it always prints)
export function Heart({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 22" aria-label="❤" style={{ verticalAlign: '-0.15em' }}>
      <path d="M12 21s-8.5-5.3-10.6-10.2C-.3 6.3 2.6 1.5 7 1.5c2.2 0 3.8 1.2 5 3 1.2-1.8 2.8-3 5-3 4.4 0 7.3 4.8 5.6 9.3C20.5 15.7 12 21 12 21z" fill="#B23A48" />
    </svg>
  );
}

// Islamic geometric pattern (six-fold interlaced circles) as a CSS background.
export function patternUrl(color = '#C8A45A', opacity = 0.18) {
  const r = 20;
  const h = r * Math.sqrt(3);
  const c = (x, y) => `<circle cx='${x.toFixed(2)}' cy='${y.toFixed(2)}' r='${r}'/>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${2 * r}' height='${(2 * h).toFixed(2)}'><g fill='none' stroke='${color}' stroke-opacity='${opacity}' stroke-width='0.7'>${[
    c(0, 0), c(2 * r, 0), c(r, h), c(0, 2 * h), c(2 * r, 2 * h),
  ].join('')}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
