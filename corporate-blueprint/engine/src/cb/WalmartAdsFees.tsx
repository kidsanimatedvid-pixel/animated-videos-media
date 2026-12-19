// Corporate Blueprint #022 — How Walmart makes money: ads and membership fees
// (FY2026, year ended 31 Jan 2026, Walmart 10-K: net sales $706.413B; operating income $29.825B = 4.2% of net sales; membership fee revenue $4.4B.
//  Global advertising $6.4B, +46% (CFO, Q4 FY26 call, 19 Feb 2026). $6.4B + $4.4B = $10.8B = 1.5% of $706.4B.
//  "Together, these profit streams represented approximately one-third of operating income" (CEO, Q1 FY27 call, 21 May 2026); "nearly one-third" (CFO, 19 Feb 2026).
//  Sponsored search: sold per click, relevancy + bid (Walmart Marketplace Learn, 1 Oct 2026). VIZIO: $2.3B equity value, closed 3 Dec 2024 (Walmart release).)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './walmart-ads-fees.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const WAF_FRAMES = Math.round(vo.total * FPS) + 18;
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
const Coin: React.FC<{x: number; y: number; r?: number; o?: number; sq?: number; t?: string}> = ({x, y, r = 24, o = 1, sq = 1, t = '$'}) => (
  <g transform={`translate(${x} ${y}) scale(${sq} 1)`} opacity={o} stroke={C.goldHi} strokeWidth={4} fill={GFILL}><circle r={r} /><circle r={r * 0.74} strokeWidth={2} stroke={C.gold} /><Tx x={0} y={r * 0.36} t={t} size={r * 1.05} mono={false} col={C.goldHi} ls={0} /></g>
);

// cereal box, origin bottom-centre, 104 x 150: the prop that returns in every ad scene
const Box: React.FC<{x: number; y: number; s?: number; col?: string; r?: number; o?: number; v?: number; glow?: boolean}> = ({x, y, s = 1, col = C.white, r = 0, o = 1, v = 0, glow = false}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o} stroke={col} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" fill={col === C.white ? FILL : GFILL} filter={glow ? GLOW : undefined}>
    <path d="M-52 0 L-52 -140 L40 -140 L40 0 Z" /><path d="M40 0 L56 -12 L56 -150 L-36 -150 L-52 -140 M40 -140 L56 -150" />
    {v % 3 === 0 && <g strokeWidth={3.5}><path d="M-34 -52 Q-6 -8 22 -52 Z" /><circle cx={-18} cy={-62} r={7} /><circle cx={0} cy={-66} r={7} /><circle cx={14} cy={-60} r={6} /><path d="M-34 -116 L22 -116 M-24 -100 L12 -100" /></g>}
    {v % 3 === 1 && <g strokeWidth={3.5}><circle cx={-6} cy={-58} r={25} /><circle cx={-6} cy={-58} r={10} /><path d="M-34 -118 L22 -118 M-34 -104 L2 -104" /></g>}
    {v % 3 === 2 && <g strokeWidth={3.5}><path d="M-6 -90 L4 -66 L28 -64 L9 -48 L15 -24 L-6 -38 L-27 -24 L-21 -48 L-40 -64 L-16 -66 Z" transform="translate(0 4) scale(0.9)" /><path d="M-34 -120 L22 -120" /></g>}
  </g>
);

