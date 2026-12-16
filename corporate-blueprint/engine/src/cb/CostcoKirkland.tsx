// Corporate Blueprint #019 — How Costco's Kirkland brand works: $100B a year, and a lever on every big brand beside it
// (Costco Q1 FY2027 call, 10 Dec 2026, CEO Ron Vachris: Kirkland Signature "reached $100 billion in annual sales in fiscal year 2026";
//  on a Kirkland item next to a national brand: it "will make a vendor and a supplier think about their pricing", and vendors have brought
//  prices down on more than one occasion (TIKR, 13 Dec 2026; Parade, 15 Dec 2026). CFO Gary Millerchip, same call: KS organic extra-virgin
//  olive oil "from $16.89 to $15.59". CFO, Q4 FY2026 call, 24 Sep 2026: "savings of at least 15% to 20% compared to national brand
//  equivalent with equal or better quality". Nike FY2026 revenue $46.4B (30 Jun 2026); Coca-Cola 2025 net revenues $47.9B (10 Feb 2026).
//  1995 launch and earlier labels: Supermarket News, 9 Oct 1995; Fortune, 4 Jun 2024 ("30 different store brand names").
//  Our calculations: 46.4 + 47.9 = 94.3; 16.89 − 15.59 = 1.30.)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './costco-kirkland.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, Source, draw, fade, loadCbFonts, prog} from './kit';

const FPS = 30;
export const CKL_FRAMES = Math.round(vo.total * FPS) + 18;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9$.,%'-]/g, '').startsWith(w.toLowerCase()));
  const x = xs[Math.min(nth, xs.length - 1)];
  return Math.round((x ? x.s : ln.start) * FPS);
};
const LS = (id: string) => Math.round(vo.lines.find((l) => l.id === id)!.start * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const DIM = 'rgba(244,241,234,0.6)';
const FILL = '#13233A';
const GFILL = '#2A2417';
const pulse = (f: number, at: number, k = 0.08) => 1 + k * Math.max(0, 1 - Math.abs(f - at) / 9);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>{children}</svg>;
const Label: React.FC<{x: number; y: number; w?: number; text: string; o: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; ls?: number}> = ({x, y, w = 300, text, o, color = C.gold, size = 24, align = 'center', ls = 3}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: MONO, fontWeight: 500, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.35, whiteSpace: 'pre-line'}}>{text}</div>
);
const Big: React.FC<{x: number; y: number; text: string; o: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; s?: number}> = ({x, y, text, o, color = C.goldHi, size = 130, w = 420, align = 'left', s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: -2, whiteSpace: 'nowrap', color, opacity: o, transform: `scale(${s})`, transformOrigin: align === 'left' ? '0% 60%' : align === 'right' ? '100% 60%' : '50% 60%', fontVariantNumeric: 'tabular-nums', textShadow: color === C.goldHi ? '0 0 26px rgba(243,223,169,0.35)' : '0 0 20px rgba(0,0,0,0.6)'}}>{text}</div>
);
const Tx: React.FC<{x: number; y: number; t: string; size?: number; col?: string; o?: number; mono?: boolean; ls?: number}> = ({x, y, t, size = 22, col = C.white, o = 1, mono = true, ls = 1}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={mono ? MONO : SANS} fontWeight={mono ? 500 : 800} fontSize={size} letterSpacing={ls} fill={col} stroke="none" opacity={o}>{t}</text>
);

// ---------- generic products (no real packaging): drawn from a bottom-centre origin ----------
type Kind = 'carton' | 'jar' | 'bottle' | 'roll' | 'can' | 'bag';
const Product: React.FC<{k: Kind; x: number; y: number; s?: number; gold?: boolean; text?: string; rot?: number; o?: number; p?: number; ts?: number}> = ({k, x, y, s = 1, gold = false, text = '', rot = 0, o = 1, p = 1, ts}) => {
  const c = gold ? C.gold : C.white;
  const fl = gold ? GFILL : FILL;
  const d = draw(p);
  const lab = (lx: number, ly: number, lw: number, lh: number, size = 17) => (
    <g>
      <rect x={lx} y={ly} width={lw} height={lh} fill={gold ? C.gold : C.obsidian} stroke={c} strokeWidth={2} />
      {text && <Tx x={lx + lw / 2} y={ly + lh / 2 + (ts ?? size) * 0.36} t={text} size={ts ?? size} col={gold ? C.obsidian : C.white} ls={0} />}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o} stroke={c} strokeWidth={3.5} strokeLinejoin="round" fill={fl}>
      {k === 'carton' && <><path d="M-70 -170 L-44 -198 L96 -198 L70 -170 Z" {...d} /><path d="M70 -170 L96 -198 L96 -26 L70 0 Z" {...d} /><rect x={-70} y={-170} width={140} height={170} {...d} />{lab(-58, -112, 116, 46)}</>}
      {k === 'jar' && <><rect x={-52} y={-186} width={104} height={30} rx={6} {...d} /><path d="M-46 -156 L46 -156 C70 -144 74 -130 74 -112 L74 -18 Q74 0 56 0 L-56 0 Q-74 0 -74 -18 L-74 -112 C-74 -130 -70 -144 -46 -156 Z" {...d} />{lab(-66, -104, 132, 54)}</>}
      {k === 'bottle' && <><rect x={-17} y={-236} width={34} height={24} rx={4} {...d} /><path d="M-14 -212 L14 -212 L14 -176 C20 -150 48 -146 48 -112 L48 -14 Q48 0 34 0 L-34 0 Q-48 0 -48 -14 L-48 -112 C-48 -146 -20 -150 -14 -176 Z" {...d} />{lab(-48, -100, 96, 50, 15)}</>}
      {k === 'roll' && <><path d="M-72 -138 L-72 -18 C-72 8 72 8 72 -18 L72 -138 Z" {...d} /><ellipse cx={0} cy={-138} rx={72} ry={24} {...d} /><ellipse cx={0} cy={-138} rx={24} ry={8} />{lab(-60, -94, 120, 48)}</>}
      {k === 'can' && <><path d="M-46 -150 L-46 -12 C-46 6 46 6 46 -12 L46 -150 Z" {...d} /><ellipse cx={0} cy={-150} rx={46} ry={13} {...d} /><path d="M-8 -152 L12 -154" />{lab(-46, -102, 92, 54, 15)}</>}
      {k === 'bag' && <><path d="M-70 -176 L-58 -186 L-44 -176 L-30 -186 L-14 -176 L0 -186 L14 -176 L30 -186 L44 -176 L58 -186 L70 -176 C62 -120 84 -60 74 0 L-74 0 C-84 -60 -62 -120 -70 -176 Z" {...d} /><path d="M-66 -154 L66 -154" />{lab(-64, -108, 128, 52)}</>}
    </g>
  );
};

