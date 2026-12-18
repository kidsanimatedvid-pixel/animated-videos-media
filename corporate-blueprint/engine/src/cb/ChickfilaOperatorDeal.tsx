// Corporate Blueprint #021 — How Chick-fil-A makes money: the $10,000 operator deal
// (Average sales per U.S. restaurant 2025, all formats: $7.48M, Restaurant Business 6 Apr 2026 from the 2026 FDD; QSR Magazine's estimate is $7.70M. McDonald's U.S. $4.088M, QSR Magazine 19 Aug 2026.
//  Operator terms: Chick-fil-A Operator Program FDD, 31 Mar 2021 (Items 1, 6, 15, 17) and summaries of the 2026 FDD: $10,000; building and equipment leased from the company;
//  15% of gross receipts less equipment rental and business-services fee; 50% of net profit; term ends 31 December, renews for one-year periods unless 30 days' notice; no sale; full time.
//  Fees 2022: $2,636.463M + $935.145M = $3.57B, audited notes to Chick-fil-A, Inc. financial statements 2022. Under 1% selected: Food Republic 24 Apr 2026; Fox News 13 Sep 2026.)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './chickfila-operator-deal.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const CFO_FRAMES = Math.round(vo.total * FPS) + 18;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9$.,%'-]/g, '').startsWith(w.toLowerCase()));
  if (!xs.length) throw new Error(`no word ${w} in ${id}`);
  return Math.round(xs[Math.min(nth, xs.length - 1)].s * FPS);
};
const LS = (id: string) => Math.round(vo.lines.find((l) => l.id === id)!.start * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const FILL = '#13233A';
const GFILL = '#2A2417';
const pulse = (f: number, at: number, k = 0.08) => 1 + k * Math.max(0, 1 - Math.abs(f - at) / 9);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>{children}</svg>;
const Label: React.FC<{x: number; y: number; w?: number; text: string; o?: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; ls?: number}> = ({x, y, w = 300, text, o = 1, color = C.gold, size = 26, align = 'center', ls = 3}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: MONO, fontWeight: 500, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.35, whiteSpace: 'pre-line'}}>{text}</div>
);
const Big: React.FC<{x: number; y: number; text: string; o?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; s?: number}> = ({x, y, text, o = 1, color = C.goldHi, size = 130, w = 420, align = 'left', s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: -2, whiteSpace: 'nowrap', color, opacity: o, transform: `scale(${s})`, transformOrigin: align === 'left' ? '0% 60%' : align === 'right' ? '100% 60%' : '50% 60%', fontVariantNumeric: 'tabular-nums', textShadow: color === C.goldHi ? '0 0 26px rgba(243,223,169,0.35)' : '0 0 20px rgba(0,0,0,0.6)'}}>{text}</div>
);
const Tx: React.FC<{x: number; y: number; t: string; size?: number; col?: string; o?: number; mono?: boolean; ls?: number; a?: 'start' | 'middle' | 'end'}> = ({x, y, t, size = 22, col = C.white, o = 1, mono = true, ls = 1, a = 'middle'}) => (
  <text x={x} y={y} textAnchor={a} fontFamily={mono ? MONO : SANS} fontWeight={mono ? 500 : 800} fontSize={size} letterSpacing={ls} fill={col} stroke="none" opacity={o}>{t}</text>
);

// person, origin at the feet, ~210 px tall at s = 1
const Person: React.FC<{x: number; y: number; s?: number; col?: string; apron?: number; step?: number; armR?: number; armL?: number; o?: number; glow?: boolean; sw?: number}> = ({x, y, s = 1, col = C.white, apron = 0, step = 0, armR = 12, armL = 12, o = 1, glow = false, sw = 5}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} stroke={col} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill={FILL} filter={glow ? GLOW : undefined}>
    <path d={`M-13 -78 L${-15 - step * 12} 0 M13 -78 L${15 + step * 12} 0`} strokeWidth={sw * 2.6} />
    <g transform={`rotate(${armL} -32 -138)`}><path d="M-32 -138 L-36 -76" strokeWidth={sw * 2.2} /></g>
    <g transform={`rotate(${-armR} 32 -138)`}><path d="M32 -138 L36 -76" strokeWidth={sw * 2.2} /></g>
    <path d="M-34 -142 Q-32 -154 -14 -156 L14 -156 Q32 -154 34 -142 L28 -72 L-28 -72 Z" />
    <circle cx={0} cy={-184} r={24} />
    {apron > 0 && <g opacity={apron} stroke={C.gold}><path d="M-13 -150 L-13 -126 L-25 -120 L-27 -58 L27 -58 L25 -120 L13 -126 L13 -150" fill={GFILL} /><path d="M-14 -92 L14 -92 L14 -74 L-14 -74 Z" strokeWidth={3} /><path d="M-25 -192 Q0 -222 25 -192 L40 -190" fill={GFILL} /></g>}
  </g>
);

