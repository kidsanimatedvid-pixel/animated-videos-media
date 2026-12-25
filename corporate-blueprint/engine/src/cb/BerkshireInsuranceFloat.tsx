// Corporate Blueprint #028 — Berkshire Hathaway's insurance float
// Sources: Berkshire Hathaway Form 10-Q for the quarter ended 30 Sep 2026 (filed 9 Nov 2026; berkshirehathaway.com/qtrly/3rdqtr26.pdf):
//  "Float was approximately $178.5 billion at September 30, 2026"; "the average cost of float was negative in each period" (first nine
//  months of 2026 and 2025); float = net liabilities assumed under insurance contracts. Pre-tax underwriting earnings, first nine months
//  2026: $6,128M (GEICO $3,392M). GEICO premiums earned $33,882M, losses and LAE $25,654M (75.7%), underwriting expenses $4,836M (14.3%),
//  total 90.0%. Pre-tax net investment income of the insurance businesses, first nine months 2026: $10,308M. Cash, T-bills, equities and
//  other investments of the insurance businesses $585,113M (derived from shareholder capital and float). Second source: Berkshire 8-K
//  Ex. 99.1 (9 Nov 2026) and the press (sec-api.io, coverager: GEICO Q3 underwriting profit $982M).
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './berkshire-insurance-float.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog} from './kit';

const FPS = 30;
export const BERKSHIRE_FRAMES = Math.round(vo.total * FPS) + 6;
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
const LIQ = '#5A4521';
const pulse = (f: number, at: number, k = 0.025) => 1 + k * Math.max(0, 1 - Math.abs(f - at) / 9);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>{children}</svg>;
const Label: React.FC<{x: number; y: number; w?: number; text: string; o?: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; ls?: number}> = ({x, y, w = 300, text, o = 1, color = C.gold, size = 26, align = 'center', ls = 3}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: MONO, fontWeight: 500, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.35, whiteSpace: 'pre-line'}}>{text}</div>
);
const Big: React.FC<{x: number; y: number; text: string; o?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; s?: number; serif?: boolean}> = ({x, y, text, o = 1, color = C.goldHi, size = 130, w = 420, align = 'left', s = 1, serif = false}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: serif ? SERIF : SANS, fontWeight: serif ? 400 : 800, fontSize: size, lineHeight: 1, letterSpacing: serif ? 0 : -2, whiteSpace: 'nowrap', color, opacity: o, transform: `scale(${s})`, transformOrigin: align === 'left' ? '0% 60%' : align === 'right' ? '100% 60%' : '50% 60%', fontVariantNumeric: 'tabular-nums', textShadow: color === C.goldHi ? '0 0 26px rgba(243,223,169,0.35)' : '0 0 20px rgba(0,0,0,0.6)'}}>{text}</div>
);
const Tx: React.FC<{x: number; y: number; t: string; size?: number; col?: string; o?: number; mono?: boolean; ls?: number; a?: 'start' | 'middle' | 'end'}> = ({x, y, t, size = 22, col = C.white, o = 1, mono = true, ls = 1, a = 'middle'}) => (
  <text x={x} y={y} textAnchor={a} fontFamily={mono ? MONO : SANS} fontWeight={mono ? 500 : 800} fontSize={size} letterSpacing={ls} fill={col} stroke="none" opacity={o}>{t}</text>
);