// shopping cart (basket top-left at 0,0; ~700 wide)
const CartBack: React.FC<{col?: string}> = ({col = C.line}) => (
  <g stroke={col} strokeWidth={3} fill="rgba(12,23,38,0.6)"><path d="M0 0 L640 0 L585 250 L62 250 Z" /></g>
);
const CartFront: React.FC<{a: number; col?: string}> = ({a, col = C.goldLo}) => (
  <g stroke={col} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {Array.from({length: 13}, (_, i) => <line key={i} x1={i * 53.3} y1={0} x2={62 + i * 43.6} y2={250} strokeWidth={2} opacity={0.75} />)}
    {[62, 125, 188].map((y) => <line key={y} x1={y * 0.248} y1={y} x2={640 - y * 0.22} y2={y} strokeWidth={2} opacity={0.75} />)}
    <path d="M-92 -44 L-36 -44 L0 0 L640 0 L585 250 L62 250 L0 0" stroke={C.gold} strokeWidth={6} />
    <path d="M62 250 L96 318 L590 318" stroke={C.gold} strokeWidth={6} />
    <path d="M-104 -44 L-60 -44" stroke={C.goldHi} strokeWidth={14} />
    {[150, 540].map((x) => (
      <g key={x} transform={`translate(${x} 348)`}>
        <circle r={27} fill={C.obsidian} stroke={C.gold} strokeWidth={5} />
        <g transform={`rotate(${a})`} stroke={C.gold} strokeWidth={3}><path d="M0 -18 L0 18 M-18 0 L18 0" /></g>
      </g>
    ))}
  </g>
);
const Floor: React.FC<{y: number; v?: number; o?: number}> = ({y, v = 7, o = 1}) => {
  const f = useCurrentFrame();
  return <g opacity={o}><line x1={70} y1={y} x2={940} y2={y} stroke={C.line} strokeWidth={3} /><line x1={70} y1={y + 18} x2={940} y2={y + 18} stroke={C.line} strokeWidth={3} strokeDasharray="70 50" strokeDashoffset={-f * v} /></g>;
};

// ---------- scenes ----------
const S1: React.FC<{tStore: number}> = ({tStore}) => {
  const f = useCurrentFrame();
  const items: {k: Kind; x: number; y: number; at: number; s: number; r: number}[] = [
    {k: 'carton', x: 330, y: 985, at: -40, s: 1.05, r: 0}, {k: 'jar', x: 500, y: 985, at: -40, s: 1, r: 0}, {k: 'roll', x: 665, y: 985, at: -40, s: 0.95, r: 0},
    {k: 'bottle', x: 420, y: 900, at: 6, s: 0.95, r: -9}, {k: 'bag', x: 590, y: 880, at: 24, s: 0.92, r: 7}, {k: 'can', x: 745, y: 900, at: 44, s: 1, r: 12}, {k: 'carton', x: 300, y: 830, at: 66, s: 0.8, r: -6}, {k: 'jar', x: 700, y: 800, at: 88, s: 0.8, r: -8},
  ];
  const bob = Math.sin(f / 5) * 1.6;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 19 · ONE STORE BRAND" at={-20} />
      <Big x={70} y={392} w={870} size={210} align="center" text="$100B" o={1} s={pulse(f, 14, 0.05)} />
      <Svg>
        <g transform={`translate(0 ${bob})`}>
          <g transform="translate(190 750)"><CartBack /></g>
          {items.map((it, i) => {
            const p = cl((f - it.at) / 13); const yy = it.y - (1 - p * p) * 150;
            const lit = cl((f - tStore - i * 3) / 10);
            return <g key={i} opacity={cl(p * 4)} filter={lit > 0 && lit < 1 ? GLOW : undefined}><Product k={it.k} x={it.x} y={yy} s={it.s} rot={it.r * p} gold={i < 3 || f > tStore + i * 3} /></g>;
          })}
          <g transform="translate(190 750)"><CartFront a={f * 9} /></g>
        </g>
        <Floor y={1128} />
      </Svg>
      <Label x={70} y={606} w={870} text="SOLD UNDER ONE LABEL, IN ONE YEAR" o={1} color={C.white} size={27} ls={3} />
      <Source text="Costco CEO, Q1 FY2027 call, 10 Dec 2026 (fiscal 2026 sales)" at={-20} y={1168} />
    </AbsoluteFill>
  );
};