// takeaway bag (generic), origin bottom-centre, 84 x 96
const Bag: React.FC<{x: number; y: number; col: string; s?: number; o?: number; r?: number}> = ({x, y, col, s = 1, o = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${r})`} opacity={o} stroke={col} strokeWidth={4} strokeLinejoin="round" fill={col === C.gold ? GFILL : FILL}>
    <path d="M-40 0 L-40 -84 L-32 -92 L-24 -84 L-16 -92 L-8 -84 L0 -92 L8 -84 L16 -92 L24 -84 L32 -92 L40 -84 L40 0 Z" />
    <path d="M-40 -68 L40 -68" strokeWidth={2.5} /><path d="M-16 -30 Q0 -52 16 -30 M-20 -24 L20 -24 M-16 -18 Q0 -8 16 -18" strokeWidth={3} fill="none" />
  </g>
);

const Car: React.FC<{x: number; y: number; col?: string; spin: number; k?: number}> = ({x, y, col = C.white, spin, k = 0}) => (
  <g transform={`translate(${x} ${y})`} stroke={col} strokeWidth={4.5} strokeLinejoin="round" fill={FILL}>
    {k === 0 ? <path d="M-92 -20 L-92 -44 Q-88 -54 -66 -56 L-40 -88 Q-36 -92 -28 -92 L34 -92 Q42 -92 48 -86 L70 -56 Q90 -54 92 -42 L92 -20 Z" /> : <path d="M-92 -20 L-92 -50 Q-88 -58 -72 -60 L-54 -98 Q-50 -104 -40 -104 L80 -104 Q92 -102 92 -90 L92 -20 Z" />}
    <path d={k === 0 ? 'M-46 -58 L-28 -80 L0 -80 L0 -58 Z M12 -58 L12 -80 L32 -80 L50 -58 Z' : 'M-58 -62 L-44 -90 L-6 -90 L-6 -62 Z M8 -62 L8 -90 L76 -90 L76 -62 Z'} fill={C.obsidian} strokeWidth={3} />
    {[-52, 52].map((w) => <g key={w} transform={`translate(${w} -18) rotate(${spin})`}><circle r={18} fill={C.obsidian} /><path d="M-10 0 L10 0 M0 -10 L0 10" strokeWidth={3} /></g>)}
    <path d="M-92 -36 l-6 0" stroke={C.goldHi} strokeWidth={7} />
  </g>
);

// small restaurant elevation; origin = left end of the ground line, 620 wide, 300 tall
const Shop: React.FC<{lit: number; p?: number; col?: string}> = ({lit, p = 1, col = C.gold}) => (
  <g stroke={col} strokeWidth={5} strokeLinejoin="round" fill={FILL}>
    <path d="M0 0 L0 -236 L620 -236 L620 0 Z" {...draw(p)} fillOpacity={p} />
    <path d="M-18 -236 L638 -236 L622 -276 L-2 -276 Z" {...draw(p)} fillOpacity={p} />
    <path d="M40 -190 L250 -190 L250 -60 L40 -60 Z M110 -190 L110 -60 M180 -190 L180 -60" fill={lit > 0.5 ? '#3A3018' : C.obsidian} strokeWidth={4} />
    <path d="M286 0 L286 -176 L376 -176 L376 0" fill={lit > 0.5 ? '#3A3018' : C.obsidian} strokeWidth={4} /><circle cx={362} cy={-84} r={4} />
    <path d="M428 -184 L576 -184 L576 -84 L428 -84 Z" fill={lit > 0.5 ? '#3A3018' : C.obsidian} strokeWidth={4} /><path d="M414 -84 L590 -84" strokeWidth={9} />
    <path d="M24 -190 L266 -190 L278 -158 L12 -158 Z" strokeWidth={4} fill={GFILL} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${66 + i * 42} -190 L${60 + i * 46} -158`} strokeWidth={3} />)}
  </g>
);
const Road: React.FC<{y: number; v?: number}> = ({y, v = 0}) => <g><path d={`M70 ${y} L940 ${y}`} stroke={C.line} strokeWidth={4} /><path d={`M70 ${y + 20} L940 ${y + 20}`} stroke={C.line} strokeWidth={3} strokeDasharray="60 46" strokeDashoffset={v} /></g>;

