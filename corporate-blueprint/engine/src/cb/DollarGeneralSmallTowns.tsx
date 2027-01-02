// Corporate Blueprint #036 — Dollar General: small stores in small towns
// Sources: Dollar General FY2025 results release (Business Wire, 12 Mar 2026): 20,893 stores at 30 Jan 2026; net sales $42.7B; operating
//  profit $2.2B. Dollar General 10-K for the fiscal year ended 30 Jan 2026 (filed Mar 2026): stores average ~7,500 sq ft of selling space;
//  ~80% of stores in towns of 20,000 or fewer people; "low-cost, no frills building"; a store manager, one or more assistant managers and four
//  or more sales associates; "relatively limited number of items per category"; "Purchasing large volumes"; ~75% of the U.S. population within
//  five miles of a store; operating profit 5.16% of net sales. Walmart 10-K FY ended 31 Jan 2026: Walmart U.S. 4,611 retail units;
//  supercenters average 178,000 sq ft; Walmart U.S. segment operating income 5.2% of net sales.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './dollar-general-small-towns.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const DG_FRAMES = Math.round((vo.lines[vo.lines.length - 1].end + 1.0) * FPS);
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9$€.,%'-]/g, '').startsWith(w.toLowerCase()));
  if (!xs.length) throw new Error(`no word ${w} in ${id}`);
  return Math.round(xs[Math.min(nth, xs.length - 1)].s * FPS);
};
const LS = (id: string) => Math.round(vo.lines.find((l) => l.id === id)!.start * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const FILL = '#13233A';
const GFILL = '#2A2417';
const pulse = (f: number, at: number, k = 0.025) => 1 + k * Math.max(0, 1 - Math.abs(f - at) / 9);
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
const Stamp: React.FC<{x: number; y: number; t: string; p: number; rot?: number; w?: number}> = ({x, y, t, p, rot = -8, w = 300}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 + (1 - p) * 0.6})`} opacity={p}>
    <rect x={-w / 2} y={-34} width={w} height={68} rx={8} fill={C.navy} fillOpacity={0.7} stroke={C.goldHi} strokeWidth={5} />
    <Tx x={0} y={11} t={t} size={30} col={C.goldHi} ls={5} />
  </g>
);


// ---------- drawings ----------
// small-box store (front): local box −w/2..w/2, height h, bottom at y=0
const Shop: React.FC<{x: number; y: number; s?: number; on?: number; p?: number; col?: string}> = ({x, y, s = 1, on = 1, p = 1, col}) => {
  const c = col ?? (on > 0.5 ? C.goldHi : C.line);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" fill="none" opacity={0.45 + 0.55 * Math.max(on, 0)}>
      <rect x={-22} y={-30} width={44} height={30} rx={2} fill={on > 0.5 ? GFILL : FILL} fillOpacity={cl(p * 1.5 - 0.5)} stroke={c} strokeWidth={2.6 / s} {...draw(p)} />
      <rect x={-24} y={-38} width={48} height={9} fill={on > 0.5 ? C.gold : 'none'} fillOpacity={0.55 * cl(p * 1.5 - 0.5)} stroke={c} strokeWidth={2.2 / s} opacity={p} />
      <rect x={-6} y={-16} width={12} height={16} stroke={c} strokeWidth={2 / s} opacity={p} />
      <rect x={-18} y={-22} width={9} height={8} stroke={c} strokeWidth={1.6 / s} opacity={p} />
      <rect x={9} y={-22} width={9} height={8} stroke={c} strokeWidth={1.6 / s} opacity={p} />
    </g>
  );
};
// big-box store (front): wide, tall, with a deep band and a car park
const BigBox: React.FC<{x: number; y: number; s?: number; p?: number; col?: string}> = ({x, y, s = 1, p = 1, col = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" fill="none">
    <rect x={-110} y={-70} width={220} height={70} rx={3} fill={FILL} fillOpacity={cl(p * 1.5 - 0.5)} stroke={col} strokeWidth={3 / s} {...draw(p)} />
    <rect x={-40} y={-92} width={80} height={24} fill={FILL} stroke={col} strokeWidth={2.6 / s} opacity={p} />
    <rect x={-16} y={-34} width={32} height={34} stroke={col} strokeWidth={2.4 / s} opacity={p} />
    {[-90, -70, -50, 50, 70, 90].map((k) => <path key={k} d={`M${k} -52 L${k} -20`} stroke={C.line} strokeWidth={2 / s} opacity={p} />)}
    {[-100, -80, -60, -40, -20, 0, 20, 40, 60, 80, 100].map((k) => <path key={`c${k}`} d={`M${k} 10 L${k - 6} 26`} stroke={C.line} strokeWidth={2 / s} opacity={p} />)}
  </g>
);
const House: React.FC<{x: number; y: number; s?: number; p?: number; col?: string; lit?: number}> = ({x, y, s = 1, p = 1, col = C.white, lit = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinejoin="round">
    <path d="M-16 0 L-16 -20 L0 -34 L16 -20 L16 0 Z" fill={FILL} fillOpacity={cl(p * 1.5 - 0.5)} stroke={col} strokeWidth={2.4 / s} {...draw(p)} />
    <rect x={-5} y={-16} width={10} height={9} fill={lit > 0 ? C.goldHi : 'none'} fillOpacity={lit} stroke={col} strokeWidth={1.6 / s} opacity={p} />
  </g>
);
const Tower: React.FC<{x: number; y: number; h: number; w?: number; p?: number; col?: string}> = ({x, y, h, w = 22, p = 1, col = C.white}) => (
  <g transform={`translate(${x} ${y})`} fill="none">
    <rect x={-w / 2} y={-h} width={w} height={h} fill={FILL} fillOpacity={cl(p * 1.5 - 0.5)} stroke={col} strokeWidth={2.2} {...draw(p)} />
    {Array.from({length: Math.floor(h / 14) - 1}, (_, k) => <path key={k} d={`M${-w / 2 + 5} ${-h + 10 + k * 14} L${w / 2 - 5} ${-h + 10 + k * 14}`} stroke={C.line} strokeWidth={1.6} opacity={p} />)}
  </g>
);
// stick figure; hat = manager
const Person: React.FC<{x: number; y: number; s?: number; o?: number; col?: string; hat?: boolean}> = ({x, y, s = 1, o = 1, col = C.white, hat}) => (
  <g transform={`translate(${x} ${y + (1 - o) * 14}) scale(${s})`} opacity={o} stroke={col} strokeWidth={4 / s} fill="none" strokeLinecap="round">
    <circle cx={0} cy={-58} r={11} fill={FILL} />
    {hat && <path d="M-13 -67 L13 -67 M-8 -67 L-6 -76 L6 -76 L8 -67" strokeWidth={3 / s} />}
    <path d="M0 -46 L0 -18 M0 -40 L-14 -26 M0 -40 L14 -26 M0 -18 L-10 0 M0 -18 L10 0" />
  </g>
);
const Car: React.FC<{x: number; y: number; s?: number; col?: string; o?: number}> = ({x, y, s = 1, col = C.goldHi, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="none" stroke={col} strokeWidth={3 / s} strokeLinejoin="round">
    <path d="M-24 -8 L-24 -18 L-12 -18 L-6 -28 L10 -28 L16 -18 L24 -18 L24 -8 Z" fill={GFILL} />
    <circle cx={-13} cy={-6} r={5} fill={C.navy} /><circle cx={13} cy={-6} r={5} fill={C.navy} />
  </g>
);

// ---------- scenes ----------
const S1: React.FC<{tStores: number; tWalmart: number; tCount: number}> = ({tStores, tWalmart, tCount}) => {
  const f = useCurrentFrame();
  const n = 20 + 22 * prog(f, 0, Math.max(60, tWalmart - 6));
  const w = 9.2 * prog(f, tWalmart - 8, 20);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 1 · STORE COUNT" at={-20} />
      <Svg>
        {Array.from({length: 42}, (_, k) => <Shop key={k} x={100 + (k % 14) * 62} y={750 + Math.floor(k / 14) * 72} on={cl(n - k)} s={1.15} />)}
        {Array.from({length: 9}, (_, k) => <Shop key={`w${k}`} x={100 + k * 62} y={1030} s={1.15} on={1} col={C.white} p={cl(w - k)} />)}
        <path d="M70 1044 L940 1044" stroke={C.line} strokeWidth={2} opacity={prog(f, tWalmart - 8, 12)} />
        <Tx x={70} y={1084} a="start" t={'WALMART U.S. · 4,611 · 31 JAN 2026'} size={22} col={C.white} ls={2} o={prog(f, tWalmart - 6, 12)} />
        <Tx x={940} y={1084} a="end" t={'1 ICON ≈ 500 STORES'} size={20} col={C.dim} ls={2} o={prog(f, tWalmart, 12)} />
        <path d="M70 910 L940 910" stroke={C.line} strokeWidth={2} />
        <Tx x={940} y={946} a="end" t={'×4.5 (OUR MATH)'} size={22} col={C.gold} ls={2} o={prog(f, tCount - 20, 12)} />
      </Svg>
      <Big x={70} y={410} text="20,893" size={190} w={870} s={pulse(f, 8)} />
      <Label x={70} y={610} w={870} align="left" size={24} color={C.gold} text={'DOLLAR GENERAL STORES · 30 JAN 2026'} />
      <Source text={'DG FY2025 results, 12 Mar 2026 (incl. a few in Mexico) · Walmart 10-K FY2026, Item 2'} at={-12} y={1150} />
    </AbsoluteFill>
  );
};

const TOWNS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const S2: React.FC<{t80: number; tTowns: number; tFewer: number}> = ({t80, tTowns, tFewer}) => {
  const f = useCurrentFrame();
  const lit = 8 * prog(f, -2, Math.max(30, tFewer + 6));
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 2 · WHERE THEY ARE" at={0} />
      <Label x={70} y={420} w={870} align="left" size={30} color={C.white} text={'EVERY 10 STORES:'} o={prog(f, -4, 10) * (1 - prog(f, t80 - 8, 6))} />
      <Big x={70} y={400} text="80%" size={190} w={500} o={prog(f, t80 - 4, 6)} s={pulse(f, t80 + 4)} />
      <Label x={560} y={430} w={380} align="left" size={24} color={C.gold} text={'IN TOWNS OF\n20,000 PEOPLE\nOR FEWER'} o={prog(f, tTowns - 6, 10)} />
      <Svg>
        {TOWNS.map((k) => {
          const cx = 70 + (k % 5) * 174 + 80; const cy = 700 + Math.floor(k / 5) * 190; const small = k !== 4 && k !== 7;
          const on = small ? cl(lit - [0, 1, 2, 3, 0, 4, 5, 0, 6, 7][k]) : 0;
          const pc = prog(f, -6 + k * 2, 14);
          return <g key={k}>
            <rect x={cx - 80} y={cy - 80} width={160} height={170} rx={12} fill={on > 0.5 ? GFILL : FILL} fillOpacity={0.6} stroke={on > 0.5 ? C.gold : C.line} strokeWidth={3} {...draw(pc)} />
            {small ? <>
              <House x={cx - 48} y={cy + 30} s={0.8} p={pc} col={on > 0.5 ? C.gold : C.white} lit={on} />
              <House x={cx + 50} y={cy + 24} s={0.7} p={pc} col={on > 0.5 ? C.gold : C.white} lit={on} />
              <Shop x={cx} y={cy + 40} s={1.1} on={on > 0.5 ? 1 : 0.2} p={pc} />
              <Tx x={cx} y={cy + 76} t={'≤20K'} size={16} col={on > 0.5 ? C.goldHi : C.dim} ls={2} o={pc} />
            </> : <>
              {[-50, -26, 0, 24, 48].map((dx, i) => <Tower key={i} x={cx + dx} y={cy + 40} h={[70, 100, 120, 90, 60][i]} p={pc} />)}
              <Shop x={cx} y={cy + 62} s={0.6} on={0.2} p={pc} />
              <Tx x={cx} y={cy + 76} t={'CITY'} size={16} col={C.dim} ls={2} o={pc} />
            </>}
          </g>;
        })}
      </Svg>
      <Source text={'Dollar General 10-K, fiscal year ended 30 Jan 2026: ~80% of stores in towns of 20,000 or fewer people'} at={-6} y={1150} />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tMoney: number; tFew: number}> = ({tMoney, tFew}) => {
  const f = useCurrentFrame();
  const carX = interpolate(f, [0, 110], [110, 900], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 3 · THE QUESTION" at={0} />
      <Svg>
        <path d="M70 1060 L940 1060" stroke={C.line} strokeWidth={3} />
        <path d="M70 1100 L940 1100" stroke={C.white} strokeWidth={3} strokeDasharray="26 22" strokeDashoffset={-f * 2} opacity={0.5} />
        {[[120, 1050, 1], [250, 1050, 0.8], [790, 1050, 0.9], [900, 1050, 0.7]].map(([x, y, s], k) => <House key={k} x={x} y={y} s={s * 2} p={prog(f, -6 + k * 3, 12)} lit={0.6 + 0.4 * Math.sin(f / 8 + k)} />)}
        <Shop x={505} y={1058} s={3.6} on={1} p={1} />
        <Car x={carX} y={1124} s={1.5} col={C.white} />
        <text x={505} y={760} textAnchor="middle" fontFamily={SERIF} fontSize={380} fill={C.goldHi} opacity={prog(f, -4, 10)} style={{filter: GLOW}} transform={`translate(0 ${Math.sin(f / 10) * 6})`}>?</text>
        {[0, 1, 2].map((k) => { const t = ((f / 40 + k / 3) % 1); return <g key={k} opacity={prog(f, tMoney - 6, 8) * (1 - t)}><circle cx={505 + (k - 1) * 120} cy={880 - t * 120} r={24} fill={GFILL} stroke={C.gold} strokeWidth={3} /><Tx x={505 + (k - 1) * 120} y={889 - t * 120} t="$" size={26} col={C.goldHi} mono={false} /></g>; })}
      </Svg>
      <Label x={70} y={440} w={870} align="left" size={26} color={C.gold} text={'FEW PEOPLE · ONE STORE'} o={prog(f, tFew - 6, 10)} />
    </AbsoluteFill>
  );
};

// areas to scale: 178,000 vs 7,500 → side ratio sqrt(23.73) = 4.87
const BIG = 540; const SMALL = BIG / Math.sqrt(178000 / 7500);
const S4: React.FC<{tSuper: number; t178: number; tDG: number; t75: number}> = ({tSuper, t178, tDG, t75}) => {
  const f = useCurrentFrame();
  const pb = prog(f, tSuper - 4, 30);
  const ps = prog(f, -6, 14);
  const bx = 70; const by = 480;
  const sx = 940 - SMALL - 70; const sy = by + BIG - SMALL;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4 · STORE SIZE" at={0} />
      <Svg>
        <rect x={bx} y={by} width={BIG} height={BIG} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="14 12" opacity={prog(f, -6, 12) * (1 - pb)} />
        <rect x={bx} y={by} width={BIG} height={BIG} fill={FILL} fillOpacity={cl(pb * 1.5 - 0.5) * 0.8} stroke={C.white} strokeWidth={4} {...draw(pb)} />
        {Array.from({length: 8}, (_, k) => <path key={k} d={`M${bx + 30} ${by + 60 + k * 60} L${bx + BIG - 30} ${by + 60 + k * 60}`} stroke={C.line} strokeWidth={3} opacity={0.35 + 0.65 * cl(((f - tSuper) / Math.max(30, t75 - tSuper)) * 9 - k)} />)}
        <Tx x={bx + BIG / 2} y={by + BIG - 28} t={'WALMART SUPERCENTER · AVG'} size={20} col={C.white} ls={2} o={pb} />
        <rect x={sx} y={sy} width={SMALL} height={SMALL} fill={GFILL} fillOpacity={cl(ps * 1.5 - 0.5)} stroke={C.goldHi} strokeWidth={4} {...draw(ps)} style={{filter: f > tDG ? GLOW : undefined}} />
        {[0, 1, 2].map((k) => <path key={k} d={`M${sx + 14} ${sy + 28 + k * 28} L${sx + SMALL - 14} ${sy + 28 + k * 28}`} stroke={C.gold} strokeWidth={3} opacity={ps} />)}
        <Tx x={sx + SMALL / 2} y={sy + SMALL + 34} t={'DOLLAR GENERAL'} size={20} col={C.gold} ls={2} o={ps} />
        <Tx x={505} y={by + BIG + 80} t={'AREAS TO SCALE · WALMART: AVG SQ FT · DG: AVG SELLING SPACE'} size={18} col={C.dim} ls={1} o={prog(f, t178, 12)} />
      </Svg>
      <Big x={bx} y={by + BIG / 2 - 60} w={BIG} align="center" text="178,000" size={112} color={C.white} o={prog(f, t178 - 4, 6)} s={pulse(f, t178 + 4)} />
      <Label x={bx} y={by + BIG / 2 + 62} w={BIG} text={'SQ FT'} size={26} color={C.white} o={prog(f, t178, 8)} />
      <Big x={sx - 120} y={sy - 150} w={SMALL + 160} align="right" text="7,500" size={84} o={prog(f, t75 - 4, 6)} s={pulse(f, t75 + 4)} />
      <Label x={sx - 120} y={sy - 60} w={SMALL + 160} align="right" text={'SQ FT SELLING'} size={20} o={prog(f, t75, 8)} />
      <Label x={70} y={410} w={870} align="left" size={30} color={C.gold} text={'IT STARTS SMALL'} o={prog(f, -4, 10)} />
      <Source text={'Walmart 10-K FY2026, Item 2 · Dollar General 10-K FY2025, Item 1'} at={t178} y={1150} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{tCrew: number; tStocks: number; tBought: number; tVol: number}> = ({tCrew, tStocks, tBought, tVol}) => {
  const f = useCurrentFrame();
  const p1 = prog(f, -6, 18); const p2 = prog(f, tCrew - 6, 12); const p3 = prog(f, tStocks - 6, 14);
  const crates = prog(f, tBought - 4, Math.max(20, tVol - tBought + 16));
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 5 · LOW COST" at={0} />
      <Svg>
        {/* row 1: no-frills building */}
        <g transform="translate(200 640)">
          <rect x={-110} y={-130} width={220} height={130} fill={FILL} fillOpacity={cl(p1 * 1.5 - 0.5)} stroke={C.gold} strokeWidth={4} {...draw(p1)} />
          <rect x={-116} y={-150} width={232} height={22} fill="none" stroke={C.gold} strokeWidth={3} opacity={p1} />
          <rect x={-22} y={-66} width={44} height={66} fill="none" stroke={C.gold} strokeWidth={3} opacity={p1} />
          <path d="M-150 0 L150 0" stroke={C.line} strokeWidth={3} opacity={p1} />
        </g>
        <Tx x={380} y={560} a="start" t={'NO-FRILLS BUILDING'} size={26} col={C.gold} ls={3} o={p1} />
        <Tx x={380} y={600} a="start" t={'LIMITED CAPITAL NEEDED'} size={20} col={C.dim} ls={2} o={p1} />
        {/* row 2: the crew */}
        {[0, 1, 2, 3, 4, 5].map((k) => <Person key={k} x={120 + k * 70} y={870} s={1} hat={k === 0} col={k < 2 ? C.goldHi : C.white} o={cl(p2 * 6 - k)} />)}
        <Tx x={560} y={800} a="start" t={'1 MANAGER'} size={22} col={C.goldHi} ls={2} o={p2} />
        <Tx x={560} y={834} a="start" t={'1+ ASSISTANTS'} size={22} col={C.gold} ls={2} o={p2} />
        <Tx x={560} y={868} a="start" t={'4+ ASSOCIATES'} size={22} col={C.white} ls={2} o={p2} />
        {/* row 3: shelf with few items + bulk crates */}
        <g opacity={p3}>
          <path d="M80 1000 L420 1000 M80 1080 L420 1080 M80 920 L80 1090 M420 920 L420 1090" stroke={C.gold} strokeWidth={4} />
          {[0, 1, 2].map((k) => <rect key={k} x={110 + k * 105} y={950} width={56} height={50} rx={4} fill={GFILL} stroke={C.goldHi} strokeWidth={3} />)}
          {[0, 1, 2].map((k) => <rect key={`b${k}`} x={110 + k * 105} y={1030} width={56} height={50} rx={4} fill={GFILL} stroke={C.goldHi} strokeWidth={3} />)}
        </g>
        {Array.from({length: 9}, (_, k) => { const o = cl(crates * 9 - k); const cx = 560 + (k % 3) * 100; const cy = 1080 - Math.floor(k / 3) * 62; return <g key={`c${k}`} opacity={o} transform={`translate(0 ${(1 - o) * -40})`}>
          <rect x={cx} y={cy - 56} width={88} height={56} rx={3} fill={FILL} stroke={C.gold} strokeWidth={3} /><path d={`M${cx} ${cy - 56} L${cx + 88} ${cy} M${cx + 88} ${cy - 56} L${cx} ${cy}`} stroke={C.line} strokeWidth={2} /></g>; })}
        <Tx x={250} y={1124} t={'FEWER ITEMS PER CATEGORY'} size={20} col={C.gold} ls={2} o={p3} />
        <Tx x={710} y={1124} t={'BOUGHT IN VOLUME'} size={20} col={C.goldHi} ls={2} o={prog(f, tBought, 10)} />
      </Svg>
      <Label x={70} y={420} w={870} align="left" size={24} color={C.white} text={'THE TYPICAL STORE (DG 10-K):'} o={prog(f, -4, 10)} />
    </AbsoluteFill>
  );
};

// five-mile circles: stores spread, people inside turn gold
const STORES: [number, number][] = Array.from({length: 16}, (_, k) => [130 + rnd(`sx${k}`) * 750, 700 + rnd(`sy${k}`) * 360]);
const R = 78;
const PEOPLE: [number, number][] = Array.from({length: 150}, (_, k) => {
  if (k % 4 !== 3) { const s = STORES[k % STORES.length]; const a = rnd(`pa${k}`) * Math.PI * 2; const d = rnd(`pd${k}`) * R * 0.92; return [s[0] + Math.cos(a) * d, s[1] + Math.sin(a) * d]; }
  return [90 + rnd(`px${k}`) * 830, 670 + rnd(`py${k}`) * 420];
});
const S6: React.FC<{tSpreads: number; t75: number; tFive: number}> = ({tSpreads, t75, tFive}) => {
  const f = useCurrentFrame();
  const spread = prog(f, -4, Math.max(40, t75 + 20));
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 6 · FIVE MILES" at={0} />
      <Label x={70} y={430} w={870} align="left" size={30} color={C.white} text={'THEN IT SPREADS'} o={prog(f, -4, 10) * (1 - prog(f, t75 - 8, 6))} />
      <Big x={70} y={400} text="75%" size={190} w={460} o={prog(f, t75 - 4, 6)} s={pulse(f, t75 + 4)} />
      <Label x={540} y={430} w={400} align="left" size={24} color={C.gold} text={'OF THE U.S.\nPOPULATION LIVES\nWITHIN 5 MILES'} o={prog(f, t75 + 6, 10)} />
      <Svg>
        <rect x={70} y={650} width={870} height={450} rx={14} fill="none" stroke={C.line} strokeWidth={3} />
        {STORES.map(([x, y], k) => { const on = cl(spread * 16 - k); const r = R * prog(f, -4 + k * 3, 18) * (on > 0 ? 1 : 0) * (1 + 0.05 * Math.sin(f / 9 + k)); return <g key={k}>
          <circle cx={x} cy={y} r={r} fill={C.gold} fillOpacity={0.08} stroke={C.gold} strokeWidth={2.5} strokeDasharray="8 8" opacity={on} />
        </g>; })}
        {PEOPLE.map(([x, y], k) => { const cov = STORES.some(([sx, sy], j) => cl(spread * 16 - j) > 0.5 && Math.hypot(x - sx, y - sy) < R); return <circle key={`p${k}`} cx={x} cy={y} r={5} fill={cov ? C.goldHi : C.white} opacity={cov ? 0.95 : 0.35} />; })}
        {STORES.map(([x, y], k) => <Shop key={`s${k}`} x={x} y={y + 14} s={0.62} on={1} p={cl(spread * 16 - k)} />)}
        <Tx x={505} y={1090} t={'ILLUSTRATION · CIRCLE = 5 MILES'} size={18} col={C.dim} ls={2} o={prog(f, tFive - 10, 10)} />
      </Svg>
      <Source text={'Dollar General 10-K FY2025: ~75% of the U.S. population within five miles of a store'} at={t75} y={1150} />
    </AbsoluteFill>
  );
};

const Bill: React.FC<{y: number; p: number; slice: number; name: string; sub: string; f: number}> = ({y, p, slice, name, sub, f}) => {
  const x = 70; const w = 600; const h = 190; const sw = w * 0.052;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={FILL} fillOpacity={cl(p * 1.5 - 0.5)} stroke={C.white} strokeWidth={4} {...draw(p)} />
      <rect x={x + 16} y={y + 16} width={w - 32} height={h - 32} rx={6} fill="none" stroke={C.line} strokeWidth={2} opacity={p} />
      <circle cx={x + w / 2} cy={y + h / 2} r={50} fill="none" stroke={C.line} strokeWidth={3} opacity={p} />
      <Tx x={x + w / 2} y={y + h / 2 + 20} t="$1" size={54} col={C.white} mono={false} o={p} />
      <rect x={x + w - sw} y={y} width={sw * slice} height={h} fill={C.gold} opacity={0.9} style={{filter: GLOW}} />
      <path d={`M${x + 20 + ((f * 9) % (w - 40))} ${y + 8} L${x + 20 + ((f * 9) % (w - 40))} ${y + h - 8}`} stroke={C.goldHi} strokeWidth={3} strokeDasharray="6 8" opacity={p * (1 - slice) * 0.7} />
      <Tx x={x + 24} y={y - 18} a="start" t={name} size={22} col={C.white} ls={2} o={p} />
      <Tx x={x + w} y={y - 18} a="end" t={sub} size={18} col={C.dim} ls={1} o={p} />
    </g>
  );
};
const S7: React.FC<{tJan: number; tBoth: number; tFive: number; tCents: number; tSales: number}> = ({tJan, tBoth, tFive, tCents, tSales}) => {
  const f = useCurrentFrame();
  const p1 = prog(f, -6, 16); const p2 = prog(f, -2, 16);
  const s = prog(f, tFive - 4, 14);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 7 · PROFIT PER DOLLAR" at={0} />
      <Label x={70} y={420} w={870} align="left" size={26} color={C.gold} text={'YEAR TO JANUARY 2026 · OPERATING PROFIT'} o={prog(f, -4, 10)} />
      <Svg>
        <Bill y={560} p={p1} slice={s} name="WALMART U.S." sub="FY TO 31 JAN 2026" f={f} />
        <Bill y={850} p={p2} slice={s} name="DOLLAR GENERAL" sub="FY TO 30 JAN 2026" f={f} />
        {[650, 940].map((cy, k) => <path key={k} d={`M${676} ${cy} L${720} ${cy}`} stroke={C.gold} strokeWidth={3} opacity={prog(f, tCents - 2, 10)} />)}
      </Svg>
      <Big x={730} y={600} w={210} align="left" text={'5.2¢'} size={88} o={prog(f, tCents - 4, 6)} s={pulse(f, tCents + 4)} />
      <Big x={730} y={890} w={210} align="left" text={'5.2¢'} size={88} o={prog(f, tCents + 2, 6)} s={pulse(f, tCents + 10)} />
      <Label x={70} y={1064} w={870} align="left" size={22} color={C.white} text={'SAME CUT OF EACH SALES DOLLAR'} o={prog(f, tSales - 4, 10)} />
      <Source text={'Operating profit as % of net sales: Walmart U.S. segment 5.2% (10-K FY2026) · Dollar General 5.16% (10-K FY2025)'} at={tBoth} y={1150} />
    </AbsoluteFill>
  );
};

const S8: React.FC<{tDrive: number; tOther: number; tRoad: number; end: number}> = ({tDrive, tOther, tRoad, end}) => {
  const f = useCurrentFrame();
  const wm = prog(f, end - 30, 10);
  const p2 = prog(f, tOther - 6, 14);
  const carX = interpolate(f, [0, Math.max(40, tOther)], [170, 680], {extrapolateRight: 'clamp'});
  const walk = interpolate(f, [tOther, tRoad + 20], [165, 290], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 8 · THE BLUEPRINT" at={0} />
      <Svg>
        {/* top: the long drive */}
        <path d="M120 780 L800 780" stroke={C.white} strokeWidth={3} strokeDasharray="22 18" opacity={0.55} />
        <House x={120} y={770} s={2.2} />
        <BigBox x={800} y={770} s={1.15} />
        <Car x={carX} y={800} s={1.4} col={C.white} />
        <Tx x={505} y={870} t={'WORTH THE DRIVE'} size={28} col={C.white} ls={5} o={prog(f, tDrive - 8, 10)} />
        {/* bottom: down the road */}
        <g opacity={p2}>
          <path d="M120 1040 L380 1040" stroke={C.gold} strokeWidth={3} strokeDasharray="12 10" />
          <House x={120} y={1030} s={2.2} col={C.gold} lit={1} />
          <Shop x={400} y={1038} s={3.2} on={1} />
          <Person x={walk} y={1040} s={1} col={C.goldHi} o={p2} />
        </g>
        <Tx x={700} y={1020} t={'ALREADY DOWN'} size={28} col={C.goldHi} ls={5} o={prog(f, tRoad - 10, 10)} />
        <Tx x={700} y={1062} t={'THE ROAD'} size={28} col={C.goldHi} ls={5} o={prog(f, tRoad - 10, 10)} />
      </Svg>
      <Label x={70} y={430} w={870} align="left" size={40} ls={6} color={C.white} text={'BIG STORES, FAR AWAY'} o={prog(f, -4, 10)} />
      <Label x={70} y={500} w={870} align="left" size={40} ls={6} color={C.goldHi} text={'SMALL STORES, CLOSE BY'} o={prog(f, tOther - 8, 8)} />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1160, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm, background: C.obsidian}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const DollarGeneralSmallTowns: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const a = (id: string, w: string, i: number, n = 0) => WT(id, w, n) - cut[i];
  const scenes = [
    <S1 tStores={a('L1', 'stores', 0)} tWalmart={a('L1', "walmart's", 0)} tCount={a('L1', 'count', 0)} />,
    <S2 t80={a('L2', '80%', 1)} tTowns={a('L2', 'towns', 1)} tFewer={a('L2', 'fewer', 1)} />,
    <S3 tMoney={a('L3', 'money', 2)} tFew={a('L3', 'few', 2)} />,
    <S4 tSuper={a('L4', 'supercenter', 3)} t178={a('L4', '178,000', 3)} tDG={a('L4', 'dollar', 3)} t75={a('L4', '7,500', 3)} />,
    <S5 tCrew={a('L5', 'crew', 4)} tStocks={a('L5', 'stocks', 4)} tBought={a('L5', 'bought', 4)} tVol={a('L5', 'volumes', 4)} />,
    <S6 tSpreads={a('L6', 'spreads', 5)} t75={a('L6', '75%', 5)} tFive={a('L6', 'five', 5)} />,
    <S7 tJan={a('L7', 'january', 6)} tBoth={a('L7', 'both', 6)} tFive={a('L7', 'five', 6)} tCents={a('L7', 'cents', 6)} tSales={a('L7', 'sales', 6)} />,
    <S8 tDrive={a('L8', 'drive', 7)} tOther={a('L8', 'other', 7)} tRoad={a('L8', 'road', 7)} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [800, 860, 860, 760, 820, 860, 800, 820];
  const last = scenes.length - 1;
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 20, durationInFrames], [0, 1, 1, 0], {extrapolateRight: 'clamp'}) * (0.10 - 0.065 * speech(fr));
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + (i === last ? 40 : 10), 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.06}px) scale(${1 + (f - cut[i]) * 0.00012})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/dollar-general-small-towns/vo.wav')} />
      <Audio src={staticFile('sfx/px_suspense-cinematic.mp3')} volume={music} />
      {/* no cut whooshes: at 22 frames before the cut they landed on the last word of L3/L7 and masked 'live'/'sales' */}
      <SFX at={WT('L6', '75%') + 20} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L7', 'cents') + 20} file="cb_tick.wav" vol={0.1} />
      <SFX at={WT('L8', 'road') + 16} file="shimmer.wav" vol={0.08} />
    </AbsoluteFill>
  );
};