const Crate: React.FC<{x: number; y: number; w?: number; h?: number; gold?: boolean; frac?: number}> = ({x, y, w = 190, h = 52, gold = false, frac = 1}) => {
  const c = gold ? C.gold : C.white; const hh = h * frac;
  return (
    <g stroke={c} strokeWidth={3} fill={gold ? GFILL : FILL} strokeLinejoin="round">
      <rect x={x} y={y + h - hh} width={w} height={hh - 4} />
      {frac > 0.5 && <path d={`M${x + 14} ${y + h - hh / 2 - 2} L${x + w - 14} ${y + h - hh / 2 - 2}`} strokeWidth={1.8} opacity={0.6} />}
      <rect x={x + w / 2 - 16} y={y + h - hh} width={32} height={Math.max(4, hh - 4)} strokeWidth={1.8} opacity={0.7} />
    </g>
  );
};
const S2: React.FC<{tNike: number; tCoke: number; tComb: number}> = ({tNike, tCoke, tComb}) => {
  const f = useCurrentFrame();
  const base = 1076, H = 54;
  const fall = (at: number) => { const p = cl((f - at) / 9); return {o: cl(p * 4), dy: -(1 - p * p) * 260}; };
  const nike = [1, 1, 1, 1, 0.64], coke = [1, 1, 1, 1, 0.79];
  const nikeTop = base - 4.64 * H, cokeTop = base - 9.43 * H, goldTop = base - 10 * H;
  const pc = prog(f, tComb, 14);
  const o1 = cl((f - tNike) / 8), o2 = cl((f - tCoke) / 8);
  return (
    <AbsoluteFill>
      <Kicker text="1 BOX = $10 BILLION" at={0} />
      <Svg>
        <line x1={70} y1={base} x2={940} y2={base} stroke={C.line} strokeWidth={4} />
        {nike.map((fr, i) => { const q = fall(tNike - 4 + i * 4); return <g key={i} opacity={q.o} transform={`translate(0 ${q.dy})`}><Crate x={370} y={base - (i + 1) * H} h={H} frac={fr} /></g>; })}
        {coke.map((fr, i) => { const q = fall(tCoke - 4 + i * 4); return <g key={i} opacity={q.o} transform={`translate(0 ${q.dy})`}><Crate x={370} y={nikeTop - (i + 1) * H} h={H} frac={fr} /></g>; })}
        {Array.from({length: 10}, (_, i) => { const q = fall(-6 + i * 2.4); return <g key={i} opacity={q.o} transform={`translate(0 ${q.dy})`} filter={pc > 0.1 ? GLOW : undefined}><Crate x={650} y={base - (i + 1) * H} h={H} gold /></g>; })}
        <line x1={360} y1={cokeTop} x2={mix(360, 930, pc)} y2={cokeTop} stroke={C.goldHi} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={-f} opacity={pc} />
        {/* sneaker */}
        <g transform="translate(96 902)" opacity={o1} stroke={C.white} strokeWidth={4} fill={FILL} strokeLinejoin="round" strokeLinecap="round">
          <path d="M6 14 C26 24 44 22 58 4 C82 34 116 50 160 56 C176 60 178 72 176 84 L6 84 Z" {...draw(prog(f, tNike - 4, 18))} />
          <path d="M6 72 L177 72 M78 30 L92 18 M94 40 L108 28 M110 47 L123 36" />
        </g>
        {/* glass bottle of cola, generic */}
        <g transform={`translate(176 640)`} opacity={o2}>
          <g stroke={C.white} strokeWidth={4} fill={FILL} strokeLinejoin="round"><path d="M-12 -90 L12 -90 L12 -56 C14 -30 34 -22 34 6 L34 64 Q34 76 22 76 L-22 76 Q-34 76 -34 64 L-34 6 C-34 -22 -14 -30 -12 -56 Z" {...draw(prog(f, tCoke - 4, 18))} /><rect x={-15} y={-104} width={30} height={14} rx={3} /></g>
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={-16 + i * 11} cy={60 - ((f * 1.6 + i * 23) % 80)} r={4} fill={C.white} opacity={0.6} />)}
        </g>
      </Svg>
      <Label x={70} y={996} w={280} align="left" text={'NIKE  $46.4B'} o={o1} color={C.white} size={27} ls={1} />
      <Label x={70} y={730} w={290} align="left" text={'COCA-COLA\n$47.9B'} o={o2} color={C.white} size={27} ls={1} />
      <Big x={340} y={cokeTop - 92} w={250} size={62} align="center" color={C.white} text="$94.3B" o={pc} />
      <Big x={600} y={goldTop - 98} w={290} size={84} align="center" text="$100B" o={cl((f - 14) / 8)} s={pulse(f, tComb + 6, 0.1)} />
      <Source text="Annual revenue: Nike FY2026, Coca-Cola 2025. Right: the store brand's retail sales, FY2026" at={6} y={1104} />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tLabel: number; t95: number; tRep: number}> = ({tLabel, t95, tRep}) => {
  const f = useCurrentFrame();
  const its: {k: Kind; x: number; y: number; t: string; ts: number}[] = [
    {k: 'can', x: 170, y: 862, t: 'SIMPLY SODA', ts: 12.5}, {k: 'roll', x: 395, y: 862, t: 'CHELSEA', ts: 20}, {k: 'jar', x: 620, y: 862, t: 'MERIDIAN', ts: 20}, {k: 'bottle', x: 830, y: 862, t: 'WINTREE', ts: 18},
    {k: 'bag', x: 190, y: 1108, t: 'NUTRA NUGGETS', ts: 14}, {k: 'carton', x: 425, y: 1108, t: 'HATTIE BROOKS', ts: 13.5}, {k: 'jar', x: 650, y: 1108, t: 'BRAND 7', ts: 20}, {k: 'can', x: 850, y: 1108, t: 'BRAND 8', ts: 18},
  ];
  its[6].t = '· · ·'; its[7].t = '· · ·';
  const p0 = prog(f, 0, 16);
  return (
    <AbsoluteFill>
      <Kicker text="COSTCO'S OWN LABEL" at={0} />
      <Svg>
        {/* label roll feeding stickers */}
        <g transform={`translate(505 478) scale(${mix(0.92, 1, p0) * pulse(f, tLabel, 0.05)}) translate(-505 -478)`} filter={GLOW}>
          <path d="M170 400 L800 400 L860 478 L800 556 L170 556 Q150 556 150 536 L150 420 Q150 400 170 400 Z" fill={C.gold} stroke={C.goldHi} strokeWidth={4} />
          <circle cx={812} cy={478} r={13} fill={C.obsidian} />
          <path d="M812 478 C850 440 900 420 934 400" stroke={C.goldHi} strokeWidth={4} fill="none" />
          <text x={470} y={510} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={92} letterSpacing={2} fill={C.obsidian}>KIRKLAND</text>
        </g>
        {[868, 1114].map((y, i) => <g key={y}><path d={`M70 ${y} L940 ${y} L940 ${y + 14} L70 ${y + 14} Z`} fill={FILL} stroke={C.line} strokeWidth={3} {...draw(prog(f, 4 + i * 5, 18))} /></g>)}
        {its.map((it, i) => {
          const at = tRep + i * 5; const p = cl((f - at) / 11); const g = f >= at + 10;
          const o = cl((f - 6 - i * 10) / 9);
          const sx = mix(505, it.x, p), sy = mix(540, it.y - 78, p) - Math.sin(p * Math.PI) * 40;
          const wob = !g ? Math.sin(f / 7 + i) * 1.2 : 0;
          return (
            <g key={i}>
              <g opacity={o} transform={`translate(${it.x} ${it.y}) scale(${pulse(f, at + 12, 0.1)}) translate(${-it.x} ${-it.y})`}><Product k={it.k} x={it.x} y={it.y} s={0.98} rot={wob} gold={g} text={g ? 'KIRKLAND' : it.t} ts={g ? (it.k === 'bottle' || it.k === 'can' ? 16 : 21) : it.ts} /></g>
              {p > 0 && p < 1 && <rect x={sx - 55} y={sy - 22} width={110} height={44} fill={C.gold} stroke={C.goldHi} strokeWidth={3} transform={`rotate(${(1 - p) * 40} ${sx} ${sy})`} />}
            </g>
          );
        })}
      </Svg>
      <Big x={70} y={580} w={870} size={84} align="center" text="1995" o={cl((f - t95) / 6) * 0.98} color={C.white} s={pulse(f, t95 + 4, 0.12)} />
      <Source text="Supermarket News, 9 Oct 1995 · Fortune, 4 Jun 2024 (~30 earlier labels)" at={t95} y={1152} />
    </AbsoluteFill>
  );
};