// ---------- S1 hook: $7.5M, and Sunday is crossed out ----------
const S1: React.FC<{tYear: number; tClosed: number; tSun: number}> = ({tYear, tClosed, tSun}) => {
  const f = useCurrentFrame();
  const shut = prog(f, tClosed, 16);
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const go = f * 5.2;
  return (
    <AbsoluteFill>
      <Kicker text="ONE AVERAGE CHICK-FIL-A" at={-20} />
      <Big x={70} y={392} text="$7.5M" size={196} s={pulse(f, 12, 0.04)} />
      <Label x={694} y={424} w={250} text={'SALES IN\nONE YEAR\n(U.S. 2025)'} align="left" size={30} color={C.white} />
      <Svg>
        {days.map((d, i) => {
          const x = 70 + i * 124; const sun = i === 6; const on = !sun && Math.floor(f / 7) % 6 === i && f < tClosed;
          return <g key={d} transform={`translate(${x + 56} 655) scale(${sun ? pulse(f, tSun, 0.16) : 1}) translate(${-x - 56} -655)`}>
            <rect x={x} y={612} width={112} height={88} rx={10} fill={sun ? C.obsidian : on ? '#3A3018' : GFILL} stroke={sun ? C.white : C.gold} strokeWidth={sun ? 5 : 4} />
            <Tx x={x + 56} y={sun ? 648 : 668} t={d} size={sun ? 24 : 30} mono={false} col={sun ? C.white : C.goldHi} ls={1} />
            {sun && <Tx x={x + 56} y={682} t="CLOSED" size={22} mono={false} col={C.white} ls={0} />}
          </g>;
        })}
        <g transform="translate(160 1046)"><Shop lit={shut > 0.5 ? 0 : 1} /></g>
        {/* sign on the door */}
        <g transform={`translate(491 946) rotate(${Math.sin(f / 9) * 5 * (shut > 0 ? 1 : 0.4)})`}><path d="M-26 -18 L0 -44 L26 -18" stroke={C.white} strokeWidth={3} fill="none" /><rect x={-52} y={-18} width={104} height={44} rx={5} fill={C.obsidian} stroke={C.white} strokeWidth={4} /><Tx x={0} y={14} t={shut > 0.5 ? 'CLOSED' : 'OPEN'} size={24} mono={false} /></g>
        {shut > 0 && <g opacity={shut}>{Array.from({length: 7}, (_, i) => <path key={i} d={`M${590} ${866 + i * 14 * shut} L${734} ${866 + i * 14 * shut}`} stroke={C.white} strokeWidth={4} />)}</g>}
        <Road y={1108} v={-go} />
        <clipPath id="s1c"><rect x={60} y={900} width={890} height={230} /></clipPath>
        <g clipPath="url(#s1c)">{[0, 1, 2, 3].map((i) => {
          const base = ((i * 262 + 130 - go) % 1048 + 1048) % 1048 - 40;
          return <g key={i} opacity={1 - cl((f - tClosed + 4) / 14)}><Car x={base} y={1108} spin={-go * 2} k={i % 2} /></g>;
        })}</g>
      </Svg>
      <Source text="All formats incl. malls · Restaurant Business, Apr 2026" at={6} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S2 bags: 15 vs 8, one bag = $0.5M ----------
const S2: React.FC<{tFour: number}> = ({tFour}) => {
  const f = useCurrentFrame();
  const bag = (i: number, x0: number, col: string, t0: number, step: number, cols: number) => {
    const at = t0 + i * step; const t = cl((f - at) / 9); if (t <= 0) return null;
    const c = i % cols; const r = Math.floor(i / cols); const y1 = 1076 - r * 97;
    const bounce = t >= 1 ? Math.sin(cl((f - at - 9) / 8) * Math.PI) * -7 : 0;
    return <Bag key={`${x0}${i}`} x={x0 + c * 92} y={mix(560, y1, t * t) + bounce} col={col} r={(1 - t) * (c - 1) * 14} o={cl(t * 3)} />;
  };
  return (
    <AbsoluteFill>
      <Kicker text="SALES PER RESTAURANT, 2025" at={0} />
      <Big x={90} y={400} text="$7.5M" size={104} w={400} align="center" /><Label x={90} y={512} w={400} text="CHICK-FIL-A" size={30} />
      <Big x={540} y={400} text="$4.1M" size={104} w={400} align="center" color={C.white} o={prog(f, tFour - 30, 14)} s={pulse(f, tFour + 8, 0.12)} /><Label x={540} y={512} w={400} text={"McDONALD'S"} size={30} color={C.white} />
      <Svg>
        <path d="M110 1084 L470 1084 M560 1084 L920 1084" stroke={C.line} strokeWidth={6} />
        {Array.from({length: 15}, (_, i) => bag(i, 198, C.gold, -8, 3.2, 3))}
        {Array.from({length: 8}, (_, i) => bag(i, 648, C.white, 14, 5.4, 3))}
      </Svg>
      <Label x={540} y={1096} w={400} text="1 BAG = $0.5M" size={24} color={C.dim} />
      <Source text="U.S. averages · Restaurant Business; QSR Magazine, Aug 2026" at={4} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S3 the title: the owner line ----------
const S3: React.FC<{tOp: number; tNot: number; tOwn: number; tRest: number}> = ({tOp, tNot, tOwn, tRest}) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 18); const st = prog(f, tNot, 12); const own = prog(f, tOwn, 10);
  const wr = 'OPERATOR'.slice(0, Math.round(8 * cl((f - 4) / Math.max(8, tOp - 4 + 10))));
  return (
    <AbsoluteFill>
      <Kicker text="WHO OWNS THE RESTAURANT?" at={0} />
      <Svg>
        <path d="M70 1104 L940 1104" stroke={C.line} strokeWidth={4} />
        <Person x={215} y={1100} s={1.75} apron={1} armR={mix(16, 62, st) + Math.sin(f / 8) * 5} armL={mix(16, 62, st) + Math.sin(f / 8 + 1) * 5} />
        {st > 0.5 && <Tx x={215} y={692} t="?" size={84} mono={false} col={C.white} o={cl((f - tNot - 4) / 8)} />}
        <g transform={`rotate(${(1 - p) * 4 + Math.sin(f / 24) * 0.5} 660 740)`}>
          <path d="M400 440 L920 440 L920 1050 L400 1050 Z" fill="rgba(19,35,58,0.95)" stroke={C.gold} strokeWidth={6} {...draw(p)} />
          <path d="M420 460 L900 460 L900 1030 L420 1030 Z" fill="none" stroke={C.goldLo} strokeWidth={2.5} {...draw(p)} />
          <Tx x={660} y={530} t="PROPERTY TITLE" size={38} col={C.gold} ls={5} />
          <g transform="translate(525 720) scale(0.43)"><Shop lit={1} p={1} /></g>
          <path d="M450 752 L870 752" stroke={C.line} strokeWidth={3} />
          <Tx x={450} y={800} t="OWNER" size={28} a="start" col={C.white} ls={4} />
          <Tx x={450} y={866} t={wr} size={58} a="start" mono={false} col={C.white} o={1 - 0.5 * st} ls={2} />
          <path d={`M440 846 L${440 + 340 * st} ${846 - 6 * st}`} stroke={C.white} strokeWidth={8} strokeLinecap="round" opacity={st > 0 ? 1 : 0} />
          <path d="M450 890 L870 890" stroke={C.line} strokeWidth={3} />
          <g transform={`translate(660 956) rotate(-4) scale(${mix(1.7, 1, own) * pulse(f, tRest, 0.06)})`} opacity={own} filter={GLOW}><rect x={-208} y={-42} width={416} height={84} rx={8} fill={GFILL} stroke={C.goldHi} strokeWidth={6} /><Tx x={0} y={19} t="THE COMPANY" size={52} mono={false} col={C.goldHi} ls={2} /></g>
        </g>
      </Svg>
      <Source text="Land may be leased by the company · Fox News, 13 Sep 2026" at={6} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S4 $10,000 in; the building and kitchen stay behind rent tags ----------
const Note: React.FC<{x: number; y: number; r: number; o: number}> = ({x, y, r, o}) => <g transform={`translate(${x} ${y}) rotate(${r})`} opacity={o} stroke={C.white} strokeWidth={4} fill={FILL}><rect x={-54} y={-28} width={108} height={56} rx={5} /><circle r={15} strokeWidth={3} /><Tx x={0} y={8} t="$" size={22} mono={false} /></g>;
const Tag: React.FC<{x: number; y: number; at: number; f: number; t: string}> = ({x, y, at, f, t}) => {
  const p = prog(f, at, 14); if (p <= 0) return null;
  const a = Math.sin((f - at) / 6) * 12 * Math.max(0.25, 1 - (f - at) / 50);
  return <g transform={`translate(${x} ${y - (1 - p) * 60}) rotate(${a})`} opacity={p} filter={GLOW}><path d="M0 0 L0 36" stroke={C.goldHi} strokeWidth={4} /><path d="M-72 66 L-40 36 L40 36 L72 66 L72 128 L-72 128 Z" fill={GFILL} stroke={C.goldHi} strokeWidth={5} strokeLinejoin="round" /><Tx x={0} y={106} t={t} size={40} mono={false} col={C.goldHi} ls={1} /></g>;
};
const S4: React.FC<{tTen: number; tStart: number; tKeeps: number; tBuild: number; tKit: number; tRent: number; tBoth: number}> = ({tTen, tStart, tKeeps, tBuild, tKit, tRent, tBoth}) => {
  const f = useCurrentFrame();
  const lift = prog(f, tKeeps - 14, 24); const b = prog(f, tBuild - 4, 16); const k = prog(f, tKit - 4, 16); const second = f > tKeeps - 8;
  const eq = f > tKit - 4 ? C.goldHi : C.white; const bc = f > tBuild - 4 ? C.goldHi : C.gold;
  const steam = (x: number, y: number, i: number) => { const t = ((f + i * 13) % 40) / 40; return <path key={`${x}${i}`} d={`M${x} ${y - t * 60} q8 -10 0 -20 q-8 -10 0 -20`} stroke={C.white} strokeWidth={3} fill="none" opacity={0.6 * Math.sin(t * Math.PI)} />; };
  return (
    <AbsoluteFill>
      <Kicker text={second ? 'WHAT THE COMPANY KEEPS' : 'WHAT THE OPERATOR PAYS'} at={0} />
      <div style={{opacity: 1 - prog(f, tKeeps - 16, 12)}}><Big x={70} y={392} text="$10,000" size={150} s={pulse(f, tTen + 6, 0.07)} o={prog(f, 2, 10)} /><Label x={70} y={550} w={800} text="FRANCHISE FEE" size={32} align="left" color={C.white} o={prog(f, 4, 10)} /></div>
      <Svg>
        <path d="M70 1104 L940 1104" stroke={C.line} strokeWidth={4} />
        {/* walls (cut-away) */}
        <path d="M150 1100 L150 730 L860 730 L860 1100 Z" fill="rgba(12,23,38,0.85)" stroke={bc} strokeWidth={7} filter={b > 0 && b < 1 ? GLOW : undefined} />
        <path d="M150 1060 L860 1060" stroke={C.line} strokeWidth={3} />
        {/* roof lifts off */}
        <g transform={`translate(0 ${-lift * 118}) rotate(${lift * -2} 505 700)`}><path d="M120 730 L890 730 L862 668 L148 668 Z" fill={GFILL} stroke={bc} strokeWidth={7} strokeLinejoin="round" /><path d="M300 668 L300 636 L380 636 L380 668 M620 668 L620 626 L720 626 L720 668" fill={FILL} stroke={bc} strokeWidth={5} /></g>
        {lift > 0 && [150, 860].map((x) => <path key={x} d={`M${x} 724 L${x} ${730 - lift * 112}`} stroke={C.line} strokeWidth={3} strokeDasharray="10 9" opacity={lift} />)}
        {/* front shutter while closed */}
        <g opacity={1 - lift}><rect x={170} y={750} width={670} height={300} fill={FILL} stroke={C.gold} strokeWidth={4} /><path d="M450 1050 L450 820 L560 820 L560 1050" fill={C.obsidian} stroke={C.gold} strokeWidth={5} /><path d="M200 790 L400 790 L400 950 L200 950 Z M610 790 L810 790 L810 950 L610 950 Z" fill="#3A3018" stroke={C.gold} strokeWidth={4} /></g>
        {/* kitchen */}
        <g opacity={lift} stroke={eq} strokeWidth={5} fill={FILL} strokeLinejoin="round" filter={k > 0 && k < 1 ? GLOW : undefined}>
          <path d="M190 1060 L190 830 L300 830 L300 1060 Z M190 930 L300 930 M284 870 L284 900 M284 960 L284 1000" />
          <path d="M340 1060 L340 940 L520 940 L520 1060 Z M352 940 L352 914 L424 914 L424 940 M438 940 L438 914 L508 914 L508 940" /><path d="M424 926 L448 892 M508 926 L532 892" strokeWidth={7} strokeLinecap="round" />
          <path d="M560 1060 L560 950 L720 950 L720 1060 Z" /><path d="M570 940 L710 940" strokeWidth={10} />{[0, 1, 2].map((i) => <ellipse key={i} cx={600 + i * 42} cy={930 + (i === Math.floor(f / 14) % 3 ? -Math.abs(Math.sin(f / 14 * Math.PI)) * 22 : 0)} rx={17} ry={8} strokeWidth={4} />)}
          <path d="M350 840 L720 840 L690 790 L380 790 Z M500 790 L500 734 L570 734 L570 790" />
          <path d="M760 1060 L760 900 L836 900 L836 1060 M760 950 L836 950 M760 1004 L836 1004" />
          {[388, 473, 600, 680].map((x, i) => steam(x, 900, i))}
        </g>
        {/* ten notes slide through the door */}
        {Array.from({length: 10}, (_, i) => { const t = cl((f - 2 - i * 4.4) / 26); return t <= 0 || t >= 1 ? null : <Note key={i} x={mix(90, 505, t)} y={mix(1010 - (i % 3) * 26, 960, t) - Math.sin(t * Math.PI) * 90} r={(1 - t) * -20 + i * 3} o={cl(t * 5) * cl((1 - t) * 6)} />; })}
        <Person x={102} y={1100} s={0.86} apron={1} armR={60 + Math.sin(f / 4) * (f < tStart ? 14 : 3)} o={1 - lift} />
        <Tag x={262} y={738} at={tRent} f={f} t="RENT" /><Tag x={640} y={1000 - 60} at={tBoth} f={f} t="RENT" />
      </Svg>
      <Label x={150} y={390} w={710} text={'THE BUILDING'} size={36} color={C.goldHi} o={b} /><Label x={150} y={442} w={710} text="+ THE KITCHEN" size={36} color={C.goldHi} o={k} />
      <Source text="Owned or leased by the company · FDD 2021 and 2026" at={6} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S5 100 nuggets = sales ----------
const S5: React.FC<{tFif: number; tSales: number; tHalf: number; tProfit: number; tLeft: number}> = ({tFif, tSales, tHalf, tProfit, tLeft}) => {
  const f = useCurrentFrame();
  const prof = prog(f, tHalf - 12, 12); const cost = prog(f, tSales + 4, 14);
  const nug = (i: number) => {
    const c = i % 10; const r = Math.floor(i / 10); const x0 = 118 + c * 50; const y0 = 560 + r * 50; const appear = cl((f + 6 - (c + r)) / 8);
    const kind = i < 15 ? 'fee' : i >= 92 ? (i < 96 ? 'half' : 'op') : 'cost';
    const at = kind === 'fee' ? tFif - 6 + i * 1.4 : kind === 'half' ? tHalf + 6 + (i - 92) * 3 : tProfit + 6 + (i - 96) * 3;
    const t = kind === 'cost' ? 0 : prog(f, at, 18);
    const tx = kind === 'fee' ? 702 + (i % 5) * 46 : 725 + ((i - 92) % 4) * 50; const ty = kind === 'fee' ? 560 + Math.floor(i / 5) * 42 : kind === 'half' ? 696 : 944;
    const col = kind === 'fee' ? (f > tFif - 10 ? C.goldHi : C.white) : kind === 'cost' ? C.white : prof > 0.5 ? (kind === 'half' ? C.goldHi : C.white) : C.white;
    const x = mix(x0, tx, t); const y = mix(y0, ty, t) - Math.sin(t * Math.PI) * 70; const a = rnd(`n${i}`) * 360;
    return <g key={i} transform={`translate(${x} ${y + (kind !== 'cost' && t === 0 && prof > 0.5 ? Math.sin(f / 3 + i) * 3 : 0)}) rotate(${a}) scale(${appear})`} opacity={kind === 'cost' ? 1 - 0.68 * cost : 1}><path d="M-17 -4 Q-16 -15 -4 -14 Q6 -19 13 -11 Q20 -2 14 8 Q8 17 -4 13 Q-17 13 -17 -4 Z" fill={kind !== 'cost' && col === C.goldHi ? GFILL : FILL} stroke={col} strokeWidth={4} /><path d="M-6 -3 l3 3 M5 4 l3 -3" stroke={col} strokeWidth={3} strokeLinecap="round" /></g>;
  };
  return (
    <AbsoluteFill>
      <Kicker text="WHERE THE SALES GO" at={0} />
      <Big x={670} y={398} text="15%" size={112} w={270} align="center" o={prog(f, tFif - 4, 10)} s={pulse(f, tFif + 8, 0.12)} />
      <Label x={84} y={424} w={540} text={'EVERY NUGGET =\n1% OF SALES'} size={30} color={C.white} align="left" />
      <Svg>
        <path d="M80 524 L610 524 L594 1050 L96 1050 Z" fill="rgba(12,23,38,0.7)" stroke={C.gold} strokeWidth={6} strokeLinejoin="round" {...draw(prog(f, -6, 18))} />
        <path d="M670 524 L940 524 L940 786 L670 786 Z" fill={GFILL} stroke={C.gold} strokeWidth={6} {...draw(prog(f, 2, 18))} />
        <path d="M670 882 L940 882 L940 1050 L670 1050 Z" fill={FILL} stroke={C.white} strokeWidth={5} {...draw(prog(f, 6, 18))} />
        {Array.from({length: 100}, (_, i) => nug(i))}
        <g opacity={prof}><path d="M190 1000 L590 1000" stroke={C.goldHi} strokeWidth={0} /></g>
        <Tx x={805} y={766} t="THE COMPANY" size={26} col={C.goldHi} ls={2} /><Tx x={805} y={1030} t="THE OPERATOR" size={26} ls={2} />
        <Tx x={805} y={840} t="½ PROFIT EACH" size={31} mono={false} col={C.goldHi} o={prog(f, tHalf, 12)} ls={0} />
        <rect x={128} y={748} width={434} height={62} rx={8} fill={C.obsidian} opacity={0.85 * cost} /><Tx x={345} y={790} t="FOOD · WAGES · RENT" size={34} mono={false} col={C.white} o={cost} ls={1} />
      </Svg>
      <Label x={80} y={1068} w={860} text={f > tLeft - 8 ? 'THESE TWO FEES: $3.57B IN 2022' : 'PROFIT SIZE IS ILLUSTRATIVE'} size={f > tLeft - 8 ? 34 : 24} color={f > tLeft - 8 ? C.goldHi : C.dim} o={f > tLeft - 8 ? prog(f, tLeft - 8, 10) : prof} />
      <Source text="15% is net of equipment rent · audited accounts, 2022" at={6} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S6 tear-off calendar, and a FOR SALE sign that never goes up ----------
const S6: React.FC<{tOut: number; tDec: number; tRen: number; tNever: number; tSold: number}> = ({tOut, tDec, tRen, tNever, tSold}) => {
  const f = useCurrentFrame();
  const tears = [6, 14, tOut + 4, tRen - 8]; // pages 28, 29, 30, 31 leave
  const ren = f >= tRen - 4; const sale = prog(f, tRen + 18, 14); const x1 = prog(f, tNever, 8); const x2 = prog(f, tNever + 6, 8);
  const page = (n: string, m: string, gold: boolean) => <g><rect x={-190} y={-200} width={380} height={420} rx={14} fill={gold ? GFILL : FILL} stroke={gold ? C.goldHi : C.white} strokeWidth={6} /><path d="M-190 -110 L190 -110" stroke={gold ? C.goldHi : C.white} strokeWidth={4} /><Tx x={0} y={-134} t={m} size={50} mono={false} col={gold ? C.goldHi : C.white} ls={4} /><Tx x={0} y={110} t={n} size={230} mono={false} col={gold ? C.goldHi : C.white} ls={-6} /></g>;
  const cur = tears.filter((t) => f >= t).length;
  return (
    <AbsoluteFill>
      <Kicker text="THE CONTRACT" at={0} />
      <Svg>
        <g transform="translate(320 660)">
          <rect x={-206} y={-236} width={412} height={476} rx={18} fill={C.obsidian} stroke={C.gold} strokeWidth={6} />
          {cur >= 4 ? page('1', 'JANUARY', true) : page(['28', '29', '30', '31'][cur], 'DECEMBER', cur === 3)}
          {tears.map((t, i) => { const q = cl((f - t) / 24); return q <= 0 || q >= 1 ? null : <g key={i} transform={`translate(${q * 120} ${q * q * 560}) rotate(${q * 50})`} opacity={1 - q}>{page(['28', '29', '30', '31'][i], 'DECEMBER', i === 3)}</g>; })}
          {[-110, 0, 110].map((x) => <path key={x} d={`M${x} -262 L${x} -206`} stroke={C.goldHi} strokeWidth={12} strokeLinecap="round" />)}
        </g>
        {/* renewal loop */}
        <g transform={`translate(740 560) rotate(${ren ? (f - tRen) * 4 : 0})`} opacity={prog(f, tRen - 6, 10)} stroke={C.goldHi} strokeWidth={10} fill="none" strokeLinecap="round" filter={GLOW}><path d="M-70 -20 A74 74 0 0 1 62 -40 M70 20 A74 74 0 0 1 -62 40" /><path d="M62 -40 l4 -34 M62 -40 l-34 -4 M-62 40 l-4 34 M-62 40 l34 4" /></g>
        {/* countdown ring before renewal */}
        <g transform="translate(740 560)" opacity={1 - prog(f, tRen - 12, 8)}><circle r={84} stroke={C.line} strokeWidth={12} fill="none" /><circle r={84} stroke={C.gold} strokeWidth={12} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={cl(f / Math.max(1, tRen - 12))} transform="rotate(-90)" /><Tx x={0} y={12} t="1 YEAR" size={36} mono={false} col={C.goldHi} /></g>
        {/* for sale */}
        <g transform={`translate(740 ${mix(1180, 1104, sale)}) rotate(${Math.sin(f / 10) * 1.6})`} opacity={sale}>
          <path d="M0 0 L0 -270" stroke={C.white} strokeWidth={12} strokeLinecap="round" /><rect x={-165} y={-310} width={330} height={150} rx={10} fill={FILL} stroke={C.white} strokeWidth={6} /><Tx x={0} y={-212} t="FOR SALE" size={60} mono={false} ls={1} />
          <path d={`M-178 -322 L${-178 + 356 * x1} ${-322 + 174 * x1}`} stroke={C.goldHi} strokeWidth={14} strokeLinecap="round" opacity={x1 > 0 ? 1 : 0} filter={GLOW} /><path d={`M178 -322 L${178 - 356 * x2} ${-322 + 174 * x2}`} stroke={C.goldHi} strokeWidth={14} strokeLinecap="round" opacity={x2 > 0 ? 1 : 0} filter={GLOW} />
        </g>
        <path d="M70 1108 L940 1108" stroke={C.line} strokeWidth={4} />
      </Svg>
      <Label x={80} y={926} w={480} text={ren ? 'RENEWS FOR ONE YEAR,\nUNLESS 30 DAYS’ NOTICE' : `EXPIRES ${f > tDec - 6 ? '31 DECEMBER' : 'EVERY YEAR'}`} size={29} color={ren ? C.goldHi : C.white} />
      <Label x={80} y={1036} w={480} text="NO SALE, NO TRANSFER" size={29} color={C.white} o={prog(f, tSold - 4, 10)} />
      <Source text="Operator FDD, Mar 2021, Item 17; 2026 summaries agree" at={6} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S7 time card ----------
const S7: React.FC<{tWork: number; tFull: number}> = ({tWork, tFull}) => {
  const f = useCurrentFrame();
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const a = f * 13;
  return (
    <AbsoluteFill>
      <Kicker text="THE OPERATOR'S JOB" at={0} />
      <Svg>
        {/* wall clock */}
        <g transform="translate(270 570)"><circle r={150} fill={FILL} stroke={C.gold} strokeWidth={8} /><circle r={130} fill="none" stroke={C.goldLo} strokeWidth={2.5} />{Array.from({length: 12}, (_, i) => <path key={i} d="M0 -122 L0 -104" stroke={C.gold} strokeWidth={i % 3 === 0 ? 9 : 4} transform={`rotate(${i * 30})`} />)}<path d="M0 12 L0 -66" stroke={C.white} strokeWidth={12} strokeLinecap="round" transform={`rotate(${a / 12 + 270})`} /><path d="M0 16 L0 -98" stroke={C.goldHi} strokeWidth={8} strokeLinecap="round" transform={`rotate(${a})`} /><circle r={10} fill={C.goldHi} /></g>
        {/* operator behind the counter, handing out trays */}
        <Person x={270} y={1090} s={1.5} apron={1} armR={70 + Math.sin(f / 5) * 18} armL={40 + Math.sin(f / 5 + 2) * 18} />
        <path d="M70 1000 L470 1000 L470 1104 L70 1104 Z" fill={FILL} stroke={C.gold} strokeWidth={6} /><path d="M56 1000 L484 1000" stroke={C.gold} strokeWidth={14} strokeLinecap="round" />
        {[0, 1, 2].map((i) => { const x = ((i * 160 + f * 4) % 480); return <g key={i} transform={`translate(${70 + x * 0.83} 992)`} opacity={Math.sin((x / 480) * Math.PI)}><path d="M-40 0 L40 0 L34 -12 L-34 -12 Z" fill={FILL} stroke={C.white} strokeWidth={4} /><path d="M-20 -14 Q0 -44 20 -14 Z" fill={GFILL} stroke={C.white} strokeWidth={4} /></g>; })}
        {/* card */}
        <path d="M540 410 L930 410 L930 1104 L540 1104 Z" fill="rgba(19,35,58,0.95)" stroke={C.white} strokeWidth={6} strokeLinejoin="round" {...draw(prog(f, -6, 16))} />
        <Tx x={735} y={470} t="TIME CARD" size={40} mono={false} ls={3} /><path d="M540 496 L930 496" stroke={C.white} strokeWidth={4} />
        {days.map((d, i) => { const at = 6 + i * ((tFull - 2) / 6); const p = prog(f, at, 7); const y = 552 + i * 84; return <g key={d}><Tx x={572} y={y + 12} t={d} size={34} a="start" ls={2} /><path d={`M550 ${y + 38} L920 ${y + 38}`} stroke={C.line} strokeWidth={3} /><g transform={`translate(795 ${y}) rotate(-3) scale(${mix(1.6, 1, p)})`} opacity={p}><rect x={-105} y={-27} width={210} height={54} rx={7} fill={GFILL} stroke={C.gold} strokeWidth={4} /><Tx x={0} y={12} t="FULL DAY" size={34} mono={false} col={C.goldHi} /></g></g>; })}
        <Tx x={735} y={1078} t="SUN   CLOSED" size={32} col={C.dim} ls={2} />
      </Svg>
      <Label x={70} y={766} w={1} text="" />
      <Source text="“devote your full time…” · FDD 2021, Item 15" at={4} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S8 the crowd at the door ----------
const S8: React.FC<{tTens: number; tFewer: number; tOne: number; tIn: number}> = ({tTens, tFewer, tOne, tIn}) => {
  const f = useCurrentFrame();
  const dim = prog(f, tFewer, 22); const pick = prog(f, tOne - 4, 10); const walk = prog(f, tOne + 6, Math.max(14, tIn - tOne + 8)); const open = prog(f, tOne - 4, 16);
  const ppl: React.ReactNode[] = [];
  for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
    const d = r / 9; const s = mix(0.34, 0.74, d); const gap = mix(54, 80, d); const y = mix(790, 1112, d * d * 0.45 + d * 0.55);
    const x = 505 + (c - 4.5) * gap + (r % 2 ? gap * 0.22 : -gap * 0.22); const i = r * 10 + c; const star = r === 5 && c === 5; if (star) continue;
    const inn = cl((f + 22 - (9 - r) * 2 - rnd(`p${i}`) * 14) / 12);
    ppl.push(<Person key={i} x={x} y={y + (1 - inn) * 50 + Math.sin(f / 4 + i * 1.7) * 4} s={s} o={inn * (1 - 0.8 * dim)} sw={5.5} armR={18 + Math.sin(f / 5 + i) * 16} armL={18} />);
  }
  const d = 5 / 9; const sx = 505 + 0.5 * mix(54, 80, d) + mix(54, 80, d) * 0.22; const sy = mix(790, 1112, d * d * 0.45 + d * 0.55);
  return (
    <AbsoluteFill>
      <Kicker text="THE APPLICANTS" at={0} />
      <Big x={70} y={392} text={f < tFewer - 4 ? 'TENS OF' : '< 1 IN 100'} size={84} o={f < tFewer - 4 ? prog(f, 0, 10) : prog(f, tFewer - 4, 10)} s={pulse(f, f < tFewer ? tTens + 6 : tOne + 10, 0.06)} color={f < tFewer - 4 ? C.white : C.goldHi} w={560} />
      <Big x={70} y={484} text={f < tFewer - 4 ? 'THOUSANDS' : 'GET IN'} size={84} o={f < tFewer - 4 ? prog(f, 4, 10) : prog(f, tFewer, 10)} color={f < tFewer - 4 ? C.white : C.goldHi} w={560} />
      <Svg>
        {/* door */}
        <g><rect x={688} y={404} width={196} height={300} fill={C.obsidian} stroke={C.gold} strokeWidth={8} /><rect x={698} y={414} width={176 * open} height={286} fill="#4A3C1C" filter={open > 0 ? GLOW : undefined} /><path d={`M698 414 L${698 + 176 * (1 - open * 0.75)} ${414 + 22 * open} L${698 + 176 * (1 - open * 0.75)} ${700 + 18 * open} L698 700 Z`} fill={FILL} stroke={C.gold} strokeWidth={5} /><path d="M660 704 L912 704" stroke={C.gold} strokeWidth={8} /></g>
        {ppl}
        <Person x={mix(sx, 800, walk)} y={mix(sy, 700, walk) - Math.abs(Math.sin(f / 4)) * 6 * (walk > 0 && walk < 1 ? 1 : 0.4)} s={mix(0.56, 0.9, walk)} col={pick > 0 ? C.goldHi : C.white} glow={pick > 0} step={walk > 0 && walk < 1 ? Math.sin(f / 3) : 0} sw={5.5} apron={walk > 0.85 ? cl((walk - 0.85) / 0.1) : 0} />
      </Svg>
      <Source text="Food Republic, Apr 2026 (40,000+ apply); Fox News, Sep 2026 (~200 of ~100,000)" at={6} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S9 payoff: FOR SALE turns into OPERATOR WANTED ----------
const S9: React.FC<{tSell: number; tRest: number; tCh: number; tRun: number; end: number}> = ({tSell, tRest, tCh, tRun, end}) => {
  const f = useCurrentFrame();
  const fl = cl((f - tCh + 8) / 16); const face = fl < 0.5; const sc = Math.abs(Math.cos(fl * Math.PI)); const xp = prog(f, tSell, 12);
  const wm = prog(f, end - 46, 14);
  const scan = [125, 307, 490, 672, 855]; const land = prog(f, tCh + 2, tRun - tCh + 2);
  const spot = f < tCh + 2 ? 505 + Math.sin(f / 11) * 375 : mix(505 + Math.sin((tCh + 2) / 11) * 375, 672, land); const got = prog(f, tRun + 2, 12);
  return (
    <AbsoluteFill>
      <Kicker text="WHAT IT REALLY DOES" at={0} />
      <Svg>
        <path d="M250 396 L250 452 M760 396 L760 452" stroke={C.goldLo} strokeWidth={6} /><path d="M170 396 L840 396" stroke={C.gold} strokeWidth={10} strokeLinecap="round" />
        <g transform={`translate(505 552) scale(1 ${Math.max(0.03, sc)}) rotate(${Math.sin(f / 14) * 1.1})`} filter={!face ? GLOW : undefined}>
          <rect x={-350} y={-104} width={700} height={208} rx={14} fill={face ? FILL : GFILL} stroke={face ? C.white : C.goldHi} strokeWidth={8} />
          {face ? <g><Tx x={0} y={-12} t="RESTAURANT" size={78} mono={false} ls={2} /><Tx x={0} y={72} t="FOR SALE" size={78} mono={false} ls={2} /><path d={`M-320 66 L${-320 + 640 * xp} ${66 - 130 * xp}`} stroke={C.white} strokeWidth={10} strokeLinecap="round" opacity={xp > 0 ? 1 : 0} /></g> : <g><Tx x={0} y={-12} t="OPERATOR" size={84} mono={false} ls={2} col={C.goldHi} /><Tx x={0} y={74} t="WANTED" size={84} mono={false} ls={2} col={C.goldHi} /></g>}
        </g>
        <path d={`M${spot - 26} 668 L${spot + 26} 668 L${spot + 96} 1092 L${spot - 96} 1092 Z`} fill="rgba(243,223,169,0.16)" /><ellipse cx={spot} cy={1094} rx={96} ry={18} fill="rgba(243,223,169,0.25)" />
        {scan.map((x, i) => { const on = Math.abs(spot - x) < 80; const win = i === 3 && got > 0; const inn = prog(f, i * 3 - 4, 14); return <Person key={i} x={x} y={1092 + (1 - inn) * 40 - (win ? Math.sin(got * Math.PI) * 26 : 0)} s={1.42} o={inn * (got > 0 && i !== 3 ? 1 - 0.6 * got : 1)} col={on ? C.goldHi : C.white} apron={i === 3 ? got : 0} glow={win} armR={win ? 12 + 130 * got + Math.sin(f / 5) * 8 : 12 + Math.sin(f / 9 + i) * 5} armL={12 + Math.sin(f / 9 + i) * 5} />; })}
        {/* key lands in the raised hand */}
        {got > 0 && <g transform={`translate(${mix(672, 748, got)} ${mix(690, 798, got)}) rotate(${mix(-90, 20, got) + Math.sin(f / 5) * 6})`} stroke={C.goldHi} strokeWidth={7} fill="none" strokeLinecap="round" filter={GLOW}><circle r={17} /><path d="M17 0 L62 0 M48 0 L48 14 M60 0 L60 16" /></g>}
        <path d="M70 1104 L940 1104" stroke={C.line} strokeWidth={4} />
      </Svg>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1152, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm}}>CORPORATE BLUEPRINT</div>
      {tRest < 0 && null}
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const ChickfilaOperatorDeal: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, w: string, n = 0) => WT(`L${i + 1}`, w, n) - cut[i];
  const scenes = [
    <S1 tYear={r(0, 'year')} tClosed={r(0, 'closed')} tSun={r(0, 'sunday')} />,
    <S2 tFour={r(1, '$4')} />,
    <S3 tOp={r(2, 'operator')} tNot={r(2, "doesn't")} tOwn={r(2, 'own')} tRest={r(2, 'restaurant')} />,
    <S4 tTen={r(3, '$10,000')} tStart={r(3, 'start')} tKeeps={r(3, 'keeps')} tBuild={r(3, 'building')} tKit={r(3, 'kitchen')} tRent={r(3, 'rent')} tBoth={r(3, 'both')} />,
    <S5 tFif={r(4, '15%')} tSales={r(4, 'sales')} tHalf={r(4, 'half')} tProfit={r(4, 'profit')} tLeft={r(4, 'left')} />,
    <S6 tOut={r(5, 'out')} tDec={r(5, 'december')} tRen={r(5, 'renewed')} tNever={r(5, 'never')} tSold={r(5, 'sold')} />,
    <S7 tWork={r(6, 'work')} tFull={r(6, 'full')} />,
    <S8 tTens={r(7, 'tens')} tFewer={r(7, 'fewer')} tOne={r(7, 'one')} tIn={r(7, 'in', 1)} />,
    <S9 tSell={r(8, 'sell')} tRest={r(8, 'restaurants')} tCh={r(8, 'chooses')} tRun={r(8, 'run')} end={durationInFrames - cut[8]} />,
  ];
  const glowY = [800, 820, 740, 860, 780, 680, 760, 900, 800];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.10 - 0.05 * speech(fr));
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + (i === 8 ? 40 : 10), 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.08}px) scale(${1 + (f - cut[i]) * 0.00012})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/chickfila-operator-deal/vo.wav')} />
      <Audio src={staticFile('sfx/px_unsolved-story-documentary-music.mp3')} volume={music} />
      {[2, 4, 6, 8].map((i) => <SFX key={i} at={cut[i] - 20} file="whoosh.wav" vol={0.055} />)}
      <SFX at={WT('L1', 'sunday') + 16} file="stamp.wav" vol={0.06} />
      <SFX at={WT('L3', 'own') + 14} file="stamp.wav" vol={0.06} />
      <SFX at={WT('L4', 'start') + 12} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L4', 'both') + 14} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L5', 'left') + 14} file="cb_tick.wav" vol={0.15} />
      <SFX at={WT('L6', 'sold') + 14} file="stamp.wav" vol={0.06} />
      <SFX at={WT('L8', 'in', 1) + 14} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L9', 'them') + 14} file="shimmer.wav" vol={0.09} />
    </AbsoluteFill>
  );
};