// ---------- drawings ----------
// reservoir tank (cylinder) with gold liquid; x,y = top-left of the body, w x h; level 0..1
const Tank: React.FC<{id: string; x: number; y: number; w: number; h: number; level: number; p?: number; f: number}> = ({id, x, y, w, h, level, p = 1, f}) => {
  const ry = w * 0.1;
  const sy = y + h - h * level;
  const wave = Array.from({length: 21}, (_, i) => `${x + (w * i) / 20} ${sy + Math.sin(f / 9 + i * 0.9) * 5}`).join(' L');
  return (
    <g>
      <defs>
        <clipPath id={`tk${id}`}><path d={`M${x} ${y} L${x} ${y + h} A${w / 2} ${ry} 0 0 0 ${x + w} ${y + h} L${x + w} ${y} Z`} /></clipPath>
        <linearGradient id={`lq${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.goldLo} stopOpacity={0.85} /><stop offset="1" stopColor={LIQ} stopOpacity={0.9} /></linearGradient>
      </defs>
      <path d={`M${x} ${y} L${x} ${y + h} A${w / 2} ${ry} 0 0 0 ${x + w} ${y + h} L${x + w} ${y}`} fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} stroke={C.white} strokeWidth={5} {...draw(p)} />
      <g clipPath={`url(#tk${id})`} opacity={cl(p * 2 - 1)}>
        <path d={`M${wave} L${x + w} ${y + h + ry + 10} L${x} ${y + h + ry + 10} Z`} fill={`url(#lq${id})`} />
        <path d={`M${wave}`} fill="none" stroke={C.goldHi} strokeWidth={4} />
        {[0.25, 0.5, 0.75].map((k) => <path key={k} d={`M${x} ${y + h * k} L${x + 26} ${y + h * k}`} stroke={C.line} strokeWidth={4} />)}
      </g>
      <ellipse cx={x + w / 2} cy={y} rx={w / 2} ry={ry} fill="none" stroke={C.white} strokeWidth={5} {...draw(p)} />
    </g>
  );
};
const Coin: React.FC<{x: number; y: number; s?: number; o?: number; glow?: boolean}> = ({x, y, s = 1, o = 1, glow = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} filter={glow ? GLOW : undefined}>
    <ellipse rx={30} ry={10} cy={7} fill={C.goldLo} stroke={C.gold} strokeWidth={3} />
    <ellipse rx={30} ry={10} fill={GFILL} stroke={C.gold} strokeWidth={3} />
  </g>
);
// side-view sedan; origin = centre of the road contact line; 240 wide
const Car: React.FC<{x: number; y: number; s?: number; p?: number; col?: string; dent?: number; dash?: boolean; wheel?: number}> = ({x, y, s = 1, p = 1, col = C.white, dent = 0, dash = false, wheel = 0}) => {
  const d = dash ? {strokeDasharray: '12 9'} : draw(p);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={5 / s} fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={`M-120 -26 L-120 -58 Q-116 -70 -96 -72 L-58 -76 L-30 -112 Q-24 -118 -12 -118 L52 -118 Q64 -118 72 -110 L100 -76 L${112 - dent * 14} ${-70 + dent * 10} Q120 -64 120 -50 L120 -26 Z`} fill={dash ? 'none' : FILL} fillOpacity={dash ? 0 : cl(p * 1.4 - 0.4)} {...d} />
      <path d="M-46 -78 L-22 -108 L14 -108 L14 -78 Z M26 -78 L26 -108 L58 -108 L82 -78 Z" stroke={C.line} {...d} />
      {[-72, 72].map((cx) => (
        <g key={cx} transform={`translate(${cx} -22) rotate(${wheel})`}>
          <circle r={24} fill={FILL} {...d} />
          <path d="M-12 0 L12 0 M0 -12 L0 12" stroke={C.line} strokeWidth={4 / s} opacity={p} />
        </g>
      ))}
      {dent > 0 && <path d="M96 -96 L108 -84 L100 -78 L114 -66" stroke={C.gold} strokeWidth={4 / s} opacity={dent} />}
    </g>
  );
};
// fishing float (bobber); origin = waterline centre
const Bobber: React.FC<{x: number; y: number; s?: number; p?: number}> = ({x, y, s = 1, p = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeWidth={5 / s} strokeLinejoin="round">
    <path d="M0 -150 L0 -78" stroke={C.white} {...draw(p)} />
    <path d="M-62 -10 A62 62 0 0 1 62 -10 Z" fill={C.gold} fillOpacity={0.85 * p} stroke={C.goldHi} {...draw(p)} />
    <path d="M-62 -10 A62 62 0 0 0 62 -10 Z" fill={FILL} fillOpacity={p} stroke={C.white} {...draw(p)} />
    <path d="M0 52 L0 90" stroke={C.white} {...draw(p)} />
  </g>
);
// classical building (bank / insurer); origin = centre of the base; 300 wide
const Building: React.FC<{x: number; y: number; p?: number; col?: string}> = ({x, y, p = 1, col = C.white}) => (
  <g transform={`translate(${x} ${y})`} stroke={col} strokeWidth={5} fill="none" strokeLinejoin="round">
    <path d="M-150 0 L150 0 L150 -22 L-150 -22 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    {[-110, -55, 0, 55, 110].map((cx) => <path key={cx} d={`M${cx - 12} -22 L${cx - 12} -170 M${cx + 12} -22 L${cx + 12} -170`} {...draw(p)} />)}
    <path d="M-150 -170 L150 -170 L150 -190 L-150 -190 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <path d="M-160 -190 L0 -262 L160 -190 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
  </g>
);
// simple person icon; origin = feet centre
const Person: React.FC<{x: number; y: number; p?: number; s?: number}> = ({x, y, p = 1, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={C.white} strokeWidth={5 / s} fill="none" strokeLinecap="round">
    <circle cx={0} cy={-120} r={22} fill={FILL} {...draw(p)} />
    <path d="M-40 0 L-40 -50 Q-40 -88 0 -88 Q40 -88 40 -50 L40 0" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
  </g>
);
// arrow with travelling dashes
const Flow: React.FC<{d: string; o: number; f: number; col?: string; w?: number}> = ({d, o, f, col = C.goldHi, w = 5}) => (
  <path d={d} stroke={col} strokeWidth={w} fill="none" strokeDasharray="14 12" strokeDashoffset={-f * 2.2} opacity={o} strokeLinecap="round" />
);
// a premium-dollar disc split into arcs; origin = centre. a = fraction white (claims), b = fraction dim (costs); rest gold
const arc = (r: number, a0: number, a1: number) => {
  const t0 = a0 * 2 * Math.PI - Math.PI / 2, t1 = a1 * 2 * Math.PI - Math.PI / 2;
  const large = a1 - a0 > 0.5 ? 1 : 0;
  return `M0 0 L${r * Math.cos(t0)} ${r * Math.sin(t0)} A${r} ${r} 0 ${large} 1 ${r * Math.cos(t1)} ${r * Math.sin(t1)} Z`;
};
const Disc: React.FC<{x: number; y: number; r: number; claims: number; costs: number; p?: number; lift?: number; goldO?: number}> = ({x, y, r, claims, costs, p = 1, lift = 0, goldO = 1}) => {
  const tm = (0.95) * 2 * Math.PI - Math.PI / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={FILL} stroke={C.white} strokeWidth={5} {...draw(p)} />
      {claims > 0 && <path d={arc(r - 14, 0, 0.757 * claims)} fill="rgba(244,241,234,0.78)" stroke="none" />}
      {costs > 0 && <path d={arc(r - 14, 0.757, 0.757 + 0.143 * costs)} fill="rgba(244,241,234,0.36)" stroke="none" />}
      <g transform={`translate(${Math.cos(tm) * lift * 60} ${Math.sin(tm) * lift * 60})`} opacity={goldO}>
        <path d={arc(r - 14, 0.9, 1)} fill={C.gold} stroke={C.goldHi} strokeWidth={3} filter={lift > 0 ? GLOW : undefined} />
      </g>
      {Array.from({length: 10}, (_, i) => { const t = i * 0.2 * Math.PI - Math.PI / 2; return <path key={i} d={`M0 0 L${(r - 14) * Math.cos(t)} ${(r - 14) * Math.sin(t)}`} stroke={C.navy} strokeWidth={4} opacity={p} />; })}
      <circle r={r * 0.34} fill={C.navy} stroke={C.gold} strokeWidth={4} opacity={p} />
      <Tx x={0} y={22} t="$1" size={60} col={C.goldHi} mono={false} o={p} />
    </g>
  );
};

// ---------- scenes ----------
const S1: React.FC<{tOwes: number; tCosts: number; tNothing: number}> = ({tOwes, tCosts, tNothing}) => {
  const f = useCurrentFrame();
  const tag = prog(f, tCosts - 6, 14);
  const sw = Math.sin(f / 11) * 7 * tag;
  return (
    <AbsoluteFill>
      <Kicker text="BERKSHIRE HATHAWAY · 30 SEP 2026" at={-20} />
      <Svg>
        <Tank id="a" x={170} y={510} w={480} h={390} level={0.78 + 0.03 * Math.sin(f / 40)} f={f} />
        {[0, 1, 2, 3].map((k) => {
          const t = ((f + k * 11) % 44) / 44;
          return <Coin key={k} x={330 + k * 55} y={440 + t * 180} s={0.7} o={Math.sin(t * Math.PI)} />;
        })}
        {/* cost tag swinging off the tank */}
        <g transform={`translate(668 560) rotate(${sw}) scale(0.92)`} opacity={tag}>
          <path d="M-50 0 L0 -4" stroke={C.gold} strokeWidth={3} />
          <path d="M0 -20 L200 -20 L230 50 L200 120 L0 120 Z" fill={GFILL} stroke={C.gold} strokeWidth={5} />
          <circle cx={26} cy={50} r={9} fill="none" stroke={C.gold} strokeWidth={4} />
          <Tx x={125} y={22} t="COST" size={24} col={C.gold} ls={4} />
          <Tx x={125} y={92} t="< $0" size={56} col={C.goldHi} mono={false} o={prog(f, tNothing - 4, 10)} />
        </g>
      </Svg>
      <Big x={70} y={950} w={870} align="center" size={150} text="$178.5B" s={pulse(f, 30)} />
      <Label x={70} y={1100} w={870} size={24} color={C.white} o={prog(f, tOwes - 10, 12)} text="OWED ON INSURANCE CONTRACTS ('FLOAT')" />
      <Source text="BERKSHIRE HATHAWAY 10-Q, Q3 2026 (FILED 9 NOV 2026)" at={-20} y={1160} />
    </AbsoluteFill>
  );
};

const S2: React.FC<{tFloat: number; tPay: number; tFront: number; tClaims: number; tAll: number}> = ({tFloat, tPay, tFront, tClaims, tAll}) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 10) * 10;
  const wy = 640;
  const wave = Array.from({length: 23}, (_, i) => `${70 + i * 40} ${wy + Math.sin(f / 12 + i * 0.8) * 8}`).join(' L');
  const tl = prog(f, tPay - 4, tClaims - tPay + 8);
  const left = prog(f, tPay - 6, 14);
  const right = prog(f, tClaims - 6, 16);
  const maybe = prog(f, tAll - 4, 12);
  const roll = prog(f, tPay - 6, tFront - tPay + 10);
  return (
    <AbsoluteFill>
      <Kicker text="IT'S CALLED FLOAT" at={-20} />
      <Svg>
        <path d={`M${wave}`} stroke={C.line} strokeWidth={5} fill="none" />
        <Bobber x={505} y={wy + bob} s={0.9} p={prog(f, -6, 16)} />
        <Tx x={620} y={540} t="FLOAT" size={38} col={C.gold} ls={8} a="start" o={prog(f, tFloat - 4, 10)} />
        {/* timeline: premium now → claim later */}
        <path d={`M150 1000 L${150 + 700 * tl} 1000`} stroke={C.white} strokeWidth={5} />
        <rect x={250} y={986} width={500 * cl((tl - 0.12) / 0.75)} height={28} fill={C.gold} opacity={0.75} />
        <Tx x={500} y={1056} t="← THE MONEY WAITS HERE →" size={22} col={C.goldHi} ls={2} o={cl((tl - 0.6) * 3)} />
        <Car x={170 - 120 * (1 - roll)} y={960} s={0.75} p={left} wheel={roll * 300} />
        <g opacity={left}>
          <Coin x={170} y={850 - 20 * Math.sin(f / 9)} s={1} glow />
          <Tx x={170} y={800} t="PREMIUM · NOW" size={22} col={C.gold} ls={2} />
        </g>
        <g opacity={right * (1 - 0.55 * maybe)}>
          <Car x={830} y={960} s={0.75} p={right} dent={right} dash={maybe > 0.5} />
        </g>
        <Tx x={830} y={800} t="CLAIM · LATER" size={22} col={C.white} ls={2} o={right} />
        <Tx x={830} y={830} t="IF AT ALL" size={22} col={C.dim} ls={2} o={maybe} />
      </Svg>
    </AbsoluteFill>
  );
};