const Nuts: React.FC<{x: number; y: number; col: string}> = ({x, y, col}) => (
  <g stroke={col} strokeWidth={2.5} fill="none" opacity={0.75}>
    {Array.from({length: 22}, (_, i) => { const r = Math.floor(i / 6), c = i % 6; return <path key={i} d={`M${x - 92 + c * 35 + (r % 2) * 10} ${y - 24 - r * 34} q12 -20 24 0 q-12 18 -24 0`} transform={`rotate(${(i * 47) % 60 - 30} ${x - 80 + c * 35} ${y - 24 - r * 34})`} />; })}
  </g>
);
const BigJar: React.FC<{x: number; gold?: boolean; p: number; text: string}> = ({x, gold = false, p, text}) => {
  const c = gold ? C.gold : C.white;
  return (
    <g stroke={c} strokeWidth={4.5} strokeLinejoin="round" fill={gold ? GFILL : FILL}>
      <rect x={x - 92} y={500} width={184} height={46} rx={8} {...draw(p)} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1={x - 72 + i * 24} y1={506} x2={x - 72 + i * 24} y2={540} strokeWidth={2} opacity={p * 0.7} />)}
      <path d={`M${x - 84} 546 L${x + 84} 546 C${x + 118} 562 ${x + 124} 584 ${x + 124} 610 L${x + 124} 850 Q${x + 124} 876 ${x + 98} 876 L${x - 98} 876 Q${x - 124} 876 ${x - 124} 850 L${x - 124} 610 C${x - 124} 584 ${x - 118} 562 ${x - 84} 546 Z`} {...draw(p)} />
      <g opacity={p}><Nuts x={x} y={866} col={c} /></g>
      <rect x={x - 112} y={626} width={224} height={88} fill={gold ? C.gold : C.obsidian} opacity={p} strokeWidth={3} />
      <Tx x={x} y={682} t={text} size={36} mono={false} col={gold ? C.obsidian : C.white} o={p} ls={1} />
    </g>
  );
};
const HangTag: React.FC<{x: number; y: number; t: string; gold?: boolean; o: number; a: number}> = ({x, y, t, gold = false, o, a}) => (
  <g opacity={o} transform={`rotate(${a} ${x} ${y})`}>
    <path d={`M${x} ${y} L${x} ${y + 34}`} stroke={gold ? C.gold : C.white} strokeWidth={3} />
    <path d={`M${x - 28} ${y + 34} L${x + 28} ${y + 34} L${x + 92} ${y + 58} L${x + 92} ${y + 130} L${x - 92} ${y + 130} L${x - 92} ${y + 58} Z`} fill={gold ? C.gold : C.obsidian} stroke={gold ? C.goldHi : C.white} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={x} cy={y + 50} r={6} fill={gold ? C.obsidian : C.white} />
    <Tx x={x} y={y + 114} t={t} size={50} mono={false} col={gold ? C.obsidian : C.white} ls={-1} />
  </g>
);
const S4: React.FC<{tMatch: number; tQ: number; tCost: number; t15: number}> = ({tMatch, tQ, tCost, t15}) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 16);
  const lens = prog(f, tMatch - 4, 26);
  const lx = mix(270, 740, lens), ly = 640 + Math.sin(f / 9) * 34;
  const lo = cl(f / 8) * (1 - cl((f - tCost + 4) / 8));
  const okp = prog(f, tQ, 12);
  const sw = Math.sin((f - tCost) / 6) * 7 * Math.max(0.15, 1 - (f - tCost) / 70);
  return (
    <AbsoluteFill>
      <Kicker text="THE RULE" at={0} />
      <Label x={70} y={412} w={870} text="EQUAL OR BETTER QUALITY" o={okp} color={C.white} size={32} ls={4} />
      <Svg>
        <path d="M70 880 L940 880" stroke={C.line} strokeWidth={5} />
        <BigJar x={270} p={p} text="BIG BRAND" /><BigJar x={740} p={p} gold text="KIRKLAND" />
        {/* "=" that draws when the quality matches */}
        <g stroke={C.goldHi} strokeWidth={14} strokeLinecap="round" filter={GLOW}><path d={`M462 690 L${462 + 86 * okp} 690 M462 728 L${462 + 86 * okp} 728`} opacity={okp} /></g>
        <g opacity={lo} transform={`translate(${lx} ${ly})`}>
          <circle r={82} fill="rgba(243,223,169,0.10)" stroke={C.goldHi} strokeWidth={9} /><path d="M58 58 L118 120" stroke={C.goldHi} strokeWidth={16} strokeLinecap="round" />
          <path d="M-46 -22 A52 52 0 0 1 -14 -50" stroke={C.white} strokeWidth={5} fill="none" opacity={0.7} />
        </g>
        <HangTag x={270} y={880} t="$1.00" o={cl((f - tCost) / 6)} a={sw} />
        <HangTag x={740} y={880} t="85¢" gold o={cl((f - tCost - 6) / 6)} a={-sw} />
      </Svg>
      <Big x={70} y={1044} w={870} size={84} align="center" text="15%+ LESS" o={cl((f - t15) / 6)} s={pulse(f, t15 + 5, 0.12)} />
      <Source text="Costco CFO, 24 Sep 2026: at least 15–20% below national brands. Tags: example" at={tCost} y={1150} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{tCut: number; tOil: number; tA: number; tB: number}> = ({tCut, tOil, tA, tB}) => {
  const f = useCurrentFrame();
  const p = prog(f, tOil - 6, 16);
  const pr = prog(f, 0, 14);
  const drop = prog(f, tB - 4, 20);
  const yOf = (v: number) => 540 + (17 - v) * 155;
  const n1 = 1 - cl((f - tOil + 8) / 8); // phase 1: macadamia nuts
  const nd = prog(f, tCut, 16);
  const ny = mix(yOf(15.69), yOf(13.99), nd);
  const y = mix(yOf(16.89), yOf(15.59), drop);
  const sway = Math.sin(f / 14) * 3;
  const tagO = cl((f - tOil + 2) / 8);
  const Leaf = ({x, y: yy, r}: {x: number; y: number; r: number}) => <path d={`M${x} ${yy} q26 -20 62 -4 q-32 22 -62 4`} transform={`rotate(${r} ${x} ${yy})`} />;
  return (
    <AbsoluteFill>
      <Kicker text="THE PRICE KEEPS MOVING" at={0} />
      <Svg>
        {/* olive branch over the bottle */}
        <g transform={`rotate(${sway} 70 440)`} stroke={C.white} strokeWidth={3.5} fill={FILL} strokeLinecap="round" opacity={p}>
          <path d="M70 440 C150 412 260 420 400 462" fill="none" strokeWidth={5} />
          <Leaf x={130} y={424} r={-40} /><Leaf x={190} y={420} r={34} /><Leaf x={240} y={422} r={-36} /><Leaf x={310} y={436} r={-24} /><Leaf x={350} y={450} r={44} />
          <g fill={C.goldLo} stroke={C.gold}><ellipse cx={160} cy={452} rx={17} ry={23} /><ellipse cx={278} cy={456} rx={17} ry={23} /><ellipse cx={392} cy={492} rx={16} ry={22} /></g>
        </g>
        {/* phase 1: macadamia nuts, $15.69 to $13.99 */}
        <g opacity={n1 * cl(f / 6)}>
          <g transform="translate(236 1096) scale(1.45) translate(-278 -1096)"><Product k="bag" x={278} y={1096} gold text="KIRKLAND" ts={21} /></g>
          <Tx x={236} y={1058} t="MACADAMIA NUTS" size={21} col={C.goldHi} />
          {[0, 1, 2, 3, 4].map((i) => { const t = ((f + i * 9) % 45) / 45; return <circle key={i} cx={184 + i * 26} cy={mix(620, 808, t * t)} r={15} fill={C.goldLo} stroke={C.gold} strokeWidth={3} opacity={t > 0.9 ? 0 : 1} />; })}
          <g opacity={nd}><text x={748} y={yOf(15.69) + 24} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={66} fill={DIM}>$15.69</text><line x1={630} y1={yOf(15.69)} x2={630 + 236 * nd} y2={yOf(15.69)} stroke={C.white} strokeWidth={5} /></g>
          <g transform={`translate(0 ${ny})`}>
            <path d="M522 0 L572 -62 L934 -62 L934 62 L572 62 Z" fill={C.gold} stroke={C.goldHi} strokeWidth={4} strokeLinejoin="round" /><circle cx={562} cy={0} r={9} fill={C.obsidian} />
            <text x={756} y={34} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={96} letterSpacing={-2} fill={C.obsidian}>{nd < 0.5 ? '$15.69' : '$13.99'}</text>
          </g>
        </g>
        {/* falling oil drops */}
        {[0, 1, 2].map((i) => { const t = ((f + i * 14) % 42) / 42; return <path key={i} d="M0 -16 C10 0 12 6 0 14 C-12 6 -10 0 0 -16 Z" transform={`translate(278 ${mix(484, 566, t * t)})`} fill={C.gold} opacity={t < 0.95 ? p : 0} />; })}
        {/* oil bottle */}
        <g stroke={C.gold} strokeWidth={5} strokeLinejoin="round" fill={GFILL} opacity={cl((f - tOil + 6) / 6)}>
          <path d="M236 566 L320 566 L296 596 L260 596 Z" {...draw(p)} />
          <path d="M256 600 L300 600 L300 680 C304 720 368 730 368 790 L368 1076 Q368 1096 348 1096 L208 1096 Q188 1096 188 1076 L188 790 C188 730 252 720 256 680 Z" {...draw(p)} />
          <path d={`M196 ${812 + Math.sin(f / 8) * 4} Q278 ${800 - Math.sin(f / 8) * 8} 360 ${812 + Math.sin(f / 8) * 4} L360 1072 Q360 1088 346 1088 L210 1088 Q196 1088 196 1072 Z`} fill={C.gold} opacity={0.35 * p} stroke="none" />
          <rect x={188} y={876} width={180} height={124} fill={C.gold} opacity={p} />
        </g>
        <Tx x={278} y={926} t="KIRKLAND" size={30} mono={false} col={C.obsidian} o={p} ls={1} /><Tx x={278} y={960} t="ORGANIC EXTRA" size={17} col={C.obsidian} o={p} /><Tx x={278} y={984} t="VIRGIN OLIVE OIL" size={17} col={C.obsidian} o={p} />
        {/* price ruler */}
        <line x1={500} y1={500} x2={500} y2={mix(500, 1096, pr)} stroke={C.line} strokeWidth={5} />
        {[17, 16, 15, 14].map((v) => <g key={v} opacity={pr}><line x1={482} y1={yOf(v)} x2={518} y2={yOf(v)} stroke={C.white} strokeWidth={3} opacity={0.6} /><Tx x={440} y={yOf(v) + 8} t={`$${v.toFixed(2)}`} size={22} col={DIM} ls={0} /></g>)}
        <g opacity={0.45 * drop}><path d={`M522 ${yOf(16.89)} L572 ${yOf(16.89) - 56} L934 ${yOf(16.89) - 56} L934 ${yOf(16.89) + 56} L572 ${yOf(16.89) + 56} Z`} fill="none" stroke={C.white} strokeWidth={3} strokeDasharray="10 8" /></g>
        <g opacity={tagO} transform={`translate(0 ${y})`} filter={f > tB ? GLOW : undefined}>
          <path d="M522 0 L572 -62 L934 -62 L934 62 L572 62 Z" fill={C.gold} stroke={C.goldHi} strokeWidth={4} strokeLinejoin="round" transform={`translate(728 0) scale(${pulse(f, tB + 16, 0.06) * pulse(f, tA + 4, 0.05)}) translate(-728 0)`} />
          <circle cx={562} cy={0} r={9} fill={C.obsidian} />
          <text x={756} y={34} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={96} letterSpacing={-2} fill={C.obsidian}>{drop < 0.5 ? '$16.89' : '$15.59'}</text>
        </g>
        <g opacity={drop}><text x={748} y={yOf(16.89) + 24} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={66} fill={DIM}>$16.89</text><line x1={630} y1={yOf(16.89)} x2={630 + 236 * drop} y2={yOf(16.89)} stroke={C.white} strokeWidth={5} /></g>
        <path d={`M728 ${yOf(16.89) + 74} L728 ${mix(yOf(16.89) + 74, yOf(15.59) - 82, drop)} `} stroke={C.goldHi} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" strokeDashoffset={-f * 1.5} opacity={drop} />
      </Svg>
      <Label x={570} y={860} w={370} text="−$1.30" o={cl((f - tB - 14) / 8)} size={40} color={C.goldHi} ls={1} />
      <Source text="Costco CFO, Q1 FY2027 call, 10 Dec 2026" at={4} y={1150} />
    </AbsoluteFill>
  );
};

const PalletStack: React.FC<{x: number; gold?: boolean; text: string}> = ({x, gold = false, text}) => {
  const c = gold ? C.gold : C.white;
  return (
    <g stroke={c} strokeWidth={3.5} fill={gold ? GFILL : FILL} strokeLinejoin="round">
      {[0, 1, 2].map((r) => [0, 1].map((q) => <g key={`${r}${q}`}><rect x={x + q * 140} y={-40 - (r + 1) * 118} width={136} height={114} /><path d={`M${x + q * 140 + 58} ${-40 - (r + 1) * 118} l0 30 l20 0 l0 -30`} strokeWidth={2} /></g>))}
      <rect x={x + 18} y={-40 - 236 + 34} width={240} height={62} fill={gold ? C.gold : C.obsidian} />
      <Tx x={x + 138} y={-40 - 236 + 77} t={text} size={34} mono={false} col={gold ? C.obsidian : C.white} />
      <path d={`M${x - 8} -38 L${x + 284} -38 L${x + 284} -24 L${x - 8} -24 Z M${x} -24 L${x + 34} -24 L${x + 34} 0 L${x} 0 Z M${x + 121} -24 L${x + 155} -24 L${x + 155} 0 L${x + 121} 0 Z M${x + 242} -24 L${x + 276} -24 L${x + 276} 0 L${x + 242} 0 Z`} />
    </g>
  );
};
const S6: React.FC<{tPuts: number; tBeside: number; tBrand: number}> = ({tPuts, tBeside, tBrand}) => {
  const f = useCurrentFrame();
  const inn = prog(f, 2, Math.max(20, tBeside - 6));
  const out = prog(f, tBeside + 8, 40);
  const px = mix(560, 0, inn); // pallet offset
  const lift = -46 * (1 - cl((f - tBeside + 8) / 9));
  const tx = px + out * 520;
  const br = prog(f, tBeside, 14);
  const floor = 1050;
  return (
    <AbsoluteFill>
      <Kicker text="THE CLEVER PART" at={0} />
      <Svg>
        {/* rack */}
        <g stroke={C.line} strokeWidth={6} fill="none"><path d="M84 440 L84 1050 M926 440 L926 1050" /><path d="M70 600 L940 600 M70 618 L940 618" strokeWidth={4} /><path d="M84 440 L110 500 L84 560 M926 440 L900 500 L926 560" strokeWidth={3} /></g>
        <g stroke={C.line} strokeWidth={3} fill={FILL} opacity={0.8}>{[130, 250, 370, 560, 680, 800].map((x, i) => <rect key={x} x={x} y={600 - 92 - (i % 2) * 24} width={104} height={92 + (i % 2) * 24} />)}</g>
        <g><line x1={70} y1={floor} x2={940} y2={floor} stroke={C.line} strokeWidth={5} />{Array.from({length: 8}, (_, i) => <path key={i} d={`M${90 + i * 112} ${floor + 10} l-24 26`} stroke={C.line} strokeWidth={4} />)}</g>
        <g transform={`translate(0 ${floor})`}><PalletStack x={160} text="BIG BRAND" /></g>
        {/* dashed target slot */}
        <rect x={520} y={floor - 396} width={286} height={392} fill="none" stroke={C.gold} strokeWidth={4} strokeDasharray="16 12" strokeDashoffset={-f * 1.5} opacity={0.8 * (1 - cl((f - tBeside) / 8))} />
        <g transform={`translate(${px} ${floor + lift})`} filter={br > 0 ? GLOW : undefined}><PalletStack x={525} gold text="KIRKLAND" /></g>
        {/* forklift, facing left */}
        <g transform={`translate(${812 + tx} ${floor})`} stroke={C.white} strokeWidth={4} fill={FILL} strokeLinejoin="round" opacity={1 - cl((out - 0.85) / 0.15)}>
          <path d={`M-250 ${lift - 12} L10 ${lift - 12} L10 ${lift - 130}`} fill="none" stroke={C.goldHi} strokeWidth={8} />
          <path d="M14 -420 L14 -20 M32 -420 L32 -20 M14 -420 L32 -420 M14 -220 L32 -220" strokeWidth={5} />
          <path d="M44 -40 L44 -150 L110 -164 L150 -220 L250 -210 L262 -40 Z" /><path d="M58 -164 L86 -360 L230 -360 L246 -212" fill="none" strokeWidth={6} />
          <path d="M118 -216 L104 -262" strokeWidth={5} /><circle cx={102} cy={-268} r={20} fill="none" />
          {[88, 220].map((x) => <g key={x}><circle cx={x} cy={-34} r={34} fill={C.obsidian} /><g transform={`rotate(${-tx * 1.4} ${x} -34)`}><path d={`M${x - 20} -34 L${x + 20} -34 M${x} -54 L${x} -14`} strokeWidth={3} /></g></g>)}
        </g>
        {/* bracket joining the two stacks */}
        <path d={`M160 ${floor - 430} L160 ${floor - 412} M160 ${floor - 421} L${mix(160, 805, br)} ${floor - 421} M805 ${floor - 430} L805 ${floor - 412}`} stroke={C.goldHi} strokeWidth={5} opacity={br} />
      </Svg>
      <Label x={70} y={402} w={870} text="SAME FLOOR · SIDE BY SIDE" o={br} size={32} color={C.goldHi} ls={4} />
      <Source text="Described on Costco's 10 Dec 2026 call · illustration" at={tPuts} y={1150} />
    </AbsoluteFill>
  );
};

const Gear: React.FC<{x: number; y: number; r: number; n: number; a: number; col: string}> = ({x, y, r, n, a, col}) => {
  const pts = Array.from({length: n * 4}, (_, i) => { const k = i % 4; const ang = ((i - (k === 1 || k === 2 ? 0 : 0)) / (n * 4)) * Math.PI * 2; const rr = k === 1 || k === 2 ? r * 1.16 : r * 0.96; return `${Math.cos(ang) * rr},${Math.sin(ang) * rr}`; }).join(' ');
  return <g transform={`translate(${x} ${y}) rotate(${a})`} stroke={col} strokeWidth={4} fill={C.navy} strokeLinejoin="round"><polygon points={pts} /><circle r={r * 0.4} /><path d={`M0 ${-r * 0.4} L0 ${-r * 0.82} M0 ${r * 0.4} L0 ${r * 0.82} M${-r * 0.4} 0 L${-r * 0.82} 0 M${r * 0.4} 0 L${r * 0.82} 0`} strokeWidth={3} /></g>;
};
const S7: React.FC<{tSays: number; tThink: number; tPrice: number}> = ({tSays, tThink, tPrice}) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 16);
  const lean = prog(f, tThink, Math.max(20, tPrice - tThink + 14));
  const needle = mix(-58, 34, lean) + Math.sin(f / 3.2) * mix(3, 9, cl((f - tSays) / 20));
  const v = f < tThink ? 1.2 : 3.4;
  const a = f < tThink ? f * 1.2 : tThink * 1.2 + (f - tThink) * v;
  return (
    <AbsoluteFill>
      <Kicker text="INSIDE THE SUPPLIER" at={0} />
      <Svg>
        <line x1={70} y1={1086} x2={940} y2={1086} stroke={C.line} strokeWidth={5} />
        {/* cut-away of the big brand's box: gears = deciding */}
        <g stroke={C.white} strokeWidth={5} strokeLinejoin="round" fill={FILL}>
          <path d="M120 520 L176 466 L666 466 L610 520 Z" {...draw(p)} /><path d="M610 520 L666 466 L666 1030 L610 1084 Z" {...draw(p)} /><rect x={120} y={520} width={490} height={564} {...draw(p)} />
        </g>
        <rect x={146} y={612} width={438} height={234} rx={10} fill={C.obsidian} stroke={C.white} strokeWidth={3} strokeDasharray="10 8" opacity={p} />
        <clipPath id="cutaway"><rect x={148} y={614} width={434} height={230} rx={8} /></clipPath>
        <g clipPath="url(#cutaway)" opacity={p}><Gear x={252} y={740} r={74} n={12} a={a} col={C.white} /><Gear x={395} y={700} r={58} n={9} a={-a * 1.33 + 12} col={C.gold} /><Gear x={510} y={770} r={66} n={11} a={a * 1.1} col={C.white} /></g>
        <Tx x={365} y={584} t="BIG BRAND" size={46} mono={false} o={p} />
        {/* price dial: HOLD ... CUT */}
        <g opacity={p}>
          <path d="M235 1046 A130 130 0 0 1 495 1046" fill={C.obsidian} stroke={C.white} strokeWidth={5} />
          <path d="M395 920 A130 130 0 0 1 495 1046" fill="none" stroke={C.gold} strokeWidth={14} opacity={0.35 + 0.65 * lean} />
          {[-80, -48, -16, 16, 48, 80].map((d) => <line key={d} x1={365} y1={926} x2={365} y2={942} stroke={C.white} strokeWidth={3} transform={`rotate(${d} 365 1046)`} />)}
          <line x1={365} y1={1046} x2={365} y2={946} stroke={C.goldHi} strokeWidth={8} strokeLinecap="round" transform={`rotate(${needle} 365 1046)`} /><circle cx={365} cy={1046} r={14} fill={C.goldHi} />
        </g>
        <Tx x={180} y={1060} t="HOLD" size={25} o={p} /><Tx x={552} y={1060} t="CUT" size={25} col={C.goldHi} o={p} />
        {/* the rival next door */}
        <g filter={GLOW} opacity={cl(f / 8)} transform={`translate(0 ${Math.sin(f / 12) * 0})`}><Product k="carton" x={800} y={1082} s={1.35} gold text="KIRKLAND" ts={20} /></g>
        {[0, 1, 2].map((i) => { const t = ((f * 1.1 + i * 20) % 60) / 60; return <path key={i} d={`M${700 - t * 26} ${820 + 20 - t * 30} Q${676 - t * 34} 940 ${700 - t * 26} ${1040 + t * 30}`} stroke={C.gold} strokeWidth={5} fill="none" opacity={(1 - t) * 0.9} strokeLinecap="round" />; })}
      </Svg>
      <div style={{position: 'absolute', left: 690, top: 480, width: 250, fontFamily: '"Instrument Serif", Georgia, serif', fontStyle: 'italic', fontSize: 46, lineHeight: 1.08, color: C.goldHi, opacity: cl((f - tSays) / 8)}}>“…think about their pricing”</div>
      <Label x={690} y={652} w={250} align="left" text={'COSTCO CEO\nRON VACHRIS'} o={cl((f - tSays - 4) / 8)} color={C.white} size={20} ls={1} />
      <Source text="Costco call, 10 Dec 2026, quoted by TIKR, 13 Dec 2026" at={tSays} y={1150} />
    </AbsoluteFill>
  );
};

