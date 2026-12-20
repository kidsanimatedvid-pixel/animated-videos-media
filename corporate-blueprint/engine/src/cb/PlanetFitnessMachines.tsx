// Corporate Blueprint #023 — How Planet Fitness makes money: cheap dues, royalties, and the treadmills
// (21.5M members / 2,962 clubs, 30 Sep 2026 (Q3 2026 release, 5 Nov 2026) = 7,259 per club; club "typically 20,000 square feet" (10-K FY2025) / 7,259 = 2.76 sq ft = a 20 in square.
//  10-K FY2025: Classic Card from $15 vs 2024 industry average $69 (Health & Fitness Association); "A portion of our member base does not regularly use our clubs";
//  2,604 of 2,896 clubs franchisee-owned (31 Dec 2025); current royalty 7.0% (average 6.7%); equipment bought "from us or our required vendors", replaced every 5 to 9 years;
//  revenue $1,324.1M = corporate clubs 546.1 (41.2%) + franchise 468.0 (35.4%) + equipment 310.1 (23.4%).)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './planet-fitness-machines.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const PFM_FRAMES = Math.round(vo.total * FPS) + 18;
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
const GREY = '#5F7899';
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

// treadmill, side view; origin = floor under the deck centre; about 300 wide, 250 tall, runner faces right
const Mill: React.FC<{x: number; y: number; s?: number; col?: string; fill?: string; belt?: number; r?: number; o?: number; dash?: boolean; glow?: boolean; lit?: number}> = ({x, y, s = 1, col = C.white, fill = FILL, belt = 0, r = 0, o = 1, dash = false, glow = false, lit = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o} stroke={col} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill={fill} strokeDasharray={dash ? '10 12' : undefined} filter={glow ? GLOW : undefined}>
    <path d="M-150 -14 L96 -14 M-128 -14 L-128 0 M112 -14 L112 0" fill="none" />
    <path d="M-142 -52 L118 -62 A 22 22 0 0 1 118 -18 L-142 -18 A 17 17 0 0 1 -142 -52 Z" />
    <path d="M-140 -44 L112 -53" strokeWidth={4} strokeDasharray="20 14" strokeDashoffset={-belt} fill="none" />
    <circle cx={-140} cy={-35} r={7} strokeWidth={4} /><circle cx={114} cy={-40} r={9} strokeWidth={4} />
    <path d="M104 -58 L132 -232" strokeWidth={13} fill="none" /><path d="M124 -190 L44 -170 L38 -150" strokeWidth={8} fill="none" />
    <path d="M100 -262 L150 -246 L138 -204 L92 -224 Z" /><path d="M110 -250 L138 -241 L132 -220 L106 -231 Z" strokeWidth={2.5} fill={lit > 0 ? C.goldHi : C.obsidian} fillOpacity={lit > 0 ? lit : 1} />
  </g>
);

