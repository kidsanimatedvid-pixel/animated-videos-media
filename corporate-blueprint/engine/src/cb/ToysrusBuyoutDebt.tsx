// Corporate Blueprint #029 — Toys R Us: the buyout debt that ate the profit
// Sources: Toys "R" Us, Inc. Form 10-K for fiscal 2016 (year ended 28 Jan 2017; accession 0001005414-17-000011), via SEC XBRL
//  companyfacts (CIK 1005414): fiscal 2016 operating earnings $460M, interest expense $457M, net sales $11,540M, net loss $36M,
//  total indebtedness $4.8B at 28 Jan 2017. Operating earnings / interest expense by fiscal year from the 10-Ks filed 2012–2017:
//  FY2009 784/447, FY2010 646/521, FY2011 582/442, FY2012 556/480, FY2013 −350/524, FY2014 191/451, FY2015 378/429, FY2016 460/457
//  (sums 3,247 / 3,751 are ours). 10-K: acquired 21 July 2005 by entities of Bain Capital, KKR and Vornado. 10-Q Q3 2017: Chapter 11
//  petitions filed 18 Sep 2017. $6.6B leveraged buyout: Reuters via Fox Business (20 Sep 2017) and CNBC (15 Mar 2018); CNBC 15 Mar
//  2018: filing to sell or close its roughly 800 U.S. stores; court filings cite price-cutting rivals and weak e-commerce.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './toysrus-buyout-debt.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog} from './kit';

const FPS = 30;
export const TOYSRUS_FRAMES = Math.round(vo.total * FPS) + 6;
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
const Tx: React.FC<{x: number; y: number; t: string; size?: number; col?: string; o?: number; mono?: boolean; ls?: number; a?: 'start' | 'middle' | 'end'; serif?: boolean}> = ({x, y, t, size = 22, col = C.white, o = 1, mono = true, ls = 1, a = 'middle', serif = false}) => (
  <text x={x} y={y} textAnchor={a} fontFamily={serif ? SERIF : mono ? MONO : SANS} fontWeight={serif ? 400 : mono ? 500 : 800} fontSize={size} letterSpacing={ls} fill={col} stroke="none" opacity={o}>{t}</text>
);