const S3: React.FC<{tBerk: number; tInv: number; tMoney: number}> = ({tBerk, tInv, tMoney}) => {
  const f = useCurrentFrame();
  const pipe = prog(f, -4, tInv + 6);
  const i1 = prog(f, tBerk - 6, 12), i2 = prog(f, tInv - 6, 12), i3 = prog(f, tMoney - 8, 12);
  return (
    <AbsoluteFill>
      <Kicker text="IN BETWEEN" at={-20} />
      <Svg>
        <Tank id="b" x={90} y={560} w={300} h={380} level={0.72} f={f} />
        <Tx x={240} y={1010} t="FLOAT" size={26} col={C.gold} ls={6} />
        <path d="M390 800 L470 800 L470 560 L560 560 M470 750 L560 750 M470 800 L470 940 L560 940" stroke={C.white} strokeWidth={5} fill="none" {...draw(pipe)} />
        <Flow d="M390 800 L470 800 L470 560 L560 560" o={i1} f={f} />
        <Flow d="M390 800 L560 750" o={0} f={f} />
        <Flow d="M470 800 L470 940 L560 940" o={i3} f={f} />
        {/* T-bill */}
        <g opacity={i1} transform={`translate(${740 - 30 * (1 - i1)} 560)`}>
          <rect x={-170} y={-60} width={340} height={120} rx={10} fill={FILL} stroke={C.white} strokeWidth={5} />
          <circle cx={-110} cy={0} r={30} fill="none" stroke={C.gold} strokeWidth={4} />
          <Tx x={40} y={10} t="T-BILLS" size={30} col={C.white} ls={3} />
        </g>
        {/* stock certificate */}
        <g opacity={i2} transform={`translate(${740 - 30 * (1 - i2)} 750)`}>
          <path d="M-170 -60 L170 -60 L170 60 L-170 60 Z" fill={FILL} stroke={C.white} strokeWidth={5} />
          <path d="M-140 -36 L-60 -36 M-140 -10 L-80 -10" stroke={C.line} strokeWidth={6} />
          <path d={`M-40 30 L10 ${10 - 10 * Math.sin(f / 14)} L60 18 L130 -34`} stroke={C.gold} strokeWidth={5} fill="none" />
          <Tx x={-90} y={42} t="STOCKS" size={24} col={C.white} ls={3} />
        </g>
        {/* cash */}
        <g opacity={i3} transform={`translate(${740 - 30 * (1 - i3)} 940)`}>
          {[0, 1, 2, 3].map((k) => <Coin key={k} x={-80 + k * 50} y={10 - k * 14} s={0.9} />)}
          <Tx x={110} y={18} t="CASH" size={28} col={C.white} ls={3} />
        </g>
      </Svg>
      <Source text="INSURERS' CASH, T-BILLS AND INVESTMENTS: $585.1B, 30 SEP 2026 (FLOAT PLUS SHAREHOLDER CAPITAL) · 10-Q" at={-20} y={1100} />
    </AbsoluteFill>
  );
};