// ---------- S1 a club from above fills up until one member has a 20-inch square ----------
const PX = 100; const PY = 614; const PW = 810; const PH = 496; const COLS = 48; const ROWS = 25;
const S1: React.FC<{tMem: number; tIf: number; tOnce: number; tEach: number; tLess: number; tThree: number}> = ({tMem, tIf, tOnce, tEach, tLess, tThree}) => {
  const f = useCurrentFrame();
  const z = prog(f, tEach - 2, 26); const n = prog(f, tLess - 4, 14);
  const ZX = 505; const ZY = 852; const DX = 505;
  const dots = []; let inside = 0;
  for (let i = 0; i < COLS * ROWS; i++) {
    const c = i % COLS; const r = Math.floor(i / COLS); const k = rnd(`o${i}`);
    const t0 = k < 0.09 ? -60 : k < 0.2 ? ((k - 0.09) / 0.11) * (tIf - 8) : mix(tIf - 4, tOnce + 18, (k - 0.2) / 0.8);
    const u = cl((f - t0) / (k < 0.2 ? 34 : 17)); if (u <= 0) continue; inside++;
    const tx = PX + 22 + c * ((PW - 44) / (COLS - 1)); const ty = PY + 22 + r * ((PH - 44) / (ROWS - 1));
    const e = 1 - (1 - u) ** 2; const wob = (1 - cl((f - tIf) / 30)) * 13;
    const x = mix(DX + (rnd(`d${i}`) - 0.5) * 70, tx, e) + Math.sin(f / 13 + i) * wob; const y = mix(PY + PH + 14, ty, e) + Math.cos(f / 15 + i * 2) * wob;
    dots.push(<circle key={i} cx={Math.max(PX + 10, Math.min(PX + PW - 10, x))} cy={Math.max(PY + 10, y)} r={6} fill={C.white} />);
  }
  const T = 400; const TX = ZX - T / 2 + 10; const TY = ZY - T / 2 - 4;
  const shoe = (x: number, m: number, w: number) => <g transform={`translate(${x} ${ZY}) scale(${m} 1)`} stroke={C.white} strokeWidth={6} fill={FILL} strokeLinejoin="round"><path d={`M-6 ${-118 + w} C34 ${-122 + w} 52 -70 46 -22 C42 16 40 40 38 78 C36 116 -34 118 -38 78 C-42 34 -38 20 -44 -22 C-50 -72 -40 ${-114 + w} -6 ${-118 + w} Z`} /><path d="M-24 -52 L28 -52 M-26 -28 L28 -28 M-26 -4 L26 -4" strokeWidth={5} /><path d="M-24 28 C-24 8 24 8 24 28 L22 78 C20 96 -20 96 -22 78 Z" fill={C.obsidian} strokeWidth={4} /></g>;
  return (
    <AbsoluteFill>
      <Kicker text="ONE GYM, SEEN FROM ABOVE" at={-20} />
      <div style={{opacity: 1 - n}}><Big x={70} y={396} text="7,200" size={176} color={C.white} s={pulse(f, tMem, 0.02)} /><Label x={606} y={424} w={330} text={'MEMBERS IN THE\nAVERAGE CLUB'} align="left" size={30} color={C.white} /></div>
      <div style={{opacity: n}}><Big x={70} y={396} text="2.8" size={176} s={pulse(f, tThree + 4, 0.03)} /><Label x={400} y={424} w={540} text={'SQUARE FEET EACH:\n20 × 20 INCHES'} align="left" size={34} /></div>
      <Svg>
        <clipPath id="plan"><rect x={PX - 6} y={PY - 6} width={PW + 12} height={PH + 26} /></clipPath>
        <g clipPath="url(#plan)"><g transform={`translate(${ZX} ${ZY}) scale(${1 + z * 7}) translate(${-ZX} ${-ZY})`} opacity={1 - cl((z - 0.25) / 0.6)}>
          <rect x={PX} y={PY} width={PW} height={PH} fill="rgba(12,23,38,0.75)" stroke={C.gold} strokeWidth={7} />
          <path d={`M${DX - 62} ${PY + PH} L${DX + 62} ${PY + PH}`} stroke={C.obsidian} strokeWidth={14} /><path d={`M${DX - 62} ${PY + PH} A62 62 0 0 1 ${DX - 18} ${PY + PH - 44} M${DX + 62} ${PY + PH} A62 62 0 0 0 ${DX + 18} ${PY + PH - 44}`} stroke={C.gold} strokeWidth={4} fill="none" />
          <g stroke="#3B5A86" strokeWidth={4} fill="none">
            {Array.from({length: 14}, (_, i) => <g key={i} transform={`translate(${PX + 40 + i * 54} ${PY + 26})`}><rect width={30} height={78} rx={5} /><path d={`M4 ${18 + ((f * 1.6 + i * 9) % 52)} L26 ${18 + ((f * 1.6 + i * 9) % 52)} M2 10 L28 10`} /></g>)}
            {Array.from({length: 10}, (_, i) => <g key={`b${i}`} transform={`translate(${PX + 44 + i * 76} ${PY + 176})`}><rect x={12} width={20} height={56} rx={5} /><path d="M-6 14 L50 14 M-4 4 L-4 24 M48 4 L48 24" /></g>)}
            {Array.from({length: 9}, (_, i) => <circle key={`c${i}`} cx={PX + 70 + (i % 5) * 60 + (i > 4 ? 30 : 0)} cy={PY + 320 + Math.floor(i / 5) * 62} r={20} />)}
            <path d={`M${PX + 560} ${PY + 290} L${PX + 560} ${PY + PH - 60} M${PX + 560} ${PY + 290} L${PX + PW} ${PY + 290}`} />
          </g>
          {dots}
        </g></g>
        {z > 0.3 && <g opacity={cl((z - 0.3) / 0.4)} transform={`translate(${ZX} ${ZY}) scale(${mix(0.35, 1, cl((z - 0.2) / 0.8))}) translate(${-ZX} ${-ZY})`}>
          {[-1, 0, 1].map((i) => [-1, 0, 1].map((j) => (i || j) && TX + i * T > -400 ? <g key={`${i}${j}`} opacity={0.5}><rect x={Math.max(70, TX + i * T)} y={Math.max(600, TY + j * T)} width={Math.max(0, Math.min(940, TX + (i + 1) * T) - Math.max(70, TX + i * T))} height={Math.max(0, Math.min(1120, TY + (j + 1) * T) - Math.max(600, TY + j * T))} fill="none" stroke={C.line} strokeWidth={4} /></g> : null))}
          <rect x={TX} y={TY} width={T} height={T} fill="rgba(42,36,23,0.75)" stroke={C.goldHi} strokeWidth={8} filter={GLOW} />
          <g transform={`translate(${Math.sin(f / 6) * 3} 0)`}>{shoe(ZX - 60, 1, Math.sin(f / 5) * 4)}{shoe(ZX + 80, -1, Math.cos(f / 5) * 4)}</g>
          <g stroke={C.gold} strokeWidth={4} fill="none"><path d={`M${TX + T + 34} ${TY} L${TX + T + 34} ${TY + T} M${TX + T + 20} ${TY} l28 0 M${TX + T + 20} ${TY + T} l28 0`} /></g>
          <Tx x={TX + T + 58} y={ZY + 8} t="20 IN" size={34} col={C.gold} a="start" ls={2} />
          {[[170, 760], [170, 960]].map(([x, y], i) => <g key={i} opacity={0.8} transform={`translate(${x + Math.sin(f / 5 + i) * 5} ${y})`}><path d="M-30 -46 C10 -56 30 -20 22 30 C16 60 -26 60 -30 30 Z" fill={FILL} stroke={GREY} strokeWidth={5} /></g>)}
        </g>}
      </Svg>
      <Label x={560} y={574} w={350} text="1 DOT = 6 MEMBERS" size={22} align="right" color={C.dim} ls={1} o={(1 - z)} />
      <Source text="21.5M members ÷ 2,962 clubs, Sep 2026 · club ~20,000 sq ft" at={4} y={1162} />
      {inside < 0 && null}
    </AbsoluteFill>
  );
};