// ---------- drawings ----------
// wooden toy block (front face + top + side), origin = bottom-left of front face, size s
const Block: React.FC<{x: number; y: number; s: number; ch: string; p?: number; rot?: number; col?: string}> = ({x, y, s, ch, p = 1, rot = 0, col = C.white}) => {
  const d = s * 0.22;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot} ${s / 2} ${-s / 2})`} stroke={col} strokeWidth={5} strokeLinejoin="round">
      <path d={`M0 ${-s} L${d} ${-s - d} L${s + d} ${-s - d} L${s} ${-s} Z`} fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
      <path d={`M${s} 0 L${s + d} ${-d} L${s + d} ${-s - d} L${s} ${-s} Z`} fill={C.navy} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
      <rect x={0} y={-s} width={s} height={s} fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
      <rect x={s * 0.12} y={-s * 0.88} width={s * 0.76} height={s * 0.76} fill="none" stroke={C.line} strokeWidth={4} opacity={p} />
      <Tx x={s / 2} y={-s * 0.26} t={ch} size={s * 0.62} col={col} serif o={p} />
    </g>
  );
};
// stack of invoices; origin = bottom-left; n sheets drawn, h = total height
const Invoices: React.FC<{x: number; y: number; w: number; h: number; top: number; f: number}> = ({x, y, w, h, top, f}) => {
  const n = 24;
  const shown = Math.round(n * top);
  return (
    <g stroke={C.gold} strokeWidth={4} strokeLinejoin="round">
      {Array.from({length: shown}, (_, i) => {
        const yy = y - (i + 1) * (h / n);
        const off = Math.sin(i * 2.3) * 8;
        return <rect key={i} x={x + off} y={yy} width={w} height={h / n} fill={GFILL} />;
      })}
      {shown > 0 && (() => {
        const yy = y - shown * (h / n);
        const lift = Math.sin(f / 8) * 3;
        return <g transform={`translate(${x + 8} ${yy - 26 + lift}) rotate(${-2 + Math.sin(f / 13) * 1.5})`}>
          <rect width={w - 16} height={40} fill={C.navy} stroke={C.goldHi} />
          <path d={`M16 14 L${w * 0.5} 14 M16 27 L${w * 0.35} 27`} stroke={C.gold} strokeWidth={4} />
          <Tx x={w - 40} y={30} t="$" size={30} col={C.goldHi} mono={false} />
        </g>;
      })()}
    </g>
  );
};
// generic toy-store front; origin = bottom centre; width 420
const Store: React.FC<{x: number; y: number; p?: number; s?: number; sx?: number; lit?: number; shut?: number}> = ({x, y, p = 1, s = 1, sx = 1, lit = 1, shut = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s * sx} ${s})`} stroke={C.white} strokeWidth={5 / s} fill="none" strokeLinejoin="round">
    <path d="M-210 0 L-210 -230 L210 -230 L210 0 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <path d="M-230 -230 L-230 -310 L230 -310 L230 -230 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    {['T', 'O', 'Y', 'S'].map((ch, i) => (
      <g key={i} opacity={p}>
        <rect x={-150 + i * 78} y={-298} width={58} height={58} rx={6} fill={GFILL} stroke={C.gold} strokeWidth={4 / s} />
        <Tx x={-121 + i * 78} y={-254} t={ch} size={40} col={C.goldHi} serif />
      </g>
    ))}
    {/* awning */}
    <path d={Array.from({length: 7}, (_, i) => `M${-210 + i * 60} -230 L${-210 + i * 60} -200 Q${-180 + i * 60} -180 ${-150 + i * 60} -200 L${-150 + i * 60} -230`).join(' ')} stroke={C.line} {...draw(p)} />
    {/* windows */}
    <rect x={-180} y={-160} width={130} height={110} fill={C.gold} fillOpacity={0.28 * lit * p} {...draw(p)} />
    <rect x={50} y={-160} width={130} height={110} fill={C.gold} fillOpacity={0.28 * lit * p} {...draw(p)} />
    <rect x={-40} y={-170} width={80} height={170} fill={C.gold} fillOpacity={0.18 * lit * p} {...draw(p)} />
    {shut > 0 && <g opacity={shut}>
      {Array.from({length: Math.round(9 * shut)}, (_, i) => <path key={i} d={`M-205 ${-225 + i * 25} L205 ${-225 + i * 25}`} stroke={C.dim} strokeWidth={4 / s} />)}
    </g>}
  </g>
);
// briefcase; origin = centre
const Case: React.FC<{x: number; y: number; p?: number; s?: number; o?: number}> = ({x, y, p = 1, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={C.white} strokeWidth={5 / s} fill="none" strokeLinejoin="round" opacity={o}>
    <path d="M-28 -46 L-28 -60 L28 -60 L28 -46" {...draw(p)} />
    <rect x={-70} y={-46} width={140} height={92} rx={10} fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <path d="M-70 -6 L70 -6" stroke={C.line} {...draw(p)} />
    <rect x={-12} y={-14} width={24} height={16} fill={C.gold} stroke="none" opacity={p} />
  </g>
);
const Coin: React.FC<{x: number; y: number; s?: number; o?: number; glow?: boolean}> = ({x, y, s = 1, o = 1, glow = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} filter={glow ? GLOW : undefined}>
    <ellipse rx={30} ry={10} cy={7} fill={C.goldLo} stroke={C.gold} strokeWidth={3} />
    <ellipse rx={30} ry={10} fill={GFILL} stroke={C.gold} strokeWidth={3} />
  </g>
);
// iron ball with chain links towards (cx,cy)
const BallChain: React.FC<{x: number; y: number; r: number; cx: number; cy: number; p: number; ch: number; f: number}> = ({x, y, r, cx, cy, p, ch, f}) => {
  const n = 9;
  const links = Array.from({length: Math.round(n * ch)}, (_, i) => {
    const t = (i + 0.5) / n;
    const lx = x + (cx - x) * t, ly = y - r * 0.2 + (cy - (y - r * 0.2)) * t + Math.sin(t * Math.PI) * 26;
    return <ellipse key={i} cx={lx} cy={ly} rx={i % 2 ? 18 : 22} ry={i % 2 ? 22 : 12} fill="none" stroke={C.gold} strokeWidth={5} />;
  });
  return (
    <g>
      {links}
      <g opacity={p} transform={`translate(${x} ${y}) rotate(${Math.sin(f / 18) * 2})`}>
        <circle r={r} fill={GFILL} stroke={C.gold} strokeWidth={6} />
        <path d={`M${-r * 0.55} ${-r * 0.45} A${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.2} ${-r * 0.7}`} stroke={C.goldHi} strokeWidth={5} fill="none" opacity={0.7} />
        <Tx x={0} y={-6} t="DEBT" size={38} col={C.gold} ls={6} />
        <Tx x={0} y={58} t="$4.8B" size={62} col={C.goldHi} mono={false} />
      </g>
    </g>
  );
};
// price tag with a cut line; origin = hole
const PriceTag: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number; cut?: number}> = ({x, y, s = 1, rot = 0, o = 1, cut = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o} stroke={C.white} strokeWidth={5 / s} strokeLinejoin="round">
    <path d="M0 0 L40 -40 L200 -40 L200 40 L40 40 Z" fill={FILL} />
    <circle cx={30} cy={0} r={9} fill="none" />
    <Tx x={120} y={14} t="PRICE" size={26} col={C.white} ls={3} />
    <path d={`M60 26 L${60 + 120 * cut} -22`} stroke={C.gold} strokeWidth={6 / s} />
    <Tx x={186} y={-50} t="−" size={56} col={C.gold} mono={false} o={cut} />
  </g>
);
// phone with a cart on screen; origin = centre
const Phone: React.FC<{x: number; y: number; s?: number; o?: number; f: number}> = ({x, y, s = 1, o = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} stroke={C.white} strokeWidth={5 / s} fill="none" strokeLinejoin="round">
    <rect x={-70} y={-130} width={140} height={260} rx={22} fill={FILL} />
    <rect x={-56} y={-104} width={112} height={196} rx={6} stroke={C.line} />
    <g transform={`translate(${-30 + Math.sin(f / 10) * 4} -20)`} stroke={C.gold} strokeWidth={5 / s}>
      <path d="M-14 -24 L0 -24 L12 18 L54 18 L64 -12 L6 -12" />
      <circle cx={18} cy={34} r={7} /><circle cx={48} cy={34} r={7} />
    </g>
    <rect x={-40} y={52} width={80} height={24} rx={12} fill={C.gold} fillOpacity={0.4} stroke={C.gold} />
  </g>
);
const Flow: React.FC<{d: string; o: number; f: number; col?: string; w?: number}> = ({d, o, f, col = C.goldHi, w = 5}) => (
  <path d={d} stroke={col} strokeWidth={w} fill="none" strokeDasharray="14 12" strokeDashoffset={-f * 2.2} opacity={o} strokeLinecap="round" />
);