const S4: React.FC<{tGeico: number; tPaid: number; tNinety: number; tClaims: number; tCosts: number}> = ({tGeico, tPaid, tNinety, tClaims, tCosts}) => {
  const f = useCurrentFrame();
  const months = 9;
  const car = prog(f, tGeico - 8, 22);
  const claims = prog(f, tPaid - 2, tClaims - tPaid + 6);
  const costs = prog(f, tCosts - 6, 12);
  return (
    <AbsoluteFill>
      <Kicker text="GEICO · JAN–SEP 2026" at={-20} />
      <Svg>
        {Array.from({length: 12}, (_, i) => {
          const on = prog(f, 4 + i * 4, 6) * (i < months ? 1 : 0);
          return <g key={i}>
            <rect x={70 + i * 72} y={400} width={60} height={46} rx={6} fill={i < months ? C.gold : 'none'} fillOpacity={0.55 * on} stroke={i < months ? C.gold : C.line} strokeWidth={3} />
            <Tx x={100 + i * 72} y={431} t={'JFMAMJJASOND'[i]} size={22} col={i < months ? C.white : C.dim} />
          </g>;
        })}
        <Disc x={330} y={750} r={220} claims={claims} costs={costs} p={prog(f, -8, 16)} />
        <path d="M70 1080 L940 1080" stroke={C.line} strokeWidth={4} />
        <Car x={-150 + 380 * car} y={1080} s={0.62} p={1} wheel={car * 400} />
        <Tx x={-150 + 380 * car} y={984} t="GEICO" size={22} col={C.gold} ls={4} o={car} />
      </Svg>
      <Label x={590} y={520} w={350} align="left" size={24} color={C.white} o={prog(f, tPaid - 8, 10)} text={'OF EACH\nPREMIUM DOLLAR'} />
      <Big x={590} y={600} w={350} size={150} text="90¢" o={prog(f, tNinety - 4, 10)} s={pulse(f, tNinety + 4)} />
      <Label x={590} y={780} w={350} align="left" size={24} color={C.white} o={prog(f, tClaims - 6, 10)} text="■ CLAIMS 75.7¢" />
      <Label x={590} y={822} w={350} align="left" size={24} color={C.dim} o={prog(f, tCosts - 6, 10)} text="■ COSTS 14.3¢" />
      <Source text="GEICO PREMIUMS EARNED $33.9B; CLAIMS + COSTS $30.5B (90.0%), 9 MONTHS TO 30 SEP 2026 · BERKSHIRE 10-Q" at={-20} y={1130} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{tTen: number; tProfit: number}> = ({tTen, tProfit}) => {
  const f = useCurrentFrame();
  const lift = prog(f, -6, 24);
  const drop = prog(f, tProfit - 4, 22);
  return (
    <AbsoluteFill>
      <Kicker text="THE OTHER 10¢" at={-20} />
      <Svg>
        <Disc x={330} y={700} r={220} claims={1} costs={1} lift={lift} goldO={1 - drop} />
        <g opacity={drop}>
          <Coin x={760} y={720 + 200 * drop} s={1.4} glow />
        </g>
        <path d="M640 1000 L880 1000" stroke={C.gold} strokeWidth={5} opacity={drop} />
      </Svg>
      <Big x={600} y={560} w={340} size={150} text="10¢" o={prog(f, tTen - 6, 10)} s={pulse(f, tTen + 4)} />
      <Label x={600} y={1020} w={340} size={24} color={C.goldHi} o={prog(f, tProfit - 6, 10)} text={'UNDERWRITING\nPROFIT'} />
      <Source text="GEICO PRE-TAX UNDERWRITING EARNINGS $3.4B, 9 MONTHS 2026 · 10-Q" at={-20} y={1150} />
    </AbsoluteFill>
  );
};

const S6: React.FC<{tPaid: number; tFiling: number; tNeg: number}> = ({tPaid, tFiling, tNeg}) => {
  const f = useCurrentFrame();
  const sw = prog(f, tPaid - 10, 26);
  const ang = 40 - 85 * sw + Math.sin(f / 7) * 2 * sw; // degrees: + = cost, − = negative cost
  const stamp = prog(f, tNeg - 2, 8);
  const r = 260, cx = 505, cy = 900;
  return (
    <AbsoluteFill>
      <Kicker text="THE COST OF FLOAT" at={-20} />
      <Svg>
        <path d={`M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}`} stroke={C.white} strokeWidth={6} fill="none" {...draw(prog(f, -8, 16))} />
        <path d={`M${cx - r + 20} ${cy} A${r - 20} ${r - 20} 0 0 1 ${cx} ${cy - r + 20}`} stroke={C.gold} strokeWidth={16} fill="none" opacity={0.6} />
        {Array.from({length: 11}, (_, i) => { const t = (-90 + i * 18) * Math.PI / 180; return <path key={i} d={`M${cx + Math.sin(t) * (r - 8)} ${cy - Math.cos(t) * (r - 8)} L${cx + Math.sin(t) * (r - (i % 5 ? 34 : 54))} ${cy - Math.cos(t) * (r - (i % 5 ? 34 : 54))}`} stroke={C.line} strokeWidth={5} />; })}
        <Tx x={cx} y={cy - r - 22} t="0" size={34} col={C.white} mono={false} />
        <Tx x={cx - r - 10} y={cy + 50} t="BELOW ZERO" size={22} col={C.gold} ls={2} a="start" />
        <Tx x={cx + r + 10} y={cy + 50} t="COSTS MONEY" size={22} col={C.dim} ls={2} a="end" />
        <g transform={`translate(${cx} ${cy}) rotate(${ang})`}><path d={`M0 0 L0 ${-(r - 50)}`} stroke={C.goldHi} strokeWidth={8} strokeLinecap="round" /></g>
        <circle cx={cx} cy={cy} r={18} fill={C.gold} />
        {[0, 1, 2].map((k) => { const t = ((f + k * 14) % 42) / 42; return <Coin key={k} x={300 + t * 205} y={520 + t * 250} s={0.7} o={sw * Math.sin(t * Math.PI)} />; })}
      </Svg>
      <div style={{position: 'absolute', left: 300, top: 1000, width: 410, textAlign: 'center', fontFamily: MONO, fontSize: 52, letterSpacing: 10, color: C.goldHi, border: `5px solid ${C.gold}`, padding: '6px 0', opacity: stamp, transform: `rotate(-6deg) scale(${1.25 - 0.25 * stamp})`}}>NEGATIVE</div>
      <Label x={70} y={430} w={870} size={26} color={C.white} o={prog(f, tFiling - 8, 12)} text={'“THE AVERAGE COST OF FLOAT\nWAS NEGATIVE”'} />
      <Source text="BERKSHIRE 10-Q, 9 MONTHS TO 30 SEP 2026 (ALSO IN 2025)" at={tFiling - 8} y={1110} />
    </AbsoluteFill>
  );
};

const S7: React.FC<{tUnder: number; t61: number; t103: number; tDiv: number}> = ({tUnder, t61, t103, tDiv}) => {
  const f = useCurrentFrame();
  const sc = 44;
  const base = 1040;
  const b1 = prog(f, t61 - 16, 26), b2 = prog(f, t103 - 16, 30);
  const h1 = 6.1 * sc * b1, h2 = 10.3 * sc * b2;
  return (
    <AbsoluteFill>
      <Kicker text="ALL ITS INSURERS · JAN–SEP 2026" at={-20} />
      <Svg>
        {['GEICO', 'BH PRIMARY', 'BH REINSURANCE'].map((t, k) => { const o = prog(f, k * 7, 12); return <g key={t} opacity={o * (1 - 0.6 * b2)}>
          <rect x={70 + k * 285} y={392} width={250} height={48} rx={24} fill={FILL} stroke={C.gold} strokeWidth={3} />
          <Tx x={195 + k * 285} y={424} t={t} size={20} col={C.white} ls={2} />
          <path d={`M${195 + k * 285} 440 L${195 + k * 285} ${470 + 20 * o}`} stroke={C.gold} strokeWidth={3} strokeDasharray="6 6" strokeDashoffset={-f} />
        </g>; })}
        <path d={`M70 ${base} L940 ${base}`} stroke={C.line} strokeWidth={4} />
        {[2, 4, 6, 8, 10].map((v) => <path key={v} d={`M70 ${base - v * sc} L940 ${base - v * sc}`} stroke={C.line} strokeWidth={2} opacity={0.35} strokeDasharray="6 10" />)}
        <rect x={170} y={base - h1} width={230} height={h1} fill={GFILL} stroke={C.gold} strokeWidth={5} />
        <rect x={570} y={base - h2} width={230} height={h2} fill={GFILL} stroke={C.goldHi} strokeWidth={5} />
        {[0, 1, 2].map((k) => { const t = ((f + k * 12) % 36) / 36; return <Coin key={k} x={640 + k * 45} y={base - h2 - 40 + t * 40} s={0.7} o={b2 * Math.sin(t * Math.PI)} />; })}
        <Tx x={285} y={base + 40} t="UNDERWRITING" size={22} col={C.white} ls={2} o={prog(f, tUnder - 6, 10)} />
        <Tx x={685} y={base + 40} t="INTEREST + DIVIDENDS" size={22} col={C.white} ls={2} o={prog(f, tDiv - 10, 10)} />
      </Svg>
      <Big x={135} y={base - 6.1 * sc - 130} w={300} align="center" size={104} text="$6.1B" o={prog(f, t61 - 4, 10)} />
      <Big x={485} y={base - 10.3 * sc - 125} w={400} align="center" size={104} text="$10.3B" o={prog(f, t103 - 4, 10)} />
      <Source text="PRE-TAX, 9 MONTHS TO 30 SEP 2026 · INVESTMENT INCOME ALSO COMES FROM SHAREHOLDER CAPITAL · 10-Q" at={-20} y={1110} />
    </AbsoluteFill>
  );
};

const S8: React.FC<{tBank: number; tInsurer: number; tPaid: number; end: number}> = ({tBank, tInsurer, tPaid, end}) => {
  const f = useCurrentFrame();
  const L = prog(f, -8, 18), R = prog(f, tInsurer - 10, 18);
  const wm = prog(f, end - 34, 14);
  return (
    <AbsoluteFill>
      <Kicker text="THE BLUEPRINT · OUR READING" at={-20} />
      <Svg>
        <Building x={280} y={760} p={L} />
        <Tx x={280} y={800} t="BANK" size={26} col={C.white} ls={6} o={L} />
        <Person x={280} y={1060} p={L} s={0.8} />
        <Flow d="M210 820 Q170 900 230 960" o={prog(f, tBank, 12)} f={f} col={C.white} />
        <Tx x={180} y={900} t="PAYS" size={20} col={C.dim} a="end" o={prog(f, tBank, 12)} />
        <Tx x={180} y={926} t="INTEREST" size={20} col={C.dim} a="end" o={prog(f, tBank, 12)} />
        <Building x={730} y={760} p={R} col={C.gold} />
        <Tx x={730} y={800} t="INSURER" size={26} col={C.gold} ls={6} o={R} />
        <Person x={730} y={1060} p={R} s={0.8} />
        <Flow d="M800 960 Q860 900 800 820" o={prog(f, tPaid - 6, 12)} f={f} />
        {[0, 1].map((k) => { const t = ((f + k * 18) % 36) / 36; return <Coin key={k} x={826 + 20 * Math.sin(t * Math.PI)} y={950 - t * 120} s={0.6} o={prog(f, tPaid - 6, 12) * Math.sin(t * Math.PI)} />; })}
        <Tx x={880} y={900} t="GETS" size={20} col={C.gold} a="start" o={prog(f, tPaid - 6, 12)} />
        <Tx x={880} y={926} t="PAID" size={20} col={C.gold} a="start" o={prog(f, tPaid - 6, 12)} />
        <path d="M505 480 L505 1060" stroke={C.line} strokeWidth={3} strokeDasharray="8 10" opacity={R} />
      </Svg>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1160, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm, background: C.obsidian}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const BerkshireInsuranceFloat: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const a = (id: string, w: string, i: number, n = 0) => WT(id, w, n) - cut[i];
  const scenes = [
    <S1 tOwes={a('L1', 'owes', 0)} tCosts={a('L1', 'costs', 0)} tNothing={a('L1', 'nothing', 0)} />,
    <S2 tFloat={a('L2', 'float', 1)} tPay={a('L3', 'pay', 1)} tFront={a('L3', 'front', 1)} tClaims={a('L3', 'claims', 1)} tAll={a('L3', 'all', 1)} />,
    <S3 tBerk={a('L4', 'berkshire', 2)} tInv={a('L4', 'invests', 2)} tMoney={a('L4', 'money', 2)} />,
    <S4 tGeico={a('L5', 'geico', 3)} tPaid={a('L5', 'paid', 3)} tNinety={a('L5', '90', 3)} tClaims={a('L5', 'claims', 3)} tCosts={a('L5', 'costs', 3)} />,
    <S5 tTen={a('L6', '10', 4)} tProfit={a('L6', 'profit', 4)} />,
    <S6 tPaid={a('L7', 'paid', 5)} tFiling={a('L7', 'filing', 5)} tNeg={a('L7', 'negative', 5)} />,
    <S7 tUnder={a('L8', 'underwriting', 6)} t61={a('L8', '$6.1', 6)} t103={a('L8', '$10.3', 6)} tDiv={a('L8', 'dividends', 6)} />,
    <S8 tBank={a('L9', 'bank', 7)} tInsurer={a('L9', 'insurer', 7)} tPaid={a('L9', 'paid', 7)} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [700, 700, 760, 720, 720, 800, 820, 820];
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
      <Audio src={staticFile('cb/berkshire-insurance-float/vo.wav')} />
      <Audio src={staticFile('sfx/px_dark-mystery.mp3')} volume={music} />
      {ids.map((id, i) => pauses[i] >= 0.35 ? <SFX key={id} at={cut[i + 1] - 22} file="whoosh.wav" vol={0.05} /> : null)}
      <SFX at={WT('L1', 'nothing') + 26} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L5', '90') + 14} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L7', 'negative') + 24} file="stamp.wav" vol={0.10} />
      <SFX at={WT('L9', 'it', 1) + 16} file="shimmer.wav" vol={0.09} />
    </AbsoluteFill>
  );
};