const Scissors: React.FC<{x: number; y: number; open: number; o: number}> = ({x, y, open, o}) => (
  <g transform={`translate(${x} ${y})`} opacity={o} stroke={C.goldHi} strokeWidth={5} strokeLinejoin="round" fill={GFILL}>
    {[1, -1].map((s) => (
      <g key={s} transform={`scale(1 ${s}) rotate(${open})`}>
        <path d="M18 -10 L-250 -2 L-18 14 Z" /><path d="M10 0 L96 38" strokeWidth={13} /><ellipse cx={136} cy={58} rx={46} ry={32} transform="rotate(24 136 58)" fill="none" strokeWidth={13} />
      </g>
    ))}
    <circle r={9} fill={C.obsidian} />
  </g>
);
const S8: React.FC<{tOnce: number; tCut: number}> = ({tOnce, tCut}) => {
  const f = useCurrentFrame();
  const c1 = tOnce + 2, c2 = tCut + 3;
  const segs = [{y: 640, h: 150}, {y: 790, h: 150}, {y: 940, h: 150}];
  const fallen = (at: number) => { const t = Math.max(0, f - at); return {dy: t * t * 0.9, rot: t * 1.1, o: 1 - cl((t - 5) / 8)}; };
  const yS = interpolate(f, [c1 + 8, c1 + 20], [940, 790], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const near = f < (c1 + c2) / 2 ? c1 : c2;
  const d = near - f;
  const open = d > 0 ? Math.min(20, 4 + d * 1.7) : Math.min(20, -d * 1.3);
  const sx = interpolate(f, [0, c1, c1 + 10, c2, c2 + 14], [900, 690, 800, 690, 770], {extrapolateRight: 'clamp'});
  const swing = Math.sin(f / 11) * 1.6;
  return (
    <AbsoluteFill>
      <Kicker text="MORE THAN ONCE" at={0} />
      <Svg>
        <path d="M70 428 L940 428" stroke={C.line} strokeWidth={8} />
        <g transform={`rotate(${swing} 400 428)`}>
          <path d="M400 428 C380 470 420 490 400 528" stroke={C.white} strokeWidth={4} fill="none" />
          <path d="M340 508 L460 508 L560 560 L560 640 L240 640 L240 560 Z" fill={FILL} stroke={C.white} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={400} cy={538} r={13} fill={C.obsidian} stroke={C.white} strokeWidth={4} />
          <Tx x={400} y={604} t="BIG BRAND" size={42} mono={false} />
          {segs.map((s, i) => {
            const q = i === 2 ? fallen(c1) : i === 1 ? fallen(c2) : {dy: 0, rot: 0, o: 1};
            return (
              <g key={i} opacity={q.o} transform={`translate(0 ${q.dy}) rotate(${q.rot} 400 ${s.y + 75})`}>
                <rect x={240} y={s.y} width={320} height={s.h} fill={FILL} stroke={C.white} strokeWidth={5} strokeDasharray={undefined} />
                <text x={400} y={s.y + 112} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={110} fill={i === 0 ? C.goldHi : C.white}>$</text>
              </g>
            );
          })}
          <g stroke={C.goldHi} strokeWidth={3} strokeDasharray="12 9"><line x1={210} y1={940} x2={590} y2={940} opacity={f < c1 ? 1 : 0} /><line x1={210} y1={790} x2={590} y2={790} opacity={f < c2 ? 1 : 0.25} /></g>
        </g>
        <Scissors x={sx} y={f < c1 + 8 ? 940 : yS} open={open} o={cl(f / 6)} />
        {/* falling price line */}
        <path d="M690 530 L760 530 L760 578 L830 578 L830 630 L910 630" fill="none" stroke={C.gold} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" {...draw(f < c2 ? 0.45 * prog(f, c1, 14) + 0.02 : 0.45 + 0.55 * prog(f, c2, 14))} />
        <path d="M886 610 L912 630 L886 650" fill="none" stroke={C.gold} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={cl((f - c2 - 10) / 6)} />
      </Svg>
      <Label x={670} y={474} w={270} text="SUPPLIER PRICE" o={cl((f - c1) / 8)} size={24} ls={1} />
      <Source text="Same call, per TIKR and Parade · no supplier was named" at={2} y={1150} />
    </AbsoluteFill>
  );
};

const S9: React.FC<{tSave: number; tEven: number; tDont: number; end: number}> = ({tSave, tEven, tDont, end}) => {
  const f = useCurrentFrame();
  const go = prog(f, tEven - 4, Math.max(18, tDont - tEven + 8));
  const roll = Math.max(0, f - tDont - 8);
  const low = prog(f, tSave, 12);
  const wx = mix(660, 545, go), wy = mix(684, 1000, go) - Math.sin(go * Math.PI) * 90;
  const wm = prog(f, end - 34, 12);
  const beam = cl((f - 4) / 10) * (1 - cl((f - tEven + 2) / 10));
  return (
    <AbsoluteFill>
      <Kicker text="EITHER WAY" at={0} />
      <Svg>
        <path d={`M${110 - roll * 0.9} 690 L${900 - roll * 0.9} 690 l0 16 L${110 - roll * 0.9} 706 Z`} fill={FILL} stroke={C.line} strokeWidth={4} />
        <g transform="translate(220 790) scale(0.94)"><CartBack /></g>
        <g filter={GLOW} transform={`translate(${300 - roll * 0.9} 688) scale(${1 + Math.sin(f / 9) * 0.012}) translate(-300 -688)`}><Product k="carton" x={300} y={688} s={1.1} gold text="KIRKLAND" ts={20} /></g>
        {[0, 1, 2].map((i) => { const t = ((f * 1.3 + i * 18) % 54) / 54; return <path key={i} d={`M${430 + t * 110} ${540 - 10 * t} q22 46 0 92`} stroke={C.gold} strokeWidth={6} fill="none" strokeLinecap="round" opacity={(1 - t) * beam} />; })}
        <g transform={`rotate(${-8 * Math.sin(go * Math.PI)} ${wx} ${wy})`}>
          <Product k="carton" x={wx} y={wy} s={1.08} text="BIG BRAND" ts={19} />
          <g transform={`translate(${wx + 106} ${wy - 138})`} opacity={cl((f - 6) / 8)}>
            <path d="M-34 0 L0 -32 L128 -32 L128 32 L0 32 Z" fill={low > 0.5 ? C.gold : C.obsidian} stroke={low > 0.5 ? C.goldHi : C.white} strokeWidth={4} strokeLinejoin="round" transform={`scale(${pulse(f, tSave + 6, 0.15)})`} />
            <text x={58} y={17} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={48} fill={low > 0.5 ? C.obsidian : C.white}>{low > 0.5 ? '$ ↓' : '$$'}</text>
          </g>
        </g>
        <g transform="translate(220 790) scale(0.94)"><CartFront a={roll * 10} /></g>
        <Floor y={1146} v={roll > 0 ? 8 : 0} />
      </Svg>
      <Label x={70} y={392} w={870} text={f < tEven ? 'THE RIVAL NEXT DOOR…' : '…STAYS ON THE SHELF. THE PRICE CAN STILL FALL.'} o={f < tEven ? cl((f - 4) / 8) : cl((f - tEven) / 8)} size={26} color={f < tEven ? C.white : C.goldHi} ls={2} />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1184, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const CostcoKirkland: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tStore={WT('L1', 'store')} />,
    <S2 tNike={r(1, WT('L2', 'nike'))} tCoke={r(1, WT('L2', 'coca'))} tComb={r(1, WT('L2', 'combined'))} />,
    <S3 tLabel={r(2, WT('L3', 'kirkland'))} t95={r(2, WT('L3', '1995'))} tRep={r(2, WT('L3', 'replace'))} />,
    <S4 tMatch={r(3, WT('L4', 'match'))} tQ={r(3, WT('L4', 'quality'))} tCost={r(3, WT('L4', 'cost'))} t15={r(3, WT('L4', '15%'))} />,
    <S5 tCut={r(4, WT('L5', 'cutting'))} tOil={r(4, WT('L5', 'olive'))} tA={r(4, WT('L5', '$16.89'))} tB={r(4, WT('L5', '$15.59'))} />,
    <S6 tPuts={r(5, WT('L6', 'puts'))} tBeside={r(5, WT('L6', 'beside'))} tBrand={r(5, WT('L6', 'brand'))} />,
    <S7 tSays={r(6, WT('L7', 'says'))} tThink={r(6, WT('L7', 'think'))} tPrice={r(6, WT('L7', 'price'))} />,
    <S8 tOnce={r(7, WT('L8', 'once'))} tCut={r(7, WT('L8', 'cut'))} />,
    <S9 tSave={r(8, WT('L9', 'save'))} tEven={r(8, WT('L9', 'even'))} tDont={r(8, WT('L9', "don't"))} end={durationInFrames - cut[8]} />,
  ];
  const glowY = [860, 800, 780, 700, 800, 820, 800, 740, 780];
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
      <Audio src={staticFile('cb/costco-kirkland/vo.wav')} />
      <Audio src={staticFile('sfx/px_history-documentary.mp3')} volume={music} />
      {[2, 3, 5, 8].map((i) => <SFX key={i} at={cut[i] - 20} file="whoosh.wav" vol={0.055} />)}
      <SFX at={WT('L2', 'combined') + 16} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L3', '1995')} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L4', '15%') + 14} file="stamp.wav" vol={0.07} />
      <SFX at={WT('L5', 'cutting') + 16} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L5', '$15.59') + 20} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L6', 'brand') + 12} file="stamp.wav" vol={0.08} />
      <SFX at={WT('L8', 'cut') + 12} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L9', 'it') + 14} file="shimmer.wav" vol={0.09} />
    </AbsoluteFill>
  );
};