// ---------- scenes ----------
const S1: React.FC<{tToys: number; t460: number; tProfit: number; tBill: number; t457: number}> = ({tToys, t460, tProfit, tBill, t457}) => {
  const f = useCurrentFrame();
  const base = 1030, k = 0.78; // px per $M
  const hP = 460 * k, hI = 457 * k;
  const grow = 0.4 + 0.6 * interpolate(f, [0, t457 + 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const meas = prog(f, t460 - 6, 22);
  const gap = prog(f, t457 + 2, 12);
  const wob = Math.sin(f / 16) * 1.2;
  const bs = hP / 3;
  return (
    <AbsoluteFill>
      <Kicker text="TOYS R US · FISCAL 2016" at={-20} />
      <Svg>
        <path d={`M70 ${base} L940 ${base}`} stroke={C.line} strokeWidth={4} />
        {/* block tower = operating profit */}
        <g filter={f > tProfit - 6 && f < tProfit + 24 ? GLOW : undefined}>
          {['Y', 'O', 'T'].map((ch, i) => <Block key={ch} x={150 + (i === 1 ? 4 : 0)} y={base - i * bs} s={bs} ch={ch} rot={i === 2 ? wob : i === 1 ? -wob * 0.4 : 0} />)}
        </g>
        {/* measuring rule beside the tower */}
        <g opacity={cl(meas * 3)}>
          <path d={`M110 ${base} L110 ${base - hP * meas}`} stroke={C.white} strokeWidth={3} />
          {Array.from({length: 10}, (_, i) => <path key={i} d={`M100 ${base - (i + 1) * hP / 10} L120 ${base - (i + 1) * hP / 10}`} stroke={C.white} strokeWidth={3} opacity={meas * 10 > i + 1 ? 1 : 0} />)}
        </g>
        {/* invoice stack = interest */}
        <Invoices x={580} y={base} w={260} h={hI} top={grow} f={f} />
        {/* gap bracket */}
        <g opacity={gap}>
          <path d={`M${320} ${base - hP} L${880} ${base - hP}`} stroke={C.white} strokeWidth={3} strokeDasharray="8 8" />
          <Tx x={445} y={base - hP - 16} t="GAP: $3M" size={24} col={C.white} ls={2} />
        </g>
        <Tx x={300} y={base + 44} t="OPERATING PROFIT" size={22} col={C.white} ls={2} />
        <Tx x={710} y={base + 44} t="INTEREST EXPENSE" size={22} col={C.gold} ls={2} />
      </Svg>
      <Big x={70} y={480} w={420} size={110} color={C.white} text="$460M" s={pulse(f, tProfit + 2)} />
      <Big x={510} y={480} w={410} size={108} align="right" text="$457M" s={pulse(f, t457 + 4)} />
      <Label x={70} y={392} w={870} size={22} color={C.dim} o={prog(f, tToys - 8, 12)} text="LAST FULL YEAR BEFORE ITS 2017 BANKRUPTCY" />
      <Source text="TOYS R US 10-K, YEAR TO 28 JAN 2017 · NET LOSS: −$36M" at={-20} y={1120} />
    </AbsoluteFill>
  );
};

const S2: React.FC<{tThree: number; tBought: number; t66: number; tLargely: number; tBorrowed: number}> = ({tThree, tBought, t66, tLargely, tBorrowed}) => {
  const f = useCurrentFrame();
  const names = ['BAIN CAPITAL', 'KKR', 'VORNADO'];
  const walk = prog(f, tBought - 10, 26);
  const tag = prog(f, t66 - 6, 12);
  const pour = prog(f, tLargely - 6, tBorrowed - tLargely + 18);
  const stamp = prog(f, tBorrowed - 2, 8);
  return (
    <AbsoluteFill>
      <Kicker text="21 JULY 2005 · THE BUYOUT" at={-20} />
      <Svg>
        <path d="M70 900 L940 900" stroke={C.line} strokeWidth={4} />
        <Store x={660} y={900} s={0.78} p={prog(f, -8, 18)} />
        {names.map((n, i) => {
          const o = prog(f, tThree - 6 + i * 5, 10);
          const x = 150 + 150 * walk - 30 * (1 - o);
          const y = 500 + i * 150;
          return <g key={n} opacity={o}>
            <Case x={x} y={y} s={1} />
            <Tx x={x} y={y + 82} t={n} size={22} col={C.white} ls={2} />
          </g>;
        })}
        {/* price tag hanging from the store sign */}
        <g transform={`translate(850 520) rotate(${Math.sin(f / 12) * 3 * tag} 0 138)`} opacity={tag}>
          <path d="M0 86 L0 138" stroke={C.gold} strokeWidth={3} />
          <rect x={-90} y={0} width={180} height={86} rx={8} fill={GFILL} stroke={C.gold} strokeWidth={5} />
          <Tx x={0} y={62} t="$6.6B" size={56} col={C.goldHi} mono={false} />
        </g>
        {/* borrowed money pouring in */}
        {Array.from({length: 7}, (_, k) => {
          const t = ((f + k * 9) % 40) / 40;
          return <Coin key={k} x={400 + t * 130} y={500 + k * 40 + Math.sin(t * Math.PI) * -40} s={0.6} o={pour * Math.sin(t * Math.PI)} />;
        })}
        <Flow d="M330 560 Q430 620 470 760" o={pour} f={f} />
      </Svg>
      <div style={{position: 'absolute', left: 120, top: 960, width: 420, textAlign: 'center', fontFamily: MONO, fontSize: 40, letterSpacing: 8, color: C.goldHi, border: `5px solid ${C.gold}`, padding: '6px 0', opacity: stamp, transform: `rotate(-5deg) scale(${1.25 - 0.25 * stamp})`}}>BORROWED</div>
      <Source text="$6.6B LEVERAGED BUYOUT · REUTERS (VIA FOX BUSINESS, 20 SEP 2017), CNBC (15 MAR 2018) · DATE: 10-K" at={-20} y={1100} />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tDebt: number; tLands: number; tCompany: number}> = ({tDebt, tLands, tCompany}) => {
  const f = useCurrentFrame();
  const drop = prog(f, tDebt - 14, 16);
  const ch = prog(f, tLands - 4, 14);
  const bx = 280, by = 400 + 400 * drop + (drop >= 1 ? 0 : 0);
  const bounce = drop >= 1 ? Math.max(0, 1 - (f - (tDebt + 2)) / 10) * Math.sin((f - tDebt) * 0.9) * 10 : 0;
  const label = prog(f, tCompany - 6, 12);
  return (
    <AbsoluteFill>
      <Kicker text="AFTER THE BUYOUT" at={-20} />
      <Svg>
        <path d="M70 900 L940 900" stroke={C.line} strokeWidth={4} />
        <Store x={690} y={900} s={0.7} sx={1 - 0.03 * ch} />
        <BallChain x={bx} y={Math.min(by, 800) - bounce} r={100} cx={560} cy={880} p={1} ch={ch} f={f} />
        {[0, 1, 2].map((i) => <Case key={i} x={170 + i * 150} y={460} s={0.5} o={0.35 * (1 - drop)} />)}
      </Svg>
      <Label x={70} y={960} w={870} size={26} color={C.white} o={label} text={'OWED BY THE COMPANY,\nNOT BY THE BUYERS'} />
      <Source text="TOTAL DEBT $4.8B AT 28 JAN 2017 · TOYS R US 10-K" at={tCompany - 10} y={1100} />
    </AbsoluteFill>
  );
};

const VALS: [string, number, number][] = [['09', 784, 447], ['10', 646, 521], ['11', 582, 442], ['12', 556, 480], ['13', -350, 524], ['14', 191, 451], ['15', 378, 429], ['16', 460, 457]];
const S4: React.FC<{t2016: number; t325: number; tInterest: number; t375: number}> = ({t2016, t325, tInterest, t375}) => {
  const f = useCurrentFrame();
  const zero = 760, k = 0.36;
  const gx = (i: number) => 110 + i * 104;
  const sumP = prog(f, t325 - 8, 20), sumI = prog(f, t375 - 12, 24);
  const W = 520;
  return (
    <AbsoluteFill>
      <Kicker text="FISCAL 2009–2016 · $ MILLIONS" at={-20} />
      <Svg>
        <path d={`M90 ${zero} L940 ${zero}`} stroke={C.line} strokeWidth={4} />
        {VALS.map(([y, op, it], i) => {
          const g = prog(f, -6 + i * ((t2016 + 6) / 8), 14);
          const hp = Math.abs(op) * k * g, hi = it * k * g;
          return <g key={y}>
            <rect x={gx(i)} y={op >= 0 ? zero - hp : zero} width={36} height={hp} fill={FILL} stroke={C.white} strokeWidth={4} />
            <rect x={gx(i) + 42} y={zero - hi} width={36} height={hi} fill={GFILL} stroke={C.gold} strokeWidth={4} />
            <Tx x={gx(i) + 39} y={op >= 0 ? zero + 34 : 440} t={`FY${y}`} size={20} col={C.dim} o={g} />
            {op < 0 && <Tx x={gx(i) + 18} y={zero + Math.abs(op) * k + 30} t="LOSS" size={18} col={C.dim} o={g} />}
          </g>;
        })}
        <g transform="translate(560 420)">
          <rect x={0} y={-16} width={20} height={20} fill={FILL} stroke={C.white} strokeWidth={3} /><Tx x={30} y={2} t="OPERATING PROFIT" size={18} col={C.white} a="start" />
          <rect x={0} y={16} width={20} height={20} fill={GFILL} stroke={C.gold} strokeWidth={3} /><Tx x={30} y={34} t="INTEREST" size={18} col={C.gold} a="start" />
        </g>
        {/* eight-year totals */}
        <rect x={350} y={940} width={W * (3247 / 3751) * sumP} height={50} fill={FILL} stroke={C.white} strokeWidth={4} opacity={cl(sumP * 4)} />
        <rect x={350} y={1010} width={W * sumI} height={50} fill={GFILL} stroke={C.gold} strokeWidth={4} opacity={cl(sumI * 4)} />
        <Tx x={330} y={975} t="8-YR PROFIT" size={20} col={C.white} a="end" o={cl(sumP * 4)} />
        <Tx x={330} y={1045} t="8-YR INTEREST" size={20} col={C.gold} a="end" o={prog(f, tInterest - 6, 10)} />
      </Svg>
      <Big x={350} y={947} w={W * (3247 / 3751) - 14} align="right" size={40} color={C.white} text="$3.25B" o={prog(f, t325 + 6, 10)} />
      <Big x={350} y={1017} w={W - 14} align="right" size={40} text="$3.75B" o={prog(f, t375 + 6, 10)} s={pulse(f, t375 + 14, 0.04)} />
      <Source text="OPERATING EARNINGS AND INTEREST EXPENSE · TOYS R US 10-Ks, FY2009–FY2016 (SEC XBRL) · TOTALS ARE OUR SUM" at={-20} y={1100} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{tPrice: number; tOnline: number; tFiled: number; tSep: number}> = ({tPrice, tOnline, tFiled, tSep}) => {
  const f = useCurrentFrame();
  const pL = prog(f, tPrice - 10, 18), pR = prog(f, tOnline - 8, 18);
  const sq = 0.1 * pL + 0.08 * pR + 0.015 * Math.sin(f / 6) * pR;
  const doc = prog(f, tFiled - 8, 14);
  const stamp = prog(f, tSep - 2, 8);
  return (
    <AbsoluteFill>
      <Kicker text="SQUEEZED" at={-20} />
      <Svg>
        <path d="M70 900 L940 900" stroke={C.line} strokeWidth={4} />
        <g opacity={1 - 0.5 * doc}><Store x={505} y={900} s={0.66} sx={1 - sq} lit={1 - 0.6 * doc} /></g>
        <PriceTag x={70 + 70 * pL} y={700 + Math.sin(f / 9) * 6} s={0.8} o={pL} cut={prog(f, tPrice, 12)} />
        <Phone x={880 - 60 * pR} y={720} s={0.75} o={pR} f={f} />
        {pL > 0 && <Flow d="M260 760 L300 760" o={pL} f={f} col={C.white} />}
        {pR > 0 && <Flow d="M790 760 L740 760" o={pR} f={f} col={C.white} />}
        {/* court petition */}
        <g opacity={doc} transform={`translate(505 ${740 - 40 * (1 - doc)}) rotate(${-3 + 3 * doc})`}>
          <rect x={-190} y={-250} width={380} height={470} fill={C.navy} stroke={C.white} strokeWidth={5} />
          <Tx x={0} y={-190} t="U.S. BANKRUPTCY COURT" size={22} col={C.white} ls={2} />
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M-150 ${-140 + i * 40} L${110 - (i % 3) * 50} ${-140 + i * 40}`} stroke={C.line} strokeWidth={6} />)}
        </g>
      </Svg>
      <div style={{position: 'absolute', left: 290, top: 830, width: 430, textAlign: 'center', fontFamily: MONO, fontSize: 40, letterSpacing: 6, lineHeight: 1.3, color: C.goldHi, border: `5px solid ${C.gold}`, padding: '6px 0', opacity: stamp, transform: `rotate(-6deg) scale(${1.25 - 0.25 * stamp})`}}>{'CHAPTER 11\n18 SEP 2017'}</div>
      <Label x={70} y={430} w={870} size={22} color={C.dim} o={pL * (1 - doc)} text="CAUSES NAMED IN ITS COURT FILINGS" />
      <Source text="PETITION DATE: 10-Q, Q3 2017 · CAUSES: COURT FILINGS VIA CNBC · DEBT ≈$5B: REUTERS, FORTUNE" at={tFiled - 8} y={1100} />
    </AbsoluteFill>
  );
};

const S6: React.FC<{tClose: number; tStores: number}> = ({tClose, tStores}) => {
  const f = useCurrentFrame();
  const cols = 8, rows = 5;
  const dark = prog(f, tClose - 8, 46);
  return (
    <AbsoluteFill>
      <Kicker text="MARCH 2018" at={-20} />
      <Svg>
        {Array.from({length: rows * cols}, (_, i) => {
          const r = Math.floor(i / cols), c = i % cols;
          const order = (i * 17) % (rows * cols) / (rows * cols);
          const off = cl((dark - order * 0.85) * 6);
          const x = 140 + c * 104, y = 545 + r * 96;
          return <g key={i} transform={`translate(${x} ${y})`} opacity={prog(f, -8 + i * 0.4, 10)}>
            <path d="M-38 0 L-38 -52 L38 -52 L38 0 Z" fill={FILL} stroke={C.white} strokeWidth={3} />
            <path d="M-42 -52 L-42 -70 L42 -70 L42 -52 Z" fill={FILL} stroke={C.white} strokeWidth={3} />
            <rect x={-26} y={-42} width={52} height={30} fill={C.gold} opacity={0.55 * (1 - off)} />
            {off > 0 && <path d={`M-38 -52 L38 ${-52 + 52 * off}`} stroke={C.dim} strokeWidth={3} />}
          </g>;
        })}
      </Svg>
      <Big x={70} y={1000} w={870} align="center" size={64} color={C.white} text="≈800 U.S. STORES" o={prog(f, tStores - 8, 10)} />
      <Label x={70} y={430} w={870} size={24} color={C.gold} o={prog(f, tClose - 8, 10)} text="TO BE SOLD OR CLOSED" />
      <Source text="TOYS R US COURT FILING, 15 MAR 2018 · CNBC" at={-20} y={1100} />
    </AbsoluteFill>
  );
};

const S7: React.FC<{tSold: number; tProfit: number; tPast: number; tLenders: number; end: number}> = ({tSold, tProfit, tPast, tLenders, end}) => {
  const f = useCurrentFrame();
  const toys = prog(f, -6, 16);
  const pipe = prog(f, tProfit - 8, 16);
  const gate = prog(f, tPast - 10, 12);
  const wm = prog(f, end - 34, 14);
  const shapes = ['block', 'ball', 'block', 'ball', 'block'];
  return (
    <AbsoluteFill>
      <Kicker text="THE BLUEPRINT · OUR READING" at={-20} />
      <Svg>
        <path d="M70 940 L940 940" stroke={C.line} strokeWidth={4} />
        <Store x={270} y={940} s={0.62} />
        {shapes.map((s, k) => {
          const t = ((f + k * 12) % 60) / 60;
          const x = 120 + t * 300, y = 1020;
          const o = toys * Math.sin(t * Math.PI);
          return s === 'block'
            ? <rect key={k} x={x - 18} y={y - 36} width={36} height={36} fill={FILL} stroke={C.white} strokeWidth={4} opacity={o} />
            : <circle key={k} cx={x} cy={y - 18} r={18} fill={FILL} stroke={C.white} strokeWidth={4} opacity={o} />;
        })}
        <Tx x={270} y={1070} t="TOYS SOLD: $11.5B · FY2016" size={20} col={C.white} ls={1} o={prog(f, tSold - 8, 10)} />
        {/* profit pipe from the store to the lenders */}
        <path d="M300 748 L300 680 L560 680" stroke={C.white} strokeWidth={6} fill="none" {...draw(pipe)} />
        {[0, 1, 2, 3].map((k) => { const t = ((f + k * 10) % 40) / 40; return <Coin key={k} x={330 + t * 240} y={668} s={0.6} o={pipe * Math.sin(t * Math.PI)} />; })}
        <g opacity={gate} transform={`translate(720 680) scale(${0.9 + 0.1 * gate})`} filter={f > tLenders && f < tLenders + 30 ? GLOW : undefined}>
          <rect x={-150} y={-160} width={300} height={290} rx={14} fill={GFILL} stroke={C.gold} strokeWidth={6} />
          <circle cx={0} cy={-30} r={62} fill="none" stroke={C.goldHi} strokeWidth={6} />
          {[0, 60, 120, 180, 240, 300].map((an) => <path key={an} d={`M0 -30 L${62 * Math.cos((an + f * 1.5) * Math.PI / 180)} ${-30 + 62 * Math.sin((an + f * 1.5) * Math.PI / 180)}`} stroke={C.gold} strokeWidth={4} />)}
          <Tx x={0} y={90} t="LENDERS" size={30} col={C.gold} ls={6} />
        </g>
      </Svg>
      <Label x={70} y={420} w={870} size={24} color={C.white} o={prog(f, tProfit - 8, 12)} text={'FY2016: INTEREST = 99¢ FOR EACH\n$1 OF OPERATING PROFIT'} />
      <Big x={570} y={850} w={300} align="center" size={96} text="99¢" o={prog(f, tLenders - 4, 10)} s={pulse(f, tLenders + 6)} />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1160, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm, background: C.obsidian}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const ToysrusBuyoutDebt: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const a = (id: string, w: string, i: number, n = 0) => WT(id, w, n) - cut[i];
  const scenes = [
    <S1 tToys={a('L1', 'toys', 0)} t460={a('L1', '$460', 0)} tProfit={a('L1', 'profit', 0)} tBill={a('L1', 'bill', 0)} t457={a('L1', '$457', 0)} />,
    <S2 tThree={a('L2', 'three', 1)} tBought={a('L2', 'bought', 1)} t66={a('L2', '$6.6', 1)} tLargely={a('L2', 'largely', 1)} tBorrowed={a('L2', 'borrowed', 1)} />,
    <S3 tDebt={a('L3', 'debt', 2)} tLands={a('L3', 'lands', 2)} tCompany={a('L3', 'company', 2)} />,
    <S4 t2016={a('L4', '2016', 3)} t325={a('L4', '$3.25', 3)} tInterest={a('L4', 'interest', 3)} t375={a('L4', '$3.75', 3)} />,
    <S5 tPrice={a('L5', 'price', 4)} tOnline={a('L5', 'online', 4)} tFiled={a('L5', 'filed', 4)} tSep={a('L5', 'september', 4)} />,
    <S6 tClose={a('L6', 'close', 5)} tStores={a('L6', 'stores', 5)} />,
    <S7 tSold={a('L7', 'sold', 6)} tProfit={a('L7', 'profit', 6)} tPast={a('L7', 'past', 6)} tLenders={a('L7', 'lenders', 6)} end={durationInFrames - cut[6]} />,
  ];
  const glowY = [760, 720, 780, 700, 760, 760, 760];
  const last = scenes.length - 1;
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.10 - 0.05 * speech(fr));
  const pauses = ids.map((id) => { const i = vo.lines.findIndex((l) => l.id === id); return vo.lines[i].start - vo.lines[i - 1].end; });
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
      <Audio src={staticFile('cb/toysrus-buyout-debt/vo.wav')} />
      <Audio src={staticFile('sfx/px_history-documentary.mp3')} volume={music} />
      {ids.map((id, i) => pauses[i] >= 0.35 ? <SFX key={id} at={cut[i + 1] - 22} file="whoosh.wav" vol={0.05} /> : null)}
      <SFX at={WT('L1', '$457') + 30} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L4', '$3.75') + 40} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L5', 'september') + 16} file="stamp.wav" vol={0.10} />
      <SFX at={WT('L7', 'lenders') + 18} file="shimmer.wav" vol={0.09} />
    </AbsoluteFill>
  );
};