// shopping cart, origin on the floor between the wheels; basket spans x -190..250, y -330..-130
const Cart: React.FC<{x: number; y: number; s?: number; col?: string; spin?: number; children?: React.ReactNode; r?: number; o?: number}> = ({x, y, s = 1, col = C.white, spin = 0, children, r = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o} stroke={col} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
    {children}
    <path d="M-190 -330 L250 -330 L206 -140 L-146 -140 Z" fill="rgba(12,23,38,0.78)" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${-135 + i * 55} -330 L${-102 + i * 44} -140`} strokeWidth={3} opacity={0.75} />)}
    <path d="M-176 -270 L236 -270 M-161 -205 L221 -205" strokeWidth={3} opacity={0.75} />
    <path d="M-290 -384 L-222 -384 L-146 -140 L-170 -70 L200 -70" /><path d="M-304 -384 L-262 -384" strokeWidth={16} />
    {[-130, 170].map((w) => <g key={w} transform={`translate(${w} -27) rotate(${spin})`}><circle r={27} fill={C.obsidian} /><path d="M-15 0 L15 0 M0 -15 L0 15" strokeWidth={4} /><circle r={6} fill={col} stroke="none" /></g>)}
    <path d="M-130 -54 L-130 -70 M170 -54 L170 -70" />
  </g>
);
// groceries that stick out above the rim (drawn in cart space)
const DROPS = [-99, 44, 14, -99, 82];
const Goods: React.FC<{f: number; o?: number; dash?: boolean; drop?: boolean}> = ({f, o = 1, dash = false, drop = false}) => {
  const d = (i: number) => (drop ? cl((f - DROPS[i]) / 9) : 1);
  const b = (i: number) => Math.sin(f / 4 + i * 1.7) * 3 - (1 - d(i) ** 2) * 120 - (drop && f > DROPS[i] + 9 ? Math.abs(Math.sin((f - DROPS[i] - 9) / 3.4)) * 20 * Math.exp(-(f - DROPS[i] - 9) / 7) : 0);
  const op = (i: number) => (drop ? cl((f - DROPS[i]) / 4) : 1);
  return (
    <g opacity={o} strokeWidth={5} fill={dash ? 'none' : FILL} stroke={C.white} strokeDasharray={dash ? '9 9' : undefined}>
      {drop && <g opacity={op(4)}><Box x={-32} y={-366 + b(4)} s={1.02} r={7} v={2} /></g>}
      <g transform={`translate(0 ${b(0)})`}><path d="M-156 -300 L-156 -440 L-126 -474 L-126 -496 L-88 -496 L-88 -474 L-66 -440 L-66 -300 Z" /><path d="M-82 -440 q34 6 14 70" /><path d="M-146 -400 L-84 -400 L-84 -352 L-146 -352 Z" strokeWidth={3.5} /></g>
      <g transform={`translate(0 ${b(1)})`} opacity={op(1)}><path d="M120 -300 L104 -470 Q122 -500 152 -486 Q178 -476 172 -440 L196 -300 Z" /><path d="M116 -440 L150 -448 M120 -404 L158 -410 M124 -366 L166 -372" strokeWidth={3.5} /></g>
      <g transform={`translate(0 ${b(2)})`} opacity={op(2)}><path d="M54 -300 L54 -420 Q54 -440 64 -450 L64 -486 L92 -486 L92 -450 Q102 -440 102 -420 L102 -300 Z" /><path d="M54 -400 L102 -400 M54 -356 L102 -356" strokeWidth={3.5} /></g>
      {!dash && <Box x={-2} y={-290 + b(3)} s={1.24} r={-4} />}
      {dash && <path d="M-60 -290 L-60 -460 L44 -460 L44 -290" />}
    </g>
  );
};

// ---------- S1 hook: $706B of sales; two gold things bounce off the cart ----------
const S1: React.FC<{tBut: number; tThird: number; tTwo: number; tCant: number; tCart: number}> = ({tBut, tThird, tTwo, tCant, tCart}) => {
  const f = useCurrentFrame();
  const b = prog(f, tBut - 6, 14); const roll = f * 7 - 60 * Math.max(0, (f - tTwo) / 30);
  const orb = (i: number) => { // falls, hits the rim, hops off the cart
    const t0 = tTwo + i * 11; const t = (f - t0) / 12; if (t <= 0) return null;
    const side = i ? 1 : -1; const x0 = i ? 640 : 490; const rim = 600; const X = i ? 874 : 136; const floor = 1046;
    let x = x0; let y = mix(540, rim, Math.min(1, t) ** 2); let rot = 0;
    if (t > 1) { const u = Math.min(1, (f - t0 - 12) / 22); x = mix(x0, X, u); y = mix(rim, floor, u * u) - Math.sin(u * Math.PI) * 60; rot = side * u * 150; }
    const u2 = f - t0 - 34; if (u2 > 0) { y = floor - Math.abs(Math.sin(u2 / 6)) * 46 * Math.exp(-u2 / 16); rot = side * 150 + side * Math.min(1, u2 / 20) * 210; }
    return <g key={i} transform={`translate(${x} ${y})`} opacity={cl(t * 4)} filter={GLOW}><circle r={62} fill={GFILL} stroke={C.goldHi} strokeWidth={6} strokeDasharray="20 11" strokeDashoffset={f * 1.4} /><g transform={`rotate(${rot})`}><Tx x={0} y={28} t="?" size={80} mono={false} col={C.goldHi} ls={0} /></g></g>;
  };
  return (
    <AbsoluteFill>
      <Kicker text="WALMART, FISCAL 2026" at={-20} />
      <div style={{opacity: 1 - b, transform: `translateY(${-b * 30}px)`}}><Big x={70} y={392} text="$706B" size={196} color={C.white} s={pulse(f, 36, 0.025)} /><Label x={722} y={432} w={230} text={'SALES IN\nONE YEAR'} align="left" size={30} color={C.white} /></div>
      <div style={{opacity: b, transform: `translateY(${(1 - b) * 30}px)`}}><Big x={70} y={380} text="1/3" size={150} s={pulse(f, tThird + 4, 0.1)} /><Label x={346} y={402} w={590} text={'OF THE PROFIT\nCOMES FROM...'} align="left" size={34} /></div>
      <Svg>
        {/* the aisle slides past */}
        <clipPath id="ais"><rect x={70} y={600} width={870} height={512} /></clipPath>
        <g clipPath="url(#ais)" stroke={C.line} strokeWidth={4} fill="none">{Array.from({length: 5}, (_, i) => { const x = ((i * 290 - roll * 0.55) % 1450 + 1450) % 1450 - 290; return <g key={i} transform={`translate(${x} 0)`}><path d="M0 610 L0 1112 M0 740 L290 740 M0 880 L290 880 M0 1020 L290 1020" />{[0, 1, 2].map((r) => [0, 1, 2].map((k) => k === 1 && r === i % 3 ? <circle key={`${r}${k}`} cx={56 + k * 86} cy={702 + r * 140} r={35} /> : <path key={`${r}${k}`} d={`M${28 + k * 86} ${740 + r * 140} l0 ${-64 - ((i + r * 2 + k) % 3) * 14} l${46 + (k % 2) * 10} 0 l0 ${64 + ((i + r * 2 + k) % 3) * 14}`} />))}</g>; })}</g>
        <path d="M70 1112 L940 1112" stroke={C.line} strokeWidth={5} /><path d="M70 1132 L940 1132" stroke={C.line} strokeWidth={4} strokeDasharray="70 50" strokeDashoffset={roll} />
        {Array.from({length: 6}, (_, i) => { const x = ((i * 190 - roll * 0.5) % 1140 + 1140) % 1140 - 60; return <path key={i} d={`M${x} 1106 l-54 0`} stroke={C.line} strokeWidth={4} opacity={x > 80 && x < 930 ? 0.9 : 0} />; })}
        {[0, 1, 2].map((i) => { const u = ((f * 1.5 + i * 33) % 100) / 100; return <path key={i} d={`M${200 - u * 110} ${840 + i * 70} l-${50 * (1 - u)} 0`} stroke={C.white} strokeWidth={4} strokeLinecap="round" opacity={0.5 * Math.sin(u * Math.PI)} />; })}
        <g transform={`translate(0 ${Math.abs(Math.sin(f / 4)) * -3})`}><Cart x={560} y={1106} s={1} spin={roll * 2.1} r={f > tTwo + 22 && f < tTwo + 44 ? Math.sin((f - tTwo - 22) / 3) * 1.3 : 0}><Goods f={f} drop /></Cart></g>
        {orb(0)}{orb(1)}
      </Svg>
      <Source text="Net sales to 31 Jan 2026, 10-K · share: CEO, May 2026" at={4} y={1162} />
      {tCart + tCant < 0 && null}
    </AbsoluteFill>
  );
};

// ---------- S2 a dollar note goes through the cutter; a 4-cent slice is left ----------
const NX = 80; const NW = 850; const cutA = NX + NW * 0.75; const cutB = NX + NW * 0.958;
const Note: React.FC = () => (
  <g stroke={C.white} strokeWidth={5} fill={FILL}><rect x={NX} y={600} width={NW} height={350} rx={10} /><rect x={NX + 22} y={622} width={NW - 44} height={306} rx={6} strokeWidth={2.5} fill="none" />
    {Array.from({length: 13}, (_, i) => <ellipse key={i} cx={505} cy={775} rx={120 + i * 22} ry={104} strokeWidth={1.2} fill="none" opacity={0.45} />)}
    <ellipse cx={505} cy={775} rx={106} ry={128} strokeWidth={5} /><Tx x={505} y={830} t="$" size={160} mono={false} ls={0} /><Tx x={150} y={700} t="1" size={72} mono={false} /><Tx x={150} y={908} t="1" size={72} mono={false} /><Tx x={802} y={700} t="1" size={72} mono={false} /><Tx x={802} y={908} t="1" size={72} mono={false} />
  </g>
);
const S2: React.FC<{tKeeps: number; tFour: number; tCents: number}> = ({tKeeps, tFour, tCents}) => {
  const f = useCurrentFrame();
  const c1 = prog(f, 12, 16); const c2 = prog(f, tKeeps - 8, 16); const k = prog(f, tFour - 6, 16);
  const blade = (x: number, at: number) => { const t = cl((f - at + 8) / 8); const u = cl((f - at - 4) / 12); return <g transform={`translate(${x} ${mix(480, 600, t) - 130 * u})`} opacity={cl((f - at + 14) / 6) * (1 - u)}><path d="M-34 -90 L34 -90 L34 -20 L0 24 L-34 -20 Z" fill={C.obsidian} stroke={C.gold} strokeWidth={5} strokeLinejoin="round" /><path d={`M0 24 L0 ${24 + 380 * t}`} stroke={C.goldHi} strokeWidth={3} strokeDasharray="12 10" /></g>; };
  return (
    <AbsoluteFill>
      <Kicker text="ONE DOLLAR OF SALES" at={0} />
      <Svg>
        <clipPath id="n1"><rect x={0} y={560} width={cutA} height={440} /></clipPath><clipPath id="n2"><rect x={cutA} y={560} width={cutB - cutA} height={440} /></clipPath><clipPath id="n3"><rect x={cutB} y={560} width={120} height={440} /></clipPath>
        <g transform={`translate(${-12 * c1} ${c1 * 46}) rotate(${-c1 * 1.6} 300 800)`} opacity={1 - 0.62 * c1}><g clipPath="url(#n1)"><Note /></g></g>
        <g transform={`translate(0 ${c2 * 46}) rotate(${c2 * 2} 800 800)`} opacity={1 - 0.62 * c2}><g clipPath="url(#n2)"><Note /></g></g>
        <g transform={`translate(0 ${-k * 44 + Math.sin(f / 7) * 5 * k})`} filter={k > 0 ? GLOW : undefined}><g clipPath="url(#n3)"><Note /><rect x={cutB} y={600} width={NX + NW - cutB} height={350} fill="#6B5526" opacity={k} stroke={C.goldHi} strokeWidth={6} /></g></g>
        {blade(cutA, 8)}{blade(cutB, tKeeps - 12)}
        <path d={`M${cutB + 14} ${548 - k * 30} L${cutB + 14} ${500 - k * 6}`} stroke={C.goldHi} strokeWidth={4} opacity={k} />
      </Svg>
      <Label x={100} y={1020} w={560} text="THE GOODS THEMSELVES" size={28} color={C.white} o={c1} />
      <Label x={690} y={1020} w={250} text={'STAFF, STORES,\nDELIVERY'} size={25} color={C.white} o={c2} ls={1} />
      <Big x={516} y={386} text="4¢" size={150} w={400} align="right" o={k} s={pulse(f, tCents + 4, 0.1)} /><Label x={270} y={424} w={380} text={'WHAT IT\nKEEPS'} size={32} align="right" o={k} />
      <Source text="Operating income 4.2% of net sales, FY2026 · Walmart 10-K" at={4} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S3 the search page is a shelf; one box pays for a lift to the top ----------
const S3: React.FC<{tAds: number; tSearch: number; tCer: number; tBrand: number; tPay: number; tTop: number; tTap: number; tGets: number; tPaid: number}> = ({tAds, tSearch, tCer, tBrand, tPay, tTop, tTap, tGets, tPaid}) => {
  const f = useCurrentFrame();
  const typed = 'cereal'.slice(0, Math.round(6 * cl((f - tSearch) / Math.max(8, tCer - tSearch + 10))));
  const up = prog(f, tPay - 4, Math.max(16, tTop - tPay + 4)); const ad = prog(f, tAds - 4, 12); const gold = prog(f, tBrand - 2, 10);
  const R1 = 742; const R2 = 968; const xs = [170, 338, 506, 674, 842];
  const bx = mix(842, 170, up); const by = mix(R2, R1, cl(up * 1.25)) - Math.sin(up * Math.PI) * 34;
  const tap = cl((f - tTap + 6) / 8); const hit = f - tTap - 2; const n = cl((f - tGets) / Math.max(10, tPaid - tGets + 8));
  const found = prog(f, tCer + 4, 12);
  return (
    <AbsoluteFill>
      <Kicker text="THING ONE: ADVERTISING" at={0} />
      <Svg>
        <rect x={70} y={396} width={870} height={82} rx={41} fill={C.obsidian} stroke={f >= tSearch ? C.goldHi : C.white} strokeWidth={5} />
        <g stroke={C.white} strokeWidth={6} fill="none" strokeLinecap="round"><circle cx={122} cy={434} r={17} /><path d="M135 447 L148 460" /></g>
        <Tx x={176} y={452} t={f >= tSearch ? typed : 'Search'} size={46} mono={false} a="start" col={f >= tSearch ? C.white : C.dim} ls={1} />
        {Math.floor(f / 8) % 2 === 0 && <path d={`M${f >= tSearch ? 182 + typed.length * 26 : 176} 414 l0 44`} stroke={C.goldHi} strokeWidth={4} />}
        {/* shelves */}
        {[R1, R2].map((y, r) => <g key={y} stroke={C.white}><path d={`M70 ${y} L940 ${y} L940 ${y + 24} L70 ${y + 24} Z`} strokeWidth={4} fill={FILL} />{xs.map((x) => <rect key={x} x={x - 30} y={y + 3} width={52} height={18} strokeWidth={2} fill={C.obsidian} opacity={r === 0 && x === 170 ? 0 : 0.8} />)}</g>)}
        <path d="M70 510 L70 992 M940 510 L940 992" stroke={C.line} strokeWidth={7} />
        {/* slot for the paid place */}
        <rect x={100} y={566} width={140} height={174} rx={8} fill={`rgba(212,175,106,${0.14 * ad})`} stroke={C.goldHi} strokeWidth={4} strokeDasharray="12 9" strokeDashoffset={f} opacity={ad} />
        {xs.slice(1).map((x, i) => <Box key={i} x={x} y={R1 - Math.abs(Math.sin(found * Math.PI)) * 14 * (i % 2 ? 1 : 0.6)} v={i + 1} s={1.02} />)}
        {xs.slice(0, 4).map((x, i) => <Box key={i} x={x} y={R2 - Math.abs(Math.sin(found * Math.PI)) * 14 * (i % 2 ? 0.6 : 1)} v={i} s={1.02} />)}
        {up > 0 && up < 1 && Array.from({length: 5}, (_, i) => <path key={i} d={`M${bx + 10 + i * 24} ${by + 12 + i * 7} l26 8`} stroke={C.goldHi} strokeWidth={4} opacity={0.7 - i * 0.12} />)}
        <Box x={bx} y={by} v={0} s={1.02 * (1 + 0.1 * Math.max(0, 1 - Math.abs(hit) / 8))} col={gold > 0.5 ? C.goldHi : C.white} glow={gold > 0.5} r={Math.sin(up * Math.PI) * -8} />
        <g transform={`translate(170 544) scale(${ad * pulse(f, tTop + 2, 0.2)})`}><rect x={-70} y={-24} width={140} height={40} rx={6} fill={GFILL} stroke={C.goldHi} strokeWidth={4} /><Tx x={0} y={6} t={up > 0.9 ? 'SPONSORED' : 'AD SPACE'} size={up > 0.9 ? 21 : 22} col={C.goldHi} ls={0} /></g>
        {/* tap */}
        {hit > 0 && [0, 7].map((d) => { const u = cl((hit - d) / 20); return <circle key={d} cx={176} cy={690} r={20 + 90 * u} fill="none" stroke={C.white} strokeWidth={5} opacity={u > 0 ? 1 - u : 0} />; })}
        {tap > 0 && <g transform={`translate(${mix(330, 192, tap)} ${mix(900, 694, tap) + (hit > 0 && hit < 8 ? 6 : 0)}) rotate(-18)`} opacity={cl(tap * 2)}><path d="M0 0 Q0 -14 12 -14 Q24 -14 24 0 L24 58 L66 66 Q84 70 82 92 L74 146 L14 146 L-22 96 Q-30 80 -14 76 L0 88 Z" fill={C.white} stroke={C.obsidian} strokeWidth={5} strokeLinejoin="round" /></g>}
        {/* the till tray */}
        <path d="M70 1030 L940 1030 L940 1120 L70 1120 Z" fill={C.obsidian} stroke={C.gold} strokeWidth={5} /><path d="M690 1036 L910 1036" stroke={C.goldHi} strokeWidth={9} strokeLinecap="round" opacity={0.4 + 0.6 * n} />
        <Tx x={100} y={1088} t={n > 0.4 ? 'PAID PER CLICK' : 'AD CLICKS'} size={34} a="start" col={C.gold} ls={4} /><Tx x={800} y={1094} t={hit > 6 ? '+1' : '0'} size={58} mono={false} col={hit > 6 ? C.goldHi : C.dim} ls={0} />
        {Array.from({length: 4}, (_, i) => { const u = cl((f - tGets + 2 - i * 6) / 20); if (u <= 0 || u >= 1) return null; return <Coin key={i} x={mix(190, 800, u)} y={mix(680, 1034, u) - Math.sin(u * Math.PI) * 190} r={26} sq={Math.cos((f + i * 5) / 4)} />; })}
      </Svg>
      <Source text="Sold per click, by relevancy + bid · Walmart, Oct 2026" at={6} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S4 the TV maker lands in the cart, then fills with ads ----------
const S4: React.FC<{tTv: number; tViz: number; tSell: number; tMore: number}> = ({tTv, tViz, tSell, tMore}) => {
  const f = useCurrentFrame();
  const t = cl((f - 2) / Math.max(8, tTv - 2)); const y = mix(-110, 0, t * t) + (t >= 1 ? -Math.abs(Math.sin((f - tTv) / 5)) * 22 * Math.max(0, 1 - (f - tTv) / 22) : 0);
  const on = prog(f, tViz - 10, 10); const n = f >= tMore ? 3 : f >= tSell ? 2 : 1; const tag = prog(f, tViz - 4, 14);
  const W = 520; const H = 292; const roll = f * 4;
  return (
    <AbsoluteFill>
      <Kicker text="MORE SCREENS, MORE ADS" at={0} />
      <Svg>
        <path d="M70 1112 L940 1112" stroke={C.line} strokeWidth={5} /><path d="M70 1132 L940 1132" stroke={C.line} strokeWidth={4} strokeDasharray="70 50" strokeDashoffset={roll} />
        <Cart x={490} y={1106} s={0.86} spin={roll * 2} r={t >= 1 ? Math.sin((f - tTv) / 4) * 1.6 * Math.max(0, 1 - (f - tTv) / 24) : 0}>
          <g transform={`translate(22 ${y - 300}) rotate(${(1 - t) * -8})`}>
            <path d="M-120 20 L-60 -20 M120 20 L60 -20" strokeWidth={9} /><rect x={-W / 2 - 14} y={-H - 44} width={W + 28} height={H + 28} rx={14} fill={C.obsidian} stroke={C.white} strokeWidth={8} />
            <rect x={-W / 2} y={-H - 30} width={W} height={H} fill={on > 0 ? '#1B2C46' : '#0A101B'} stroke="none" />
            {on === 0 && Array.from({length: 9}, (_, i) => <path key={i} d={`M${-W / 2 + 10} ${-H - 10 + i * 34 + (f * 5) % 34} l${W - 20} 0`} stroke={C.line} strokeWidth={3} opacity={0.7} />)}
            {on > 0 && Array.from({length: n * n}, (_, i) => {
              const cw = W / n; const ch = H / n; const cx = -W / 2 + cw * (i % n + 0.5); const cy = -H - 30 + ch * (Math.floor(i / n) + 0.5); const p = prog(f, (n === 1 ? tViz - 10 : n === 2 ? tSell : tMore) + i * 1.2, 8);
              return <g key={`${n}${i}`} transform={`translate(${cx} ${cy}) scale(${0.7 + 0.3 * p})`} opacity={0.4 + 0.6 * p}><rect x={-cw / 2 + 8} y={-ch / 2 + 8} width={cw - 16} height={ch - 16} rx={8} fill={GFILL} stroke={C.gold} strokeWidth={4} />
                <Box x={-cw * 0.2} y={ch * 0.32} s={ch / 250} v={i} col={C.goldHi} /><Tx x={cw * 0.2} y={ch * 0.14} t="AD" size={ch * 0.36} mono={false} col={C.goldHi} ls={0} /></g>;
            })}
          </g>
        </Cart>
      </Svg>
      <Big x={70} y={388} text="$2.3B" size={110} o={tag} s={pulse(f, tViz + 8, 0.08)} /><Label x={424} y={410} w={510} text={'TO BUY VIZIO\nDECEMBER 2024'} align="left" size={30} o={tag} />
      <Source text="Bought to grow Walmart Connect, its ad arm · Walmart, 2024" at={6} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S5 one fee, twelve months, an empty cart ----------
const S5: React.FC<{tMem: number; tFee: number; tPay: number; tWh: number; tShop: number; tNot: number}> = ({tMem, tFee, tPay, tWh, tShop, tNot}) => {
  const f = useCurrentFrame();
  const c = prog(f, 0, 14); const m = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const lit = 12 * cl((f - tPay) / Math.max(20, tNot - tPay + 10)); const cu = cl((f - tFee + 4) / 16); const shop = prog(f, tShop - 4, 8) * (1 - prog(f, tNot - 2, 10));
  return (
    <AbsoluteFill>
      <Kicker text="THING TWO: MEMBERSHIP" at={0} />
      <Svg>
        {/* card */}
        <g transform={`translate(${250 - (1 - c) * 60} 540) rotate(${-5 + Math.sin(f / 16) * 1.6}) scale(${pulse(f, tMem + 4, 0.06)})`} filter={cu >= 1 ? GLOW : undefined}>
          <rect x={-175} y={-112} width={350} height={224} rx={20} fill={GFILL} stroke={C.goldHi} strokeWidth={6} /><path d="M-175 -62 L175 -62" stroke={C.gold} strokeWidth={4} /><Tx x={-150} y={-78} t="MEMBER" size={30} a="start" col={C.goldHi} ls={5} />
          <g stroke={C.goldHi} strokeWidth={5} fill="none"><circle cx={-110} cy={-10} r={24} /><path d="M-152 70 Q-150 26 -110 26 Q-70 26 -68 70 Z" /></g><path d="M-30 -20 L140 -20 M-30 14 L110 14" stroke={C.gold} strokeWidth={6} strokeLinecap="round" />
          <Tx x={56} y={78} t={cu >= 1 ? 'FEE PAID' : 'FEE DUE'} size={34} mono={false} col={cu >= 1 ? C.goldHi : C.dim} ls={1} />
        </g>
        {cu > 0 && cu < 1 && <Coin x={mix(560, 300, cu)} y={mix(400, 590, cu * cu)} r={34} sq={Math.cos(f / 3)} />}
        {/* months */}
        {m.map((t, i) => { const x = 492 + (i % 4) * 114; const y = 432 + Math.floor(i / 4) * 78; const on = lit > i; return <g key={t} transform={`translate(${x + 50} ${y + 32}) scale(${on ? pulse(lit, i + 0.6, 0) + 0.1 * Math.max(0, 1 - (lit - i)) : 1})`}><rect x={-50} y={-32} width={100} height={64} rx={8} fill={on ? GFILL : FILL} stroke={on ? C.goldHi : C.line} strokeWidth={4} /><Tx x={0} y={9} t={t} size={26} mono={false} col={on ? C.goldHi : C.dim} ls={1} /></g>; })}
        {/* parked, empty cart */}
        <path d="M70 1112 L940 1112" stroke={C.line} strokeWidth={5} />
        <g transform={`rotate(${Math.sin(f / 20) * 0.5} 520 1106)`}><Cart x={520} y={1106} s={0.82} col={C.white}>{shop > 0 && <Goods f={f} dash o={shop} />}</Cart></g>
        <g opacity={1 - shop}><path d="M400 838 Q440 900 420 960 M366 838 Q400 880 470 838" stroke={C.dim} strokeWidth={2.5} fill="none" /><g transform={`translate(${430 + Math.sin(f / 18) * 7} ${796 + Math.sin(f / 13) * 26})`}><path d="M0 -60 L0 0" stroke={C.dim} strokeWidth={2} /><circle r={8} fill={C.white} />{[-1, 1].map((s) => [0, 1, 2].map((k) => <path key={`${s}${k}`} d={`M0 0 q${s * 12} ${-10 + k * 8} ${s * 18} ${-2 + k * 9}`} stroke={C.white} strokeWidth={2.5} fill="none" />))}</g></g>
      </Svg>
      <Label x={700} y={1040} w={240} text={shop > 0.5 ? 'SHOPPED' : 'NOT SHOPPED'} size={27} color={C.white} o={prog(f, tWh - 4, 10)} align="right" ls={1} />
      <Source text="Walmart+ and Sam's Club: $4.4B in fees, FY2026 · Walmart 10-K" at={6} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S6 store floor plan, to scale: the gold kiosk is 1.5% of the area ----------
const PX = 70; const PY = 478; const PS = 620; const KS = PS * Math.sqrt(10.8 / 706.4);
const S6: React.FC<{tUnder: number; tEl: number; tThat: number; tPct: number}> = ({tUnder, tEl, tThat, tPct}) => {
  const f = useCurrentFrame();
  const k = prog(f, tUnder - 4, 14); const pc = prog(f, tPct - 6, 12);
  return (
    <AbsoluteFill>
      <Kicker text="DRAWN TO SCALE" at={0} />
      <Label x={70} y={400} w={620} text="ALL SALES: $706B" size={40} color={C.white} align="left" />
      <Svg>
        <path d={`M${PX} ${PY} L${PX + PS} ${PY} L${PX + PS} ${PY + PS} L${PX} ${PY + PS} Z`} fill="rgba(19,35,58,0.8)" stroke={C.white} strokeWidth={8} {...draw(prog(f, -8, 22))} />
        {Array.from({length: 7}, (_, i) => { const p = prog(f, i * 2, 14); return <g key={i}>{[0, 1].map((r) => <rect key={r} x={PX + 46 + i * 80} y={PY + 60 + r * 240} width={34} height={206 * p} fill={FILL} stroke={C.line} strokeWidth={4} />)}</g>; })}
        {Array.from({length: 5}, (_, i) => <rect key={i} x={PX + 60 + i * 84} y={PY + 552} width={48} height={22} fill={FILL} stroke={C.line} strokeWidth={4} opacity={prog(f, 12 + i * 2, 10)} />)}
        {/* shoppers walking the aisles */}
        {Array.from({length: 16}, (_, i) => { const a = i % 8; const u = ((f * (0.5 + rnd(`s${i}`) * 0.5) + rnd(`q${i}`) * 460) % 460); const down = i % 2 === 0; return <g key={i} transform={`translate(${PX + 23 + a * 80 + (i > 7 ? 8 : -4)} ${PY + 50 + (down ? u : 460 - u)})`}><ellipse rx={15} ry={9} fill={C.white} opacity={0.5} /><circle r={7} fill={C.white} /></g>; })}
        {/* kiosk: true area share */}
        <g filter={GLOW} opacity={k}><rect x={PX + PS - 12 - KS} y={PY + PS - 12 - KS} width={KS} height={KS} fill="#8C6A2E" stroke={C.goldHi} strokeWidth={5} /><Tx x={PX + PS - 12 - KS / 2} y={PY + PS + 2 - KS / 2} t="$" size={44} mono={false} col={C.goldHi} ls={0} />
          {[0, 1].map((d) => { const u = ((f - tUnder + d * 20) % 40) / 40; const g = u * 40; return <rect key={d} x={PX + PS - 12 - KS - g} y={PY + PS - 12 - KS - g} width={KS + 2 * g} height={KS + 2 * g} fill="none" stroke={C.goldHi} strokeWidth={3} opacity={f > tUnder ? 0.7 * (1 - u) : 0} />; })}</g>
        <path d={`M${PX + PS - 8} ${PY + PS - 50} L806 ${PY + PS - 50} L806 ${956}`} fill="none" stroke={C.goldHi} strokeWidth={4} {...draw(prog(f, tEl - 4, 12))} />
      </Svg>
      <Label x={706} y={806} w={236} text={'ADS $6.4B\n+\nFEES $4.4B'} size={30} o={prog(f, tEl, 12)} ls={0} />
      <Big x={706} y={560} text="1.5%" size={88} w={236} align="center" o={pc} s={pulse(f, tPct + 8, 0.12)} /><Label x={706} y={672} w={236} text="OF SALES" size={30} o={pc} />
      <Source text="Year to 31 Jan 2026 · 10-K; ads: CFO, 19 Feb 2026" at={6} y={1162} />
      {tThat < 0 && null}
    </AbsoluteFill>
  );
};

// ---------- S7 a box needs a road, an ad needs a signal; then the sliver becomes a third of the bar ----------
const S7: React.FC<{tAds: number; tLess: number; tGro: number; tSo: number; tSliver: number; tThird: number; tProfit: number}> = ({tAds, tLess, tGro, tSo, tSliver, tThird, tProfit}) => {
  const f = useCurrentFrame();
  const out = prog(f, tSo - 8, 12); const inn = prog(f, tSo - 4, 14); const gr = prog(f, tSliver + 2, Math.max(16, tThird - tSliver)); const tr = (f * 3.4) % 60;
  const trx = mix(250, 560, cl(f / (tSo - 6)));
  const D = 44; // ingot depth
  const block = (x: number, w: number, y: number, h: number, gold: boolean, key: string) => <g key={key} stroke={gold ? C.goldHi : C.white} strokeWidth={6} strokeLinejoin="round" fill={gold ? '#6B5526' : FILL} filter={gold ? GLOW : undefined}><path d={`M${x} ${y} L${x + D} ${y - D} L${x + w + D} ${y - D} L${x + w} ${y} Z`} fill={gold ? '#8C6A2E' : '#1B2F4C'} /><path d={`M${x + w} ${y} L${x + w + D} ${y - D} L${x + w + D} ${y + h - D} L${x + w} ${y + h} Z`} fill={gold ? GFILL : '#0E1B2E'} /><rect x={x} y={y} width={w} height={h} /></g>;
  const gw = mix(KS, 262, gr); const gh = mix(KS, 300, gr); const gx = mix(590, 630, gr); const gy = mix(560, 760, gr);
  return (
    <AbsoluteFill>
      <Kicker text={f < tSo - 2 ? 'COST TO DELIVER' : 'WHERE THE PROFIT COMES FROM'} at={0} />
      <div style={{opacity: 1 - out}}>
        <Svg>
          {/* ad lane */}
          <rect x={70} y={420} width={870} height={270} rx={16} fill="rgba(42,36,23,0.55)" stroke={C.gold} strokeWidth={4} />
          <Tx x={100} y={470} t="AN AD" size={34} a="start" col={C.goldHi} ls={4} />
          <g stroke={C.goldHi} strokeWidth={5} fill={GFILL}>{[0, 1, 2].map((i) => <g key={i}><rect x={130} y={506 + i * 48} width={120} height={40} rx={5} /><circle cx={226} cy={526 + i * 48} r={5} fill={Math.floor(f / 5 + i) % 3 ? C.goldHi : 'none'} /></g>)}</g>
          <path d="M270 580 L730 580" stroke={C.goldLo} strokeWidth={4} strokeDasharray="10 12" />
          {[0, 1, 2].map((i) => { const u = ((f * 4.4 + i * 34) % 102) / 102; return <g key={i} transform={`translate(${mix(280, 720, u)} 580)`} filter={GLOW}><path d="M-60 0 L0 0" stroke={C.goldHi} strokeWidth={5} opacity={0.5} /><rect x={-26} y={-18} width={52} height={36} rx={5} fill="#8C6A2E" stroke={C.goldHi} strokeWidth={4} /><Tx x={0} y={9} t="AD" size={24} mono={false} col={C.goldHi} ls={0} /></g>; })}
          <g stroke={C.goldHi} strokeWidth={6} fill={C.obsidian}><rect x={760} y={460} width={124} height={206} rx={18} /><path d="M806 480 L838 480" /></g><rect x={778} y={500} width={88} height={60} rx={5} fill="#8C6A2E" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 5))} /><path d="M780 586 L864 586 M780 606 L840 606 M780 626 L856 626" stroke={C.goldLo} strokeWidth={5} />
          {/* grocery lane */}
          <rect x={70} y={730} width={870} height={390} rx={16} fill="rgba(19,35,58,0.6)" stroke={C.white} strokeWidth={4} opacity={0.9} />
          <Tx x={100} y={782} t="A BOX OF CEREAL" size={34} a="start" col={C.white} ls={4} />
          <g stroke={C.white} strokeWidth={5} fill={FILL} strokeLinejoin="round"><path d="M100 1060 L100 900 L148 930 L148 900 L196 930 L196 900 L240 930 L240 1060 Z" /><path d="M112 900 L112 850 L132 850 L132 908 M120 1000 L150 1000 L150 1030 L120 1030 Z M180 1000 L210 1000 L210 1030 L180 1030 Z" strokeWidth={4} />{[0, 1].map((i) => { const u = ((f + i * 18) % 36) / 36; return <circle key={i} cx={122 + u * 24} cy={840 - u * 34} r={6 + u * 10} strokeWidth={3} fill="none" opacity={0.7 * (1 - u)} />; })}</g>
          <g stroke={C.white} strokeWidth={5} fill={FILL}><path d="M770 1060 L770 850 L910 850 L910 1060 M770 920 L910 920 M770 990 L910 990" /></g>
          {[0, 1, 2].map((r) => [0, 1, 2].map((k) => <Box key={`${r}${k}`} x={796 + k * 42} y={918 + r * 70} s={0.32} v={k} o={f > r * 14 + k * 5 ? 1 : 0.15} />))}
          <path d="M90 1064 L920 1064" stroke={C.white} strokeWidth={5} /><path d="M90 1088 L920 1088" stroke={C.line} strokeWidth={4} strokeDasharray="30 30" strokeDashoffset={tr} />
          <g transform={`translate(${trx} ${1062 + Math.sin(f / 2) * 1.5})`} stroke={C.white} strokeWidth={5} fill={FILL} strokeLinejoin="round"><path d="M0 -22 L0 -150 L150 -150 L150 -22 Z" /><path d="M150 -22 L150 -108 L188 -108 L212 -66 L212 -22 Z" /><path d="M164 -94 L182 -94 L196 -66 L164 -66 Z" fill={C.obsidian} strokeWidth={3.5} /><Box x={46} y={-30} s={0.62} /><Box x={108} y={-30} s={0.62} v={1} />{[38, 176].map((w) => <g key={w} transform={`translate(${w} -18) rotate(${f * 14})`}><circle r={18} fill={C.obsidian} /><path d="M-10 0 L10 0" strokeWidth={3} /></g>)}</g>
        </Svg>
        <Label x={300} y={440} w={420} text="FAR LESS" size={36} color={C.goldHi} o={prog(f, tLess - 6, 10)} />
        <Label x={430} y={806} w={320} text={'MAKE · SHIP · SHELVE'} size={24} color={C.white} o={prog(f, tGro - 30, 12)} ls={0} />
      </div>
      {inn > 0 && <div style={{opacity: inn}}>
        <Svg>
          {block(80, 262, 760, 300, false, 'a')}{block(355, 262, 760, 300, false, 'b')}
          <Tx x={211} y={900} t="ALL THE" size={46} mono={false} ls={1} /><Tx x={211} y={956} t="REST" size={46} mono={false} ls={1} /><Tx x={486} y={900} t="ALL THE" size={46} mono={false} ls={1} /><Tx x={486} y={956} t="REST" size={46} mono={false} ls={1} />
          {gr < 1 && <path d={`M630 760 L892 760 L892 1060 L630 1060 Z`} fill="none" stroke={C.goldHi} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={f * 1.5} />}
          {block(gx, gw, gy + (gr >= 1 ? -Math.abs(Math.sin(cl((f - tThird) / 16) * Math.PI)) * 16 : 0), gh, true, 'c')}
          {gr > 0.8 && <g opacity={cl((gr - 0.8) / 0.15)}><Tx x={761} y={900} t="ADS +" size={54} mono={false} col={C.goldHi} /><Tx x={761} y={960} t="FEES" size={54} mono={false} col={C.goldHi} /></g>}
        </Svg>
        <Big x={70} y={400} text="1/3" size={190} o={prog(f, tThird - 4, 10)} s={pulse(f, tThird + 6, 0.1)} /><Label x={416} y={440} w={520} text={'OF OPERATING\nPROFIT'} size={36} align="left" o={prog(f, tProfit - 10, 10)} />
      </div>}
      <Source text="CEO, Q1 FY2027 call, 21 May 2026: “approximately one-third”" at={6} y={1162} />
      {tAds < 0 && null}
    </AbsoluteFill>
  );
};

// ---------- S8 payoff, seen from above: prices pull the crowd, advertisers pay for the line to it ----------
const S8: React.FC<{tBring: number; tCrowd: number; tAdv: number; tPay: number; tReach: number; end: number}> = ({tBring, tCrowd, tAdv, tPay, tReach, end}) => {
  const f = useCurrentFrame(); const CX = 505; const CY = 760;
  const wm = prog(f, end - 46, 14); const g = prog(f, tAdv - 2, 14);
  const horns: [number, number][] = [[150, 470], [860, 470], [150, 1050], [860, 1050]];
  return (
    <AbsoluteFill>
      <Kicker text="THE MACHINE, FROM ABOVE" at={0} />
      <Svg>
        {[190, 262, 334].map((r, i) => <circle key={r} cx={CX} cy={CY} r={r + ((f * 1.2) % 72) * -1 + 72} fill="none" stroke={C.line} strokeWidth={3} opacity={0.35 + i * 0.12} />)}
        {Array.from({length: 84}, (_, i) => {
          const a0 = rnd(`a${i}`) * Math.PI * 2; const R0 = 420 + rnd(`r${i}`) * 260; const ring = 168 + (i % 4) * 44 + rnd(`k${i}`) * 14; const t0 = -14 + rnd(`t${i}`) * Math.max(10, tCrowd - 4);
          const u = prog(f, t0, 34); const R = mix(R0, ring, u); const a = a0 + f * 0.004 * (i % 2 ? 1 : -1) + (1 - u) * 0.5; const x = CX + Math.cos(a) * R * 1.02; const y = CY + Math.sin(a) * R * 0.98;
          if (x < 76 || x > 936 || y < 400 || y > 1136) return null;
          const near = g > 0 && horns.some(([hx, hy]) => { const dx = CX - hx; const dy = CY - hy; const L = Math.hypot(dx, dy); return Math.abs((x - hx) * dy - (y - hy) * dx) / L < 34 && (x - hx) * dx + (y - hy) * dy > 0 && (x - hx) * dx + (y - hy) * dy < L * L; });
          const st = Math.sin(f / 3 + i) * 2 * (1 - u); const col = near ? C.goldHi : C.white;
          return <g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90})`} opacity={0.35 + 0.65 * cl((f - t0 + 14) / 12)}><ellipse rx={20} ry={11} cy={st} fill={near ? '#8C6A2E' : FILL} stroke={col} strokeWidth={3} /><circle r={9} fill={col} /></g>;
        })}
        {/* the price tag in the middle */}
        <g transform={`translate(${CX} ${CY}) rotate(${Math.sin(f / 15) * 3}) scale(${pulse(f, tBring, 0.08) * (1 + 0.02 * Math.sin(f / 6))})`}><path d="M-128 -34 L-84 -78 L128 -78 L128 78 L-84 78 L-128 34 Z" fill={C.navy} stroke={C.white} strokeWidth={7} strokeLinejoin="round" /><circle cx={-92} cy={0} r={11} fill={C.obsidian} stroke={C.white} strokeWidth={4} /><Tx x={26} y={-8} t="LOW" size={54} mono={false} ls={1} /><Tx x={26} y={46} t="PRICES" size={46} mono={false} ls={1} /></g>
        {/* advertisers */}
        {horns.map(([x, y], i) => { const p = prog(f, tAdv - 2 + i * 4, 12); if (p <= 0) return null; const ang = (Math.atan2(CY - y, CX - x) * 180) / Math.PI; const L = Math.hypot(CX - x, CY - y) - 130;
          return <g key={i} transform={`translate(${x} ${y}) rotate(${ang})`} opacity={p}>
            <path d={`M52 -10 L${52 + (L - 52) * p} -64 L${52 + (L - 52) * p} 64 L52 10 Z`} fill={`rgba(243,223,169,${0.12 + 0.05 * Math.sin(f / 4)})`} />
            <g stroke={C.goldHi} strokeWidth={6} fill={GFILL} strokeLinejoin="round" filter={GLOW}><path d="M-44 -18 L-6 -18 L46 -46 L46 46 L-6 18 L-44 18 Z" /><path d="M-6 -18 L-6 18 M-34 18 L-26 44 L-10 44 L-14 18" /></g>
            {[0, 1].map((k) => { const u = ((f - tPay + 60 + k * 20 + i * 7) % 40) / 40; return f > tPay - 4 ? <g key={k} transform={`translate(${mix(70, L, u)} 0) rotate(${-ang})`}><Coin x={0} y={0} r={20} o={Math.sin(u * Math.PI)} /></g> : null; })}
          </g>; })}
      </Svg>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1158, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm}}>CORPORATE BLUEPRINT</div>
      {tReach < 0 && null}
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const WalmartAdsFees: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, w: string, n = 0) => WT(`L${i + 1}`, w, n) - cut[i];
  const scenes = [
    <S1 tBut={r(0, 'but')} tThird={r(0, 'third')} tTwo={r(0, 'two')} tCant={r(0, "can't")} tCart={r(0, 'cart')} />,
    <S2 tKeeps={r(1, 'keeps')} tFour={r(1, 'four')} tCents={r(1, 'cents')} />,
    <S3 tAds={r(2, 'ads')} tSearch={r(2, 'search')} tCer={r(2, 'cereal')} tBrand={r(2, 'brand')} tPay={r(2, 'pay')} tTop={r(2, 'top')} tTap={r(2, 'tap')} tGets={r(2, 'gets')} tPaid={r(2, 'paid')} />,
    <S4 tTv={r(3, 'tv')} tViz={r(3, 'vizio')} tSell={r(3, 'sell')} tMore={r(3, 'more')} />,
    <S5 tMem={r(4, 'membership')} tFee={r(4, 'fee')} tPay={r(4, 'pay')} tWh={r(4, 'whether')} tShop={r(4, 'shop')} tNot={r(4, 'not')} />,
    <S6 tUnder={r(5, 'under')} tEl={r(5, '$11')} tThat={r(5, "that's")} tPct={r(5, '1.5%')} />,
    <S7 tAds={r(6, 'ads')} tLess={r(6, 'less')} tGro={r(6, 'groceries')} tSo={r(6, 'so')} tSliver={r(6, 'sliver')} tThird={r(6, 'third')} tProfit={r(6, 'profit')} />,
    <S8 tBring={r(7, 'bring')} tCrowd={r(7, 'crowd')} tAdv={r(7, 'advertisers')} tPay={r(7, 'pay')} tReach={r(7, 'reach')} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [820, 760, 760, 780, 700, 780, 800, 760];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.10 - 0.05 * speech(fr));
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + (i === 7 ? 40 : 10), 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.06}px) scale(${1 + (f - cut[i]) * 0.00012})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/walmart-ads-fees/vo.wav')} />
      <Audio src={staticFile('sfx/px_dark-mystery.mp3')} volume={music} />
      {[1, 2, 4, 6, 7].map((i) => <SFX key={i} at={cut[i] - 18} file="whoosh.wav" vol={0.05} />)}
      <SFX at={WT('L1', 'cart') + 14} file="stamp.wav" vol={0.05} />
      <SFX at={WT('L2', 'cents') + 14} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L3', 'paid') + 14} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L5', 'not') + 14} file="cb_tick.wav" vol={0.13} />
      <SFX at={WT('L6', 'sales') + 14} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L7', 'profit') + 14} file="stamp.wav" vol={0.05} />
      <SFX at={WT('L8', 'it') + 14} file="shimmer.wav" vol={0.09} />
    </AbsoluteFill>
  );
};