// ---------- S2 the question: a barbell comes off the floor ----------
const S2: React.FC<{tReally: number; tMoney: number}> = ({tReally, tMoney}) => {
  const f = useCurrentFrame(); const u = prog(f, 2, Math.max(20, tReally + 6)); const y = mix(1000, 600, u); const bend = 26 * Math.sin(u * Math.PI) + 12 + Math.sin(f / 3) * 4;
  const plates: [number, number][] = [[34, 310], [30, 250], [26, 180]];
  return (
    <AbsoluteFill>
      <Kicker text="THE BUSINESS MODEL" at={0} />
      <Svg>
        <path d="M70 1112 L940 1112" stroke={C.line} strokeWidth={5} /><path d={`M${150 + u * 40} 1126 L${860 - u * 40} 1126`} stroke={C.line} strokeWidth={4} strokeDasharray="24 18" strokeDashoffset={f * 2} />
        <path d={`M140 ${y + bend} Q505 ${y - bend} 870 ${y + bend}`} stroke={C.white} strokeWidth={14} fill="none" strokeLinecap="round" />
        {[-1, 1].map((d) => plates.map(([w, h], i) => <g key={`${d}${i}`} transform={`translate(${505 + d * (225 + i * 46)} ${y + 6 + bend * (0.3 + i * 0.28)}) rotate(${d * bend * 0.12})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={9} fill={FILL} stroke={C.white} strokeWidth={6} /></g>))}
        <g transform={`translate(505 ${y - bend * 0.1}) rotate(${Math.sin(f / 7) * 7})`}><path d="M0 0 L0 70" stroke={C.goldHi} strokeWidth={5} /><g filter={GLOW}><path d="M0 64 L96 130 L96 350 L-96 350 L-96 130 Z" fill={GFILL} stroke={C.goldHi} strokeWidth={7} strokeLinejoin="round" /><circle cx={0} cy={108} r={12} fill={C.obsidian} stroke={C.goldHi} strokeWidth={4} /></g><g transform={`translate(0 290) scale(${pulse(f, tMoney, 0.14)})`}><Tx x={0} y={20} t="$?" size={120} mono={false} col={C.goldHi} ls={0} /></g></g>
      </Svg>
    </AbsoluteFill>
  );
};

// ---------- S3 price as a weight stack: one plate = $5 ----------
const S3: React.FC<{tLow: number; t15: number; tAg: number; t69: number}> = ({tLow, t15, tAg, t69}) => {
  const f = useCurrentFrame();
  const tower = (x: number, sel: number, lift: number, on: number, gold: boolean, k: string) => {
    const base = 1072; const top = 572; const ph = 30; const gap = 34.5; const tot = 14;
    return <g key={k}>
      <path d={`M${x - 150} ${base + 8} L${x - 150} ${top} L${x + 150} ${top} L${x + 150} ${base + 8}`} stroke={C.line} strokeWidth={9} fill="none" strokeLinejoin="round" /><path d={`M${x - 74} ${top} L${x - 74} ${base} M${x + 74} ${top} L${x + 74} ${base}`} stroke={C.line} strokeWidth={5} /><path d={`M${x - 172} ${base + 10} L${x + 172} ${base + 10}`} stroke={C.line} strokeWidth={9} />
      <g transform={`translate(${x} ${top}) rotate(${lift * 2.4})`}><circle r={26} fill={C.obsidian} stroke={gold ? C.goldHi : C.white} strokeWidth={5} /><path d="M-18 0 L18 0" stroke={gold ? C.goldHi : C.white} strokeWidth={4} /></g>
      <path d={`M${x} ${top + 26} L${x} ${base - tot * gap - lift}`} stroke={gold ? C.goldHi : C.white} strokeWidth={4} />
      {Array.from({length: tot}, (_, i) => { const s = i < sel; const part = sel - i < 1 && s ? sel - i : 1; const y = base - (tot - i) * gap - (s ? lift : 0); const lit = cl((on * tot - i) / 1.4); const col = s && lit > 0.5 ? (gold ? C.goldHi : C.white) : C.line;
        return <g key={i}><rect x={x - 112} y={y} width={224 * (part < 1 ? part : 1)} height={ph} rx={6} fill={s && lit > 0.5 ? (gold ? GFILL : FILL) : C.obsidian} stroke={col} strokeWidth={s ? 5 : 3.5} filter={gold && s && lit > 0.5 ? GLOW : undefined} />{s && lit > 0.5 && part === 1 && <path d={`M${x - 10} ${y + ph / 2} L${x + 10} ${y + ph / 2}`} stroke={col} strokeWidth={5} strokeLinecap="round" />}</g>; })}
    </g>;
  };
  const a = prog(f, 4, 18); const b = prog(f, tAg - 4, Math.max(20, t69 - tAg + 4));
  const pump = f > 14 ? 24 * (0.5 - 0.5 * Math.cos((f - 14) / 5.2)) : 0; const strain = f > tAg + 14 ? 5 + 4 * Math.sin(f * 1.3) : 0;
  return (
    <AbsoluteFill>
      <Kicker text="THE MONTHLY PRICE" at={0} />
      <Svg>{tower(275, 3, pump * 1.0, a, true, 'l')}{tower(735, 13.8, strain, b, false, 'r')}</Svg>
      <Big x={85} y={386} w={380} text="$15" size={138} align="center" o={prog(f, t15 - 8, 10)} s={pulse(f, t15 + 6, 0.1)} />
      <Big x={545} y={386} w={380} text="$69" size={138} align="center" color={C.white} o={prog(f, t69 - 12, 10)} s={pulse(f, t69 + 4, 0.1)} />
      <Label x={75} y={1096} w={400} text="PLANET FITNESS, FROM" size={25} ls={1} o={prog(f, tLow - 6, 10)} /><Label x={535} y={1096} w={400} text="GYM AVERAGE (2024)" size={25} color={C.white} ls={1} o={prog(f, tAg, 10)} />
      <Source text="10-K FY2025 · Health & Fitness Association · 1 plate = $5" at={4} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S4 the shoes hang, the statement keeps printing ----------
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const S4: React.FC<{tSome: number; tReg: number; tStill: number}> = ({tSome, tReg, tStill}) => {
  const f = useCurrentFrame(); const rows = Math.min(12, 1 + f / 8.6); const web = prog(f, 4, 60); const sp = mix(690, 950, prog(f, tSome - 10, 60)) + Math.sin(f / 6) * 10;
  const shoe = (x: number, y: number, r: number) => <g transform={`translate(${x} ${y}) rotate(${r})`} stroke={C.white} strokeWidth={6} fill={FILL} strokeLinejoin="round" strokeLinecap="round"><path d="M-46 -62 L10 -62 C14 -30 40 -18 84 -6 C104 0 104 30 96 36 L-58 36 C-64 4 -50 -24 -46 -62 Z" /><path d="M-60 22 L98 22" strokeWidth={5} /><path d="M14 -38 L32 -50 M28 -26 L46 -38 M44 -16 L60 -28" strokeWidth={5} /></g>;
  return (
    <AbsoluteFill>
      <Kicker text="IN THE COMPANY'S OWN FILING" at={0} />
      <div style={{position: 'absolute', left: 70, top: 388, width: 870, fontFamily: SERIF, fontStyle: 'italic', fontSize: 58, lineHeight: 1.12, color: C.white, opacity: prog(f, 0, 10)}}>“A portion of our member base <span style={{color: C.goldHi}}>does not regularly use our clubs</span>…”</div>
      <Svg>
        {/* hook, laces, shoes */}
        <path d="M80 600 L450 600" stroke={C.line} strokeWidth={8} /><path d="M250 600 L250 640 Q250 664 274 660" stroke={C.gold} strokeWidth={8} fill="none" strokeLinecap="round" />
        <g transform={`rotate(${Math.sin(f / 16) * 2.6} 258 652)`}><path d="M258 654 C214 740 206 780 196 836 M258 654 C300 760 318 840 316 930" stroke={C.white} strokeWidth={5} fill="none" />{shoe(184, 898, 8)}{shoe(306, 996, -5)}</g>
        {/* cobweb in the corner */}
        <g stroke={C.dim} strokeWidth={3} fill="none" opacity={web}>{[0, 1, 2, 3, 4].map((i) => { const a = (i / 4) * Math.PI / 2; return <path key={i} d={`M84 606 L${84 + Math.cos(a) * 170 * web} ${606 + Math.sin(a) * 170 * web}`} />; })}{[60, 105, 150].map((r) => <path key={r} d={Array.from({length: 5}, (_, i) => { const a = (i / 4) * Math.PI / 2; const R = r * web; return `${i ? 'Q' + (84 + Math.cos(a - Math.PI / 16 * 2) * R * 0.86) + ' ' + (606 + Math.sin(a - Math.PI / 8) * R * 0.86) + ' ' : 'M'}${84 + Math.cos(a) * R} ${606 + Math.sin(a) * R}`; }).join(' ')} />)}</g>
        <g><path d={`M424 600 L424 ${sp}`} stroke={C.dim} strokeWidth={2.5} /><g transform={`translate(424 ${sp})`} stroke={C.white} strokeWidth={3.5} fill={C.obsidian}><ellipse rx={13} ry={17} /><circle cy={20} r={8} />{[-1, 1].map((d) => [0, 1, 2].map((i) => <path key={`${d}${i}`} d={`M${d * 11} ${-8 + i * 9} l${d * 15} ${-9 + Math.sin(f / 3 + i) * 4} l${d * 8} 15`} fill="none" />))}</g></g>
        {/* statement */}
        <rect x={506} y={584} width={434} height={42} rx={10} fill={C.obsidian} stroke={C.gold} strokeWidth={6} />
        <clipPath id="st"><rect x={500} y={628} width={446} height={500} /></clipPath>
        <g clipPath="url(#st)"><g transform={`translate(0 ${Math.min(0, (rows - 12) * 38)})`}><path d="M528 600 L918 600 L918 1116 l-19.5 -12 l-19.5 12 l-19.5 -12 l-19.5 12 l-19.5 -12 l-19.5 12 l-19.5 -12 l-19.5 12 l-19.5 -12 l-19.5 12 l-19.5 -12 l-19.5 12 l-19.5 -12 l-19.5 12 l-19.5 -12 l-19.5 12 l-19.5 -12 l-19.5 12 l-19.5 -12 l-19.5 12 Z" fill="#101C2E" stroke={C.white} strokeWidth={5} strokeLinejoin="round" />
          {MON.map((m, i) => { const k = 11 - i; const hot = f > tStill - 2 && k <= ((f - tStill + 2) / 2.2); return <g key={m}><Tx x={550} y={1084 - k * 38 - 0} t={m} size={27} a="start" col={hot ? C.goldHi : C.white} /><Tx x={632} y={1084 - k * 38} t="GYM" size={27} a="start" col={C.dim} /><Tx x={896} y={1084 - k * 38} t="−$15.00" size={28} a="end" mono={false} col={hot ? C.goldHi : C.white} /></g>; })}</g></g>
      </Svg>
      <Source text="Planet Fitness 10-K, FY2025 · statement is an example" at={4} y={1162} />
      {tReg < 0 && null}
    </AbsoluteFill>
  );
};

// ---------- S5 ten clubs: nine belong to owners, and 7% walks to head office ----------
const S5: React.FC<{tNine: number; tOwn: number; tThey: number; tPay: number; tPct: number; tDues: number}> = ({tNine, tOwn, tThey, tPay, tPct, tDues}) => {
  const f = useCurrentFrame(); const hq = prog(f, tThey - 8, 16); const w = prog(f, tPct - 6, 14);
  const pos = (i: number): [number, number] => [152 + (i % 5) * 176, 716 + Math.floor(i / 5) * 176];
  return (
    <AbsoluteFill>
      <Kicker text="WHO OWNS THE CLUBS" at={0} />
      <div style={{opacity: 1 - prog(f, tPct - 20, 12)}}><Big x={70} y={392} text="9 in 10" size={150} o={prog(f, tNine - 6, 10)} s={pulse(f, tNine + 12, 0.05)} /><Label x={610} y={420} w={330} text={'OWNED BY\nFRANCHISEES'} align="left" size={32} o={prog(f, tOwn - 8, 10)} /></div>
      <div style={{opacity: w}}><Big x={70} y={392} text="7%" size={170} s={pulse(f, tPct + 8, 0.06)} /><Label x={380} y={420} w={380} text={'OF THE DUES:\nTHE ROYALTY'} align="left" size={32} /></div>
      <Svg>
        {Array.from({length: 10}, (_, i) => { const [x, y] = pos(i); const mine = i === 9; const p = prog(f, -8 + i * 2, 12); const g = mine ? 0 : cl((f - tNine - i * 4) / 8); const col = g > 0.5 ? C.goldHi : C.white;
          return <g key={i} transform={`translate(${x} ${y - Math.sin(g * Math.PI) * 16}) scale(${0.6 + 0.4 * p})`} opacity={p} stroke={col} strokeWidth={5} fill={g > 0.5 ? GFILL : FILL} strokeLinejoin="round" strokeLinecap="round">
            <path d="M-70 0 L-70 -92 L70 -92 L70 0 Z" /><path d="M-78 -92 L78 -92 L70 -122 L-70 -122 Z" /><path d="M-18 0 L-18 -50 L18 -50 L18 0 M0 -50 L0 0" strokeWidth={4} />
            {[-46, 46].map((d) => <g key={d} transform={`translate(${d} -42)`} strokeWidth={4}><path d="M-14 0 L14 0 M-14 -10 L-14 10 M14 -10 L14 10" /></g>)}
            {g > 0.5 && <g transform={`translate(0 -72) rotate(${Math.sin(f / 8 + i) * 8})`} strokeWidth={4} fill="none"><circle cx={-12} r={8} /><path d="M-4 0 L22 0 M14 0 L14 8 M21 0 L21 7" /></g>}
            {mine && <Tx x={0} y={-66} t="COMPANY" size={19} col={C.white} ls={0} />}
          </g>; })}
        {/* head office */}
        <g opacity={hq} transform={`translate(0 ${(1 - hq) * 60})`}><path d="M250 1126 L250 1006 L760 1006 L760 1126" fill={FILL} stroke={C.white} strokeWidth={6} strokeLinejoin="round" /><path d="M226 1006 L505 946 L784 1006 Z" fill={FILL} stroke={C.white} strokeWidth={6} strokeLinejoin="round" /><Tx x={505} y={1082} t="PLANET FITNESS" size={38} mono={false} ls={2} /><path d="M210 1128 L800 1128" stroke={C.white} strokeWidth={6} /></g>
        {f > tPay - 6 && Array.from({length: 9}, (_, i) => { const [x, y] = pos(i); return [0, 1, 2].map((k) => { const t = (f - tPay + 6 - i * 3 - k * 30) / 30; if (t <= 0 || t >= 1) return null; const X = mix(x, 505 + (i % 5 - 2) * 34, t); const Y = mix(y - 20, 1000, t) - Math.sin(t * Math.PI) * 40; return <g key={`${i}${k}`} transform={`translate(${X} ${Y})`} opacity={Math.sin(t * Math.PI) ** 0.5}><circle r={17} fill="#6B5526" stroke={C.goldHi} strokeWidth={4} /><Tx x={0} y={7} t="$" size={20} mono={false} col={C.goldHi} ls={0} /></g>; }); })}
        {/* the 7% wedge, true to scale */}
        {w > 0 && <g transform={`translate(846 470)`} opacity={w}><circle r={74} fill={FILL} stroke={C.white} strokeWidth={5} /><Tx x={-12} y={26} t="$" size={70} mono={false} /><g transform={`translate(${(16 + Math.sin(f / 6) * 4) * w} ${-12 * w})`} filter={GLOW}><path d={`M0 0 L${74 * Math.cos(-0.62)} ${74 * Math.sin(-0.62)} A74 74 0 0 1 ${74 * Math.cos(-0.62 + 0.44)} ${74 * Math.sin(-0.62 + 0.44)} Z`} fill={C.goldHi} stroke={C.goldHi} strokeWidth={4} strokeLinejoin="round" /></g></g>}
      </Svg>
      <Source text="2,604 of 2,896 clubs, Dec 2025 · 7.0% for new deals · 10-K" at={4} y={1162} />
      {tDues < 0 && null}
    </AbsoluteFill>
  );
};

// ---------- S6 one giant treadmill whose belt carries treadmills: new in, aged, off the end ----------
const S6: React.FC<{tBuy: number; tMach: number; tThru: number; tThen: number; tRep: number; tFive: number; tNine: number}> = ({tBuy, tMach, tThru, tThen, tRep, tFive, tNine}) => {
  const f = useCurrentFrame(); const belt = f * 4.2; const sw = prog(f, tThen - 4, 12);
  const yr = f < tThen ? 0 : f < tFive ? mix(0, 5, (f - tThen) / (tFive - tThen)) : mix(5, 9, cl((f - tFive) / (tNine - tFive + 4)));
  const X0 = 78; const X1 = 800; const BY = 946;
  return (
    <AbsoluteFill>
      <Kicker text="THE EQUIPMENT RULE" at={0} />
      <div style={{opacity: 1 - sw}}><Label x={70} y={404} w={870} text={'MACHINES: BOUGHT THROUGH\nPLANET FITNESS'} align="left" size={46} color={C.white} ls={1} o={prog(f, tBuy - 10, 12)} /></div>
      <div style={{opacity: sw}}><Big x={70} y={392} text="5–9" size={160} s={pulse(f, tNine + 4, 0.05)} /><Label x={396} y={418} w={540} text={'YEARS, THEN\nREPLACE THEM'} align="left" size={36} /></div>
      <Svg>
        {/* the big machine */}
        <path d="M70 1122 L940 1122" stroke={C.line} strokeWidth={5} />
        <g stroke={C.white} strokeWidth={8} fill={FILL} strokeLinejoin="round" strokeLinecap="round"><path d={`M${X0 + 50} ${BY} L${X1 - 40} ${BY} A62 62 0 0 1 ${X1 - 40} ${BY + 124} L${X0 + 50} ${BY + 124} A62 62 0 0 1 ${X0 + 50} ${BY} Z`} /><path d={`M${X0 + 110} ${BY + 124} L${X0 + 90} 1118 M${X1 - 100} ${BY + 124} L${X1 - 80} 1118`} /></g>
        <path d={`M${X0 + 50} ${BY + 15} L${X1 - 40} ${BY + 15} A47 47 0 0 1 ${X1 - 40} ${BY + 109} L${X0 + 50} ${BY + 109} A47 47 0 0 1 ${X0 + 50} ${BY + 15} Z`} fill="none" stroke={C.gold} strokeWidth={6} strokeDasharray="34 22" strokeDashoffset={-belt} />
        {[X0 + 50, X1 - 40].map((x) => <g key={x} transform={`translate(${x} ${BY + 62}) rotate(${belt * 1.2})`}><circle r={32} fill={C.obsidian} stroke={C.white} strokeWidth={6} /><path d="M-22 0 L22 0 M0 -22 L0 22" stroke={C.white} strokeWidth={5} /></g>)}
        <path d={`M${X1 + 20} ${BY + 30} L858 660`} stroke={C.white} strokeWidth={20} strokeLinecap="round" />
        {/* riders */}
        {[0, 1, 2, 3, 4].map((i) => { const u = -60 + belt - i * 262 + 560; if (u < -160) return null; const x = X0 + u; const end = X1 - 70; const over = Math.max(0, x - end); const age = cl((x - 300) / 380); const drop = over * over * 0.011; const y = BY - 4 + drop; if (y > 1290) return null;
          const col = age < 0.35 ? C.goldHi : age < 0.8 ? C.white : GREY; return <Mill key={i} x={Math.min(x, end + 40)} y={y} s={0.82} col={col} fill={age < 0.35 ? GFILL : FILL} r={Math.min(80, over * 0.55)} belt={belt} glow={age < 0.35} dash={age >= 0.92} o={cl((u + 150) / 70) * (over > 0 ? cl(1 - (drop - 60) / 110) : 1)} />; })}
        {/* console with the year counter */}
        <g stroke={C.white} strokeWidth={7} fill={FILL} strokeLinejoin="round"><rect x={748} y={560} width={192} height={150} rx={16} /></g><rect x={764} y={576} width={160} height={118} rx={8} fill={C.obsidian} stroke={yr >= 5 ? C.goldHi : C.line} strokeWidth={4} />
        <Tx x={844} y={612} t="YEAR" size={26} col={C.gold} ls={4} /><Tx x={844} y={680} t={String(Math.floor(yr + 0.001))} size={70} mono={false} col={yr >= 5 ? C.goldHi : C.white} ls={0} />
      </Svg>
      <Label x={70} y={588} w={300} text="NEW" size={28} align="left" o={prog(f, tMach - 8, 10)} /><Label x={430} y={588} w={260} text="WORN" size={28} color={C.white} o={prog(f, tThru, 10)} />
      <Source text="10-K FY2025: “from us or our required vendors”" at={4} y={1162} />
      {tRep < 0 && null}
    </AbsoluteFill>
  );
};

// ---------- S7 31 treadmills at $10M each, then the revenue barbell ----------
const S7: React.FC<{t310: number; tMil: number; tAl: number; tQ: number; tRev: number}> = ({t310, tMil, tAl, tQ, tRev}) => {
  const f = useCurrentFrame(); const sq = prog(f, tAl - 12, 18); const bar = prog(f, tAl - 4, 20);
  const W = 800; const x0 = 105; const a = W * 0.412; const b = W * 0.353; const c = W * 0.234; const gx = x0 + a + b;
  return (
    <AbsoluteFill>
      <Kicker text="EQUIPMENT SALES, 2025" at={0} />
      <Big x={70} y={392} text="$310M" size={150} o={prog(f, t310 - 8, 10)} s={pulse(f, tMil, 0.025)} />
      <Label x={665} y={414} w={275} text={'FROM SELLING\nMACHINES'} align="left" size={29} o={prog(f, tMil - 14, 10) * (1 - sq)} /><Label x={665} y={404} w={275} text={'23% OF\nREVENUE'} align="left" size={40} color={C.goldHi} o={prog(f, tQ - 4, 10)} />
      <Svg>
        {Array.from({length: 31}, (_, i) => { const col = i % 7; const row = Math.floor(i / 7); const t0 = -4 + i * 2.5; const p = cl((f - t0) / 8); if (p <= 0) return null; const X = 140 + col * 122; const Y = 712 + row * 102; const gX = gx + 34 + (i % 4) * 41; const gY = 780 + Math.floor(i / 4) * 34;
          return <Mill key={i} x={mix(X, gX, sq)} y={mix(Y, gY, sq) - (1 - p) ** 2 * 90} s={mix(0.34, 0.11, sq)} col={C.goldHi} fill={GFILL} belt={f * 5} o={p} />; })}
        {bar > 0 && <g opacity={bar}>
          <path d="M68 880 L942 880" stroke={C.white} strokeWidth={18} strokeLinecap="round" />
          {[[x0, a, 'ITS OWN', 'CLUBS', '41%', 0], [x0 + a, b, 'FRANCHISE', 'FEES', '35%', 7]].map(([x, w, t1, t2, pc, d], i) => { const q = prog(f, tAl - 2 + Number(d), 16); const X = Number(x); const w2 = Number(w); return <g key={i} transform={`translate(${(1 - q) * -260} 0)`} opacity={q}><rect x={X + 5} y={740} width={w2 - 10} height={280} rx={18} fill={FILL} stroke={C.white} strokeWidth={6} /><Tx x={X + w2 / 2} y={862} t={String(pc)} size={76} mono={false} /><Tx x={X + w2 / 2} y={918} t={String(t1)} size={27} /><Tx x={X + w2 / 2} y={956} t={String(t2)} size={27} /></g>; })}
          <g filter={GLOW}><rect x={gx + 5} y={740 - 14 * Math.max(0, 1 - Math.abs(f - tQ - 4) / 10)} width={c - 10} height={280} rx={18} fill="rgba(42,36,23,0.55)" stroke={C.goldHi} strokeWidth={7} /></g>
          <Tx x={gx + c / 2} y={1078} t="MACHINES" size={30} col={C.goldHi} /><path d={`M${gx + c / 2} 1030 l0 14`} stroke={C.goldHi} strokeWidth={5} />
          {[82, 928].map((x) => <rect key={x} x={x - 12} y={846} width={24} height={68} rx={6} fill={C.obsidian} stroke={C.white} strokeWidth={5} />)}
          <path d={`M${x0} 1104 L${x0 + W * prog(f, tRev - 24, 40)} 1104`} stroke={C.gold} strokeWidth={4} />
        </g>}
      </Svg>
      <Label x={70} y={1098} w={870} text="1 TREADMILL = $10M" size={24} color={C.dim} ls={1} o={(1 - sq) * prog(f, 10, 10)} />
      <Source text="$310.1M of $1,324.1M · Planet Fitness 10-K, FY2025" at={4} y={1162} />
    </AbsoluteFill>
  );
};

// ---------- S8 an empty gym: seasons pass, the machine is swapped anyway ----------
const S8: React.FC<{tSkip: number; tYear: number; tThe: number; tStill: number; tRep: number; end: number}> = ({tSkip, tYear, tThe, tStill, tRep, end}) => {
  const f = useCurrentFrame(); const wm = prog(f, end - 46, 14); const out = prog(f, tThe + 2, 34); const inn = prog(f, tStill + 1, 36); const m = Math.min(11, Math.floor(cl((f + 2) / (tYear + 8)) * 12)); const day = (f / 13) % 1;
  return (
    <AbsoluteFill>
      <Kicker text="IF YOU NEVER SHOW UP" at={0} />
      <Svg>
        <path d="M70 1106 L940 1106" stroke={C.line} strokeWidth={6} /><path d="M70 1106 L70 440 L940 440 L940 1106" stroke={C.line} strokeWidth={5} fill="none" />
        {/* window: sun and moon race past */}
        <clipPath id="w8"><rect x={120} y={490} width={330} height={250} /></clipPath><rect x={120} y={490} width={330} height={250} fill="#0A1322" stroke={C.white} strokeWidth={6} />
        <g clipPath="url(#w8)">{[0, 1].map((k) => { const u = (f / 26 + k * 0.5) % 1; return <g key={k} transform={`translate(${90 + u * 390} ${690 - Math.sin(u * Math.PI) * 130})`}>{k ? <path d="M-6 -30 A30 30 0 1 0 24 14 A24 24 0 1 1 -6 -30 Z" fill={C.white} /> : <circle r={28} fill={C.gold} />}</g>; })}</g><path d="M285 490 L285 740 M120 615 L450 615" stroke={C.white} strokeWidth={5} />
        {/* wall calendar */}
        <g transform="translate(700 500)"><rect x={-110} y={0} width={320} height={232} rx={10} fill={FILL} stroke={C.white} strokeWidth={6} /><path d="M-110 58 L210 58" stroke={C.white} strokeWidth={5} /><Tx x={50} y={168} t={MON[m]} size={96} mono={false} ls={0} /><Tx x={50} y={42} t="YOUR VISITS" size={26} col={C.gold} ls={3} /><Tx x={50} y={214} t="0" size={34} col={C.dim} />{[-60, 160].map((x) => <path key={x} d={`M${x} -14 L${x} 14`} stroke={C.white} strokeWidth={7} strokeLinecap="round" />)}</g>
        {/* old machine leaves, new one arrives */}
        <clipPath id="r8"><rect x={72} y={420} width={866} height={720} /></clipPath>
        <g clipPath="url(#r8)">
          <g transform={`translate(${out * 780} 0)`}><Mill x={505} y={1086} s={1.22} col={mix(0, 1, out) > 0.01 ? GREY : C.white} fill={FILL} /><g stroke={C.dim} strokeWidth={3} fill="none" opacity={cl(f / 40)}><path d="M570 880 Q610 900 634 850 M560 896 Q614 930 644 830 M330 1014 Q350 1040 384 1016" /></g><path d="M320 1094 L690 1094" stroke={GREY} strokeWidth={10} opacity={out > 0 ? 1 : 0} />{[350, 660].map((x) => <circle key={x} cx={x} cy={1096} r={10} fill={C.obsidian} stroke={GREY} strokeWidth={4} opacity={out > 0 ? 1 : 0} />)}</g>
          {inn > 0 && <Mill x={mix(-240, 505, inn)} y={1086 - Math.abs(Math.sin(cl((f - tRep) / 14) * Math.PI)) * 8} s={1.22} col={C.goldHi} fill={GFILL} glow belt={f * 7} lit={0.5 + 0.5 * Math.sin(f / 4)} />}
        </g>
        {f < tThe && Array.from({length: 10}, (_, i) => { const u = ((f * 1.1 + i * 17) % 90) / 90; return <circle key={i} cx={360 + rnd(`q${i}`) * 300} cy={800 + u * 270} r={3} fill={C.dim} opacity={Math.sin(u * Math.PI)} />; })}
      </Svg>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1158, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm}}>CORPORATE BLUEPRINT</div>
      {tSkip + day < -99 && null}
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const PlanetFitnessMachines: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, w: string, n = 0) => WT(`L${i + 1}`, w, n) - cut[i];
  const scenes = [
    <S1 tMem={r(0, 'members')} tIf={r(0, 'if')} tOnce={r(0, 'once')} tEach={r(0, 'each')} tLess={r(0, 'less')} tThree={r(0, 'three')} />,
    <S2 tReally={r(1, 'really')} tMoney={r(1, 'money')} />,
    <S3 tLow={r(2, 'low')} t15={r(2, '$15')} tAg={r(2, 'against')} t69={r(2, '$69')} />,
    <S4 tSome={r(3, 'some')} tReg={r(3, 'regularly')} tStill={r(3, 'still')} />,
    <S5 tNine={r(4, 'nine')} tOwn={r(4, 'owners')} tThey={r(4, 'they')} tPay={r(4, 'pay')} tPct={r(4, '7%')} tDues={r(4, 'dues')} />,
    <S6 tBuy={r(5, 'buy')} tMach={r(5, 'machines')} tThru={r(5, 'through')} tThen={r(5, 'then')} tRep={r(5, 'replace')} tFive={r(5, 'five')} tNine={r(5, 'nine')} />,
    <S7 t310={r(6, '$310')} tMil={r(6, 'million')} tAl={r(6, 'almost')} tQ={r(6, 'quarter')} tRev={r(6, 'revenue')} />,
    <S8 tSkip={r(7, 'skip')} tYear={r(7, 'year')} tThe={r(7, 'the', 1)} tStill={r(7, 'still')} tRep={r(7, 'replaced')} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [840, 760, 800, 820, 780, 860, 880, 900];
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
      <Audio src={staticFile('cb/planet-fitness-machines/vo.wav')} />
      <Audio src={staticFile('sfx/px_ambient-electronic-background-explainer.mp3')} volume={music} />
      {[1, 2, 4, 6, 7].map((i) => <SFX key={i} at={cut[i] - 18} file="whoosh.wav" vol={0.05} />)}
      <SFX at={WT('L1', 'feet') + 14} file="stamp.wav" vol={0.05} />
      <SFX at={WT('L3', '$69') + 22} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L4', 'pay') + 14} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L5', 'dues') + 14} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L6', 'years') + 14} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L7', 'revenue') + 14} file="stamp.wav" vol={0.05} />
      <SFX at={WT('L8', 'replaced') + 14} file="shimmer.wav" vol={0.09} />
    </AbsoluteFill>
  );
};
