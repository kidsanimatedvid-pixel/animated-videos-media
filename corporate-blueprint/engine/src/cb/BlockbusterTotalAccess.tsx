// Corporate Blueprint #008 — Blockbuster nearly won: Total Access (2006–07), the pull-back, bankruptcy (2010)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './blockbuster-total-access.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
const L = Object.fromEntries(vo.lines.map((l) => [l.id, {s: Math.round(l.start * FPS), e: Math.round(l.end * FPS)}]));
export const BLOCKBUSTER_FRAMES = Math.round(vo.total * FPS) + 15;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().startsWith(w.toLowerCase()));
  const x = xs[Math.min(nth, xs.length - 1)];
  return Math.round((x ? x.s : ln.start) * FPS);
};
const cl = (x: number) => Math.max(0, Math.min(1, x));
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const DIM = 'rgba(244,241,234,0.6)';

const Label: React.FC<{x: number; y: number; w?: number; text: string; o: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; font?: string; weight?: number; ls?: number}> = ({x, y, w = 300, text, o, color = C.gold, size = 24, align = 'center', font = MONO, weight = 500, ls = 4}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.3, whiteSpace: 'pre-line'}}>{text}</div>
);

// ---------- drawings (original, generic; no logos) ----------
// Mail envelope (DVD-by-mail sleeve) with a disc peeking out
const Envelope: React.FC<{x: number; y: number; w: number; p?: number; disc?: number; gold?: boolean}> = ({x, y, w, p = 1, disc = 0.3, gold = false}) => {
  const h = w * 0.58; const col = gold ? C.gold : C.white;
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <circle cx={x + w * 0.5} cy={y - h * 0.32 * disc + h * 0.3} r={h * 0.36} stroke={C.goldHi} strokeWidth={Math.max(2, w * 0.02)} fill="rgba(212,175,106,0.18)" opacity={cl(p * 2 - 0.8)} />
      <circle cx={x + w * 0.5} cy={y - h * 0.32 * disc + h * 0.3} r={h * 0.08} stroke={C.goldHi} strokeWidth={2} opacity={cl(p * 2 - 0.8)} />
      <rect x={x} y={y} width={w} height={h} rx={w * 0.04} stroke={col} strokeWidth={Math.max(3, w * 0.025)} fill="rgba(12,23,38,0.95)" {...draw(p)} />
      <path d={`M${x} ${y} L${x + w / 2} ${y + h * 0.55} L${x + w} ${y}`} stroke={col} strokeWidth={Math.max(2, w * 0.02)} opacity={cl(p * 2 - 1)} />
    </g>
  );
};

// Generic video-store facade: awning, sign band, glass doors, optional roll-down shutter (0..1)
const Store: React.FC<{x: number; y: number; w: number; p?: number; shutter?: number; glow?: number}> = ({x, y, w, p = 1, shutter = 0, glow = 0.4}) => {
  const h = w * 0.78;
  const sy = y + h * 0.34, sh = h * 0.66;
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <rect x={x} y={y} width={w} height={h} rx={6} stroke={C.white} strokeWidth={5} fill="rgba(12,23,38,0.9)" {...draw(p)} />
      <rect x={x + w * 0.06} y={y + h * 0.07} width={w * 0.88} height={h * 0.16} rx={4} stroke={C.gold} strokeWidth={4} fill={`rgba(212,175,106,${0.12 + 0.2 * glow})`} opacity={cl(p * 2 - 0.6)} />
      {Array.from({length: 8}, (_, i) => <path key={i} d={`M${x + i * w / 8} ${y + h * 0.27} l${w / 16} ${h * 0.06} l${w / 16} ${-h * 0.06}`} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 0.8)} />)}
      <rect x={x + w * 0.1} y={sy + h * 0.04} width={w * 0.36} height={sh - h * 0.06} stroke={C.line} strokeWidth={3} fill={`rgba(243,223,169,${0.05 + 0.12 * glow})`} opacity={cl(p * 2 - 0.8)} />
      <rect x={x + w * 0.54} y={sy + h * 0.04} width={w * 0.36} height={sh - h * 0.06} stroke={C.line} strokeWidth={3} fill={`rgba(243,223,169,${0.05 + 0.12 * glow})`} opacity={cl(p * 2 - 0.8)} />
      {/* shelves seen through the glass */}
      {[0, 1, 2].map((r) => <line key={r} x1={x + w * 0.12} y1={sy + h * (0.16 + r * 0.14)} x2={x + w * 0.44} y2={sy + h * (0.16 + r * 0.14)} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 1)} />)}
      {shutter > 0 && <g>
        <rect x={x + w * 0.04} y={sy} width={w * 0.92} height={sh * shutter} fill="rgba(19,35,58,0.97)" stroke={C.white} strokeWidth={3} />
        {Array.from({length: Math.floor(14 * shutter)}, (_, i) => <line key={i} x1={x + w * 0.04} y1={sy + (i + 1) * sh / 14} x2={x + w * 0.96} y2={sy + (i + 1) * sh / 14} stroke={C.line} strokeWidth={2} />)}
      </g>}
    </g>
  );
};

// Generic house
const House: React.FC<{x: number; y: number; s: number; p?: number}> = ({x, y, s, p = 1}) => (
  <g fill="none" strokeLinejoin="round" strokeLinecap="round">
    <path d={`M${x} ${y + 60 * s} L${x + 80 * s} ${y} L${x + 160 * s} ${y + 60 * s} L${x + 160 * s} ${y + 150 * s} L${x} ${y + 150 * s} Z`} stroke={C.white} strokeWidth={5} fill="rgba(12,23,38,0.9)" {...draw(p)} />
    <rect x={x + 58 * s} y={y + 92 * s} width={44 * s} height={58 * s} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 1)} />
  </g>
);

// DVD disc
const Disc: React.FC<{cx: number; cy: number; r: number; o?: number; spin?: number}> = ({cx, cy, r, o = 1, spin = 0}) => (
  <g opacity={o} transform={`rotate(${spin} ${cx} ${cy})`}>
    <circle cx={cx} cy={cy} r={r} fill="rgba(212,175,106,0.22)" stroke={C.goldHi} strokeWidth={4} />
    <circle cx={cx} cy={cy} r={r * 0.62} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.6} />
    <circle cx={cx} cy={cy} r={r * 0.2} fill={C.obsidian} stroke={C.goldHi} strokeWidth={3} />
    <path d={`M${cx + r * 0.3} ${cy - r * 0.7} A${r * 0.78} ${r * 0.78} 0 0 1 ${cx + r * 0.75} ${cy - r * 0.2}`} stroke={C.goldHi} strokeWidth={3} fill="none" opacity={0.7} />
  </g>
);

// Member figure
const Person: React.FC<{x: number; y: number; s?: number; o?: number; col?: string}> = ({x, y, s = 1, o = 1, col = C.white}) => (
  <g opacity={o}>
    <circle cx={x} cy={y - 10 * s} r={9 * s} fill={col} />
    <path d={`M${x - 15 * s} ${y + 16 * s} Q${x} ${y - 4 * s} ${x + 15 * s} ${y + 16 * s}`} stroke={col} strokeWidth={4 * s} fill="none" strokeLinecap="round" />
  </g>
);

// ---------- scenes ----------
// S1 · hook: two counters, members leaving one side and joining the other (frame 0 fully drawn)
const S1: React.FC<{tLosing: number; tGaining: number}> = ({tLosing, tGaining}) => {
  const f = useCurrentFrame();
  const pl = prog(f, tLosing - 4, 10), pg = prog(f, tGaining - 4, 10);
  const nfx = 6.797 - 0.055 * prog(f, tLosing - 6, 26);
  const bb = 3.0 + 0.6 * prog(f, tGaining - 10, 26);
  return (
    <AbsoluteFill>
      <Kicker text="2007 · THE RENTAL WAR" at={-20} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Envelope x={110} y={470} w={280} disc={0.4 + 0.15 * Math.sin(f / 10)} />
        <g style={{filter: GLOW}}><Store x={600} y={430} w={300} glow={0.4 + 0.4 * pg} /></g>
        <line x1={505} y1={430} x2={505} y2={1080} stroke={C.line} strokeWidth={2} strokeDasharray="6 10" />
        {/* members drifting away from the left (fading out) */}
        {Array.from({length: 9}, (_, i) => {
          const q = ((f * (0.6 + 0.4 * pl) + i * 23) % 90) / 90;
          return <Person key={`l${i}`} x={110 + (i % 3) * 110 + 20 * Math.sin(i)} y={790 + Math.floor(i / 3) * 70 + q * 90} s={0.9} o={(1 - q) * 0.85} />;
        })}
        {/* members arriving on the right (gold) */}
        {Array.from({length: 9}, (_, i) => {
          const q = ((f * (0.6 + 0.4 * pg) + i * 29) % 90) / 90;
          return <Person key={`r${i}`} x={630 + (i % 3) * 110 + 20 * Math.cos(i)} y={960 + Math.floor(i / 3) * 70 - q * 90} s={0.9} o={Math.min(q * 3, 1) * (1 - Math.max(0, q - 0.85) * 6)} col={C.goldHi} />;
        })}
      </svg>
      <Label x={70} y={392} w={400} align="left" size={22} color={C.white} text="NETFLIX · BY MAIL" o={1} />
      <Label x={70} y={660} w={420} align="left" font={SANS} weight={800} size={76 + 8 * pl} ls={0} color={C.white} text={`${nfx.toFixed(2)}M ▼`} o={1} />
      <Label x={520} y={392} w={400} align="right" size={22} color={C.gold} text="BLOCKBUSTER ONLINE" o={1} />
      <Label x={510} y={700} w={400} align="right" font={SANS} weight={800} size={76 + 8 * pg} ls={0} color={C.goldHi} text={`${bb.toFixed(1)}M ▲`} o={1} />
      <Label x={70} y={1085} w={870} size={20} color={DIM} text="SUBSCRIBERS · SPRING 2007 · FIGURES = ILLUSTRATIVE" o={1} />
      <Source text="Netflix 10-Q Q2 2007: 6,797K → 6,742K · Blockbuster 10-Qs 2007: 3.0M (1 Apr) → ~3.6M (1 Jul)" at={-20} y={1150} />
    </AbsoluteFill>
  );
};

// S2 · the mechanism loop: mail → home → store → free movie
const S2: React.FC<{tTotal: number; tMail: number; tReturn: number; tStore: number; tFree: number}> = ({tTotal, tMail, tReturn, tStore, tFree}) => {
  const f = useCurrentFrame();
  const W = {x: 120, y: 520}; const H = {x: 700, y: 520}; const S = {x: 505, y: 890};
  const leg1 = prog(f, tMail - 16, 22); // warehouse → house
  const leg2 = prog(f, tReturn - 2, 26); // house → store
  const free = prog(f, tFree - 4, 12);
  const pathA = `M${W.x + 110} ${W.y + 50} C 360 420, 600 420, ${H.x} ${H.y + 50}`;
  const pathB = `M${H.x + 80} ${H.y + 150} C 820 800, 720 900, ${S.x + 150} ${S.y + 20}`;
  const bez = (t: number, a: number[], b: number[], c: number[], d: number[]) => [0, 1].map((k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]);
  const e1 = bez(leg1, [W.x + 110, W.y + 50], [360, 420], [600, 420], [H.x, H.y + 50]);
  const e2 = bez(leg2, [H.x + 80, H.y + 150], [820, 800], [720, 900], [S.x + 150, S.y + 20]);
  const envPos = leg2 > 0 ? e2 : e1;
  const titleP = prog(f, tTotal - 6, 12);
  return (
    <AbsoluteFill>
      <Kicker text="THE WEAPON · LAUNCHED NOV 2006" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* warehouse */}
        <g fill="none" strokeLinejoin="round">
          <path d={`M${W.x} ${W.y + 150} L${W.x} ${W.y + 50} L${W.x + 55} ${W.y + 20} L${W.x + 110} ${W.y + 50} L${W.x + 110} ${W.y + 150} Z`} stroke={C.white} strokeWidth={5} fill="rgba(12,23,38,0.9)" {...draw(prog(f, 0, 16))} />
          <rect x={W.x + 30} y={W.y + 95} width={50} height={55} stroke={C.line} strokeWidth={3} />
        </g>
        <House x={H.x} y={H.y} s={1} p={prog(f, 4, 16)} />
        <g style={{filter: GLOW}}><Store x={S.x - 150} y={S.y} w={300} p={prog(f, 8, 18)} glow={0.3 + 0.7 * free} /></g>
        <path d={pathA} stroke={C.line} strokeWidth={3} strokeDasharray="8 10" fill="none" opacity={prog(f, 6, 12)} />
        <path d={pathB} stroke={C.gold} strokeWidth={3} strokeDasharray="8 10" fill="none" opacity={prog(f, tReturn - 10, 12)} />
        <g transform={`translate(${envPos[0] - 45} ${envPos[1] - 26}) rotate(${-8 + 16 * Math.sin(f / 12)} 45 26)`}><Envelope x={0} y={0} w={90} disc={0.2} gold={leg2 > 0} /></g>
        {/* free movie pops out of the door */}
        <g transform={`translate(0 ${-120 * free})`}><Disc cx={S.x} cy={S.y + 200} r={62 * free + 0.01} o={free} spin={f * 3} /></g>
      </svg>
      <Label x={W.x - 40} y={W.y + 160} w={190} size={18} color={DIM} text="WAREHOUSE" o={prog(f, 6, 10)} />
      <Label x={H.x - 15} y={H.y + 160} w={190} size={18} color={DIM} text="YOU" o={prog(f, 8, 10)} />
      <Label x={COL.left} y={430} w={COL.right - COL.left} font={SANS} weight={800} size={58} ls={0} color={C.goldHi} text="TOTAL ACCESS" o={titleP} />
      <Label x={560} y={760} w={380} align="right" size={20} color={C.gold} text={'RETURN BY MAIL\nOR IN A STORE'} o={prog(f, tStore - 6, 10)} />
      <Label x={80} y={S.y + 70} w={250} align="left" font={SANS} weight={800} size={42} ls={0} color={C.goldHi} text={'+1 FREE\nRENTAL'} o={free} />
      <Source text="Blockbuster 10-K FY2006 (filed 1 Mar 2007): Total Access introduced 1 Nov 2006" at={tReturn} y={1150} />
    </AbsoluteFill>
  );
};

// S3 · growth bars (Blockbuster) + Netflix dip and price cut
const S3: React.FC<{tDoubled: number; t36: number; tL5: number; t674: number; tCut: number}> = ({tDoubled, t36, tL5, t674, tCut}) => {
  const f = useCurrentFrame();
  const BASE = 800, K = 85;
  const bars = [
    {lab: 'DEC 06', v: 2.2, t: 0},
    {lab: 'APR 07', v: 3.0, t: 14},
    {lab: 'JUL 07', v: 3.6, t: t36 - 14},
  ];
  const stamp = prog(f, tDoubled - 2, 8);
  const nx = prog(f, tL5 - 8, 16);
  const dip = prog(f, t674 - 10, 16);
  const cut = prog(f, tCut - 2, 10);
  const pts = [[150, 0], [430, 0], [700, dip]].map(([x, d]) => [x, 980 + 40 * (d as number)]);
  return (
    <AbsoluteFill>
      <Kicker text="BLOCKBUSTER ONLINE MEMBERS" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={110} y1={BASE} x2={700} y2={BASE} stroke={C.white} strokeWidth={4} {...draw(prog(f, 0, 12))} />
        {bars.map((b, i) => {
          const g = i === 0 ? prog(f, 0, 16) : i === 1 ? prog(f, 14, Math.max(20, tDoubled - 14)) : prog(f, b.t, 18);
          return <rect key={i} x={140 + i * 190} y={BASE - b.v * K * g} width={130} height={b.v * K * g} rx={6} fill={i === 2 ? 'rgba(212,175,106,0.85)' : 'rgba(212,175,106,0.5)'} stroke={C.goldHi} strokeWidth={3} style={i === 2 ? {filter: GLOW} : undefined} />;
        })}
        {/* Netflix line */}
        <g opacity={nx}>
          <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.white} strokeWidth={5} strokeLinejoin="round" />
          {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={C.white} />)}
          {/* price tag with a cut line */}
          <g transform={`translate(760 930) rotate(${-10 + 6 * cut})`}>
            <path d="M0 0 L120 0 L150 35 L120 70 L0 70 Z" fill="rgba(12,23,38,0.95)" stroke={C.white} strokeWidth={4} />
            <circle cx={125} cy={35} r={7} fill="none" stroke={C.white} strokeWidth={3} />
            <line x1={-10} y1={60} x2={-10 + 170 * cut} y2={10} stroke={C.gold} strokeWidth={6} strokeLinecap="round" />
          </g>
        </g>
      </svg>
      {bars.map((b, i) => {
        const g = i === 0 ? prog(f, 0, 16) : i === 1 ? prog(f, 14, Math.max(20, tDoubled - 14)) : prog(f, b.t, 18);
        return <React.Fragment key={i}>
          <Label x={120 + i * 190} y={BASE - b.v * K * g - 62} w={170} font={SANS} weight={800} size={i === 2 ? 50 : 40} ls={0} color={i === 2 ? C.goldHi : C.white} text={`${b.v.toFixed(1)}M`} o={cl(g * 2 - 1)} />
          <Label x={120 + i * 190} y={BASE + 12} w={170} size={20} color={C.white} text={b.lab} o={prog(f, 2, 10)} />
        </React.Fragment>;
      })}
      <div style={{position: 'absolute', left: 700, top: 520, width: 230, padding: '10px 0', border: `4px solid ${C.gold}`, borderRadius: 10, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 32, color: C.goldHi, opacity: stamp, transform: `rotate(-8deg) scale(${1 + 0.4 * (1 - stamp)})`}}>×2 IN 6<br />MONTHS</div>
      <Label x={110} y={890} w={560} align="left" size={20} color={C.white} text="NETFLIX SUBSCRIBERS · 2007" o={nx} />
      <Label x={110} y={1040} w={600} align="left" font={SANS} weight={800} size={44} ls={0} color={C.white} text={`6.80M → ${(6.797 - 0.055 * dip).toFixed(2)}M`} o={nx} />
      <Label x={730} y={1030} w={210} size={20} color={C.gold} text="PRICES CUT" o={cut} />
      <Source text="Blockbuster 10-Qs Q1/Q2 2007 (DEC 06 = 10-K FY2006) · Netflix 10-Q Q2 2007 (filed Aug 2007)" at={4} y={1150} />
    </AbsoluteFill>
  );
};

// S4 · the cost: every swap adds discs to the shelf; margin gauge falls
const S4: React.FC<{tSwap: number; tDiscs: number; tMargin: number; t8: number}> = ({tSwap, tDiscs, tMargin, t8}) => {
  const f = useCurrentFrame();
  const n = Math.round(30 * prog(f, 0, Math.max(30, t8 - 10)));
  const g = prog(f, tMargin - 10, 30);
  const ang = -60 + 0 * g; // needle angle placeholder (rotated below)
  const needle = interpolate(g, [0, 1], [-20, -70]);
  const swapFlash = prog(f, tSwap - 4, 8) * (1 - prog(f, tSwap + 14, 10));
  return (
    <AbsoluteFill>
      <Kicker text="THE COST OF EVERY FREE SWAP" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* shelf unit */}
        <rect x={110} y={430} width={420} height={560} rx={8} fill="rgba(12,23,38,0.85)" stroke={C.white} strokeWidth={5} {...draw(prog(f, 0, 16))} />
        {[0, 1, 2, 3].map((r) => <line key={r} x1={110} y1={560 + r * 130} x2={530} y2={560 + r * 130} stroke={C.line} strokeWidth={4} />)}
        {Array.from({length: n}, (_, i) => {
          const r = Math.floor(i / 6) % 4, c = i % 6, layer = Math.floor(i / 24);
          const born = prog(f, (i / 30) * Math.max(30, t8 - 10), 6);
          return <rect key={i} x={130 + c * 66 + layer * 10} y={455 + r * 130 + (1 - born) * -40 + layer * -8} width={48} height={96} rx={4} fill={i % 5 === 0 ? 'rgba(212,175,106,0.6)' : 'rgba(244,241,234,0.12)'} stroke={i % 5 === 0 ? C.goldHi : C.white} strokeWidth={2.5} opacity={born} />;
        })}
        {/* swap arrows around a disc */}
        <g transform="translate(730 560)" opacity={prog(f, tSwap - 6, 10)}>
          <Disc cx={0} cy={0} r={60} spin={f * 2} />
          <path d="M-100 -40 A110 110 0 0 1 90 -60" stroke={C.gold} strokeWidth={5} fill="none" />
          <path d="M80 -78 L96 -56 L70 -50" stroke={C.gold} strokeWidth={5} fill="none" />
          <path d="M100 40 A110 110 0 0 1 -90 60" stroke={C.white} strokeWidth={5} fill="none" />
          <circle cx={0} cy={0} r={90 + 30 * swapFlash} stroke={C.goldHi} strokeWidth={3} fill="none" opacity={swapFlash} />
        </g>
        {/* margin gauge */}
        <g transform="translate(730 960)" opacity={prog(f, tMargin - 14, 10)}>
          <path d="M-150 0 A150 150 0 0 1 150 0" stroke={C.line} strokeWidth={14} fill="none" />
          <path d="M-150 0 A150 150 0 0 1 150 0" stroke={C.gold} strokeWidth={14} fill="none" {...draw(interpolate(g, [0, 1], [0.6, 0.3]))} />
          <line x1={0} y1={0} x2={0} y2={-130} stroke={C.white} strokeWidth={6} strokeLinecap="round" transform={`rotate(${needle + ang * 0})`} />
          <circle cx={0} cy={0} r={12} fill={C.white} />
        </g>
      </svg>
      <Label x={580} y={690} w={300} size={20} color={C.white} text={'RETURNED IN STORE\n= FREE RENTAL'} o={prog(f, tSwap, 10)} />
      <Label x={110} y={1000} w={420} size={20} color={C.white} text="MORE COPIES NEEDED" o={prog(f, tDiscs - 6, 10)} />
      <Label x={580} y={760} w={300} size={20} color={C.gold} text="RENTAL MARGIN" o={prog(f, tMargin - 6, 10)} />
      <Label x={560} y={985} w={340} font={SANS} weight={800} size={62} ls={0} color={C.goldHi} text={`−${(7.8 * prog(f, tMargin - 6, t8 - tMargin + 8)).toFixed(1)} pts`} o={prog(f, tMargin - 6, 10)} />
      <Source text="Blockbuster 10-Q Q2 2007: rental margin −780 bp vs Q2 2006, driven mainly by Total Access in-store exchanges" at={tMargin - 10} y={1150} />
    </AbsoluteFill>
  );
};

// S5 · a new CEO: an empty chair turns, the calendar flips to July 2007
const S5: React.FC<{tJuly: number; tNew: number}> = ({tJuly, tNew}) => {
  const f = useCurrentFrame();
  const turn = prog(f, tNew - 6, 20);
  const sx = Math.cos(turn * Math.PI);
  const page = prog(f, tJuly - 6, 12);
  return (
    <AbsoluteFill>
      <Kicker text="JULY 2007 · CHANGE AT THE TOP" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* calendar */}
        <g transform="translate(110 450)">
          <rect x={0} y={0} width={260} height={280} rx={14} fill="rgba(12,23,38,0.9)" stroke={C.white} strokeWidth={5} {...draw(prog(f, 0, 14))} />
          <rect x={0} y={0} width={260} height={70} rx={14} fill={`rgba(212,175,106,${0.2 + 0.4 * page})`} />
          {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={22 + c * 46} y={100 + r * 42} width={30} height={26} rx={4} fill={r === 0 && c === 0 ? C.gold : 'none'} stroke={C.line} strokeWidth={2} opacity={page} />))}
          <path d={`M0 70 Q130 ${70 + 160 * (1 - page)} 260 70`} stroke={C.white} strokeWidth={3} fill="none" opacity={1 - page} />
        </g>
        {/* office chair (generic), turning */}
        <g transform={`translate(640 700)`}>
          <g transform={`scale(${0.35 + 0.65 * Math.abs(sx)} 1)`}>
            <rect x={-110} y={-260} width={220} height={250} rx={40} fill="rgba(12,23,38,0.95)" stroke={sx > 0 ? C.white : C.gold} strokeWidth={6} />
            <rect x={-130} y={-20} width={260} height={50} rx={18} fill="rgba(12,23,38,0.95)" stroke={C.white} strokeWidth={6} />
          </g>
          <line x1={0} y1={30} x2={0} y2={150} stroke={C.white} strokeWidth={8} />
          {[-1, -0.4, 0.4, 1].map((k, i) => <g key={i}><line x1={0} y1={150} x2={120 * k} y2={200} stroke={C.white} strokeWidth={6} /><circle cx={120 * k} cy={205} r={10} fill={C.white} /></g>)}
        </g>
        {/* nameplate */}
        <g transform="translate(470 960)" opacity={prog(f, tNew - 10, 10)}>
          <rect x={0} y={0} width={340} height={70} rx={8} fill="rgba(212,175,106,0.25)" stroke={C.gold} strokeWidth={4} />
        </g>
      </svg>
      <Label x={110} y={462} w={260} font={SANS} weight={800} size={36} ls={2} color={C.white} text={page > 0.5 ? 'JUL 2007' : 'JUN 2007'} o={1} />
      <Label x={470} y={975} w={340} size={28} color={C.goldHi} text="NEW CEO" o={prog(f, tNew - 10, 10)} />
      <Source text="Blockbuster 10-K FY2007: new Chairman & CEO since July 2007; predecessor listed as former CEO" at={tJuly} y={1150} />
    </AbsoluteFill>
  );
};

// S6 · the pull-back: three levers flip; costliest members walk out of the loop
const S6: React.FC<{tRaised: number; tCut: number; tPlayed: number; tMany: number; tLeft: number}> = ({tRaised, tCut, tPlayed, tMany, tLeft}) => {
  const f = useCurrentFrame();
  const levers = [
    {lab: 'PRICE', t: tRaised, dir: 1, txt: '↑'},
    {lab: 'ADS', t: tCut, dir: -1, txt: '↓'},
    {lab: 'IN-STORE PUSH', t: tPlayed, dir: -1, txt: '↓'},
  ];
  const leave = prog(f, tMany - 6, (tLeft - tMany) + 30);
  return (
    <AbsoluteFill>
      <Kicker text="THE PULL-BACK · 2007" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {levers.map((lv, i) => {
          const x = 180 + i * 290; const q = prog(f, lv.t - 6, 12);
          const a = lv.dir * (-35 + 70 * q) * (lv.dir > 0 ? 1 : -1);
          const ang = lv.dir > 0 ? 35 - 70 * q : -35 + 70 * q;
          return <g key={i} opacity={prog(f, i * 3, 10)}>
            <rect x={x - 70} y={560} width={140} height={200} rx={16} fill="rgba(12,23,38,0.9)" stroke={C.white} strokeWidth={4} />
            <line x1={x - 40} y1={590} x2={x + 40} y2={590} stroke={C.line} strokeWidth={3} />
            <g transform={`rotate(${ang + a * 0} ${x} 700)`}>
              <line x1={x} y1={700} x2={x} y2={500} stroke={q > 0.5 ? C.gold : C.white} strokeWidth={10} strokeLinecap="round" />
              <circle cx={x} cy={500} r={26} fill={q > 0.5 ? C.gold : C.white} />
            </g>
            <circle cx={x} cy={700} r={16} fill={C.obsidian} stroke={C.white} strokeWidth={4} />
          </g>;
        })}
        {/* members leaving */}
        {Array.from({length: 16}, (_, i) => {
          const c = i % 8, r = Math.floor(i / 8);
          const go = i % 2 === 0 ? leave : 0;
          const dx = (c < 4 ? -1 : 1) * 260 * go;
          return <Person key={i} x={170 + c * 100 + dx} y={920 + r * 80} s={1.1} o={1 - go} col={i % 2 === 0 ? C.goldHi : C.white} />;
        })}
      </svg>
      {levers.map((lv, i) => <React.Fragment key={i}>
        <Label x={180 + i * 290 - 135} y={775} w={270} size={20} color={C.white} text={lv.lab} o={prog(f, i * 3, 10)} />
        <Label x={180 + i * 290 - 60} y={600} w={120} font={SANS} weight={800} size={64} ls={0} color={C.goldHi} text={lv.txt} o={prog(f, lv.t, 10)} />
      </React.Fragment>)}
      <Label x={COL.left} y={1080} w={COL.right - COL.left} size={20} color={C.gold} text="COSTLIEST MEMBERS LEFT OR PAID MORE" o={prog(f, tMany, 10)} />
      <Source text="Blockbuster 10-K FY2007: Total Access price rise (27 Dec 2007), ad spend reduced, in-store promotion minimized" at={tRaised} y={1150} />
    </AbsoluteFill>
  );
};

// S7 · bankruptcy: the shutter comes down
const S7: React.FC<{tSep: number; tFiled: number}> = ({tSep, tFiled}) => {
  const f = useCurrentFrame();
  const sh = prog(f, 0, Math.max(30, tFiled + 10));
  const stamp = prog(f, tFiled - 2, 8);
  return (
    <AbsoluteFill>
      <Kicker text="23 SEPTEMBER 2010" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Store x={205} y={440} w={600} p={1} shutter={sh} glow={0.5 * (1 - sh)} />
      </svg>
      <div style={{position: 'absolute', left: 230, top: 760, width: 550, padding: '14px 0', border: `6px solid ${C.gold}`, borderRadius: 12, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 58, color: C.goldHi, opacity: stamp, transform: `rotate(-7deg) scale(${1 + 0.5 * (1 - stamp)})`, background: 'rgba(7,9,13,0.6)'}}>CHAPTER 11</div>
      <Label x={COL.left} y={1060} w={COL.right - COL.left} size={22} color={C.white} text={'BANKRUPTCY FILING · ~$1B DEBT'} o={prog(f, tSep, 10)} />
      <Source text="Bloomberg, Law360, 23 Sep 2010: Blockbuster files Chapter 11 (prepackaged plan to cut ~$1B of debt)" at={tSep} y={1150} />
    </AbsoluteFill>
  );
};

// S8 · payoff: myth vs record; the giant's arm punches, then pulls back
const S8: React.FC<{tSleeping: number; tFilings: number; tWoke: number; tPunch: number; tPulled: number; end: number}> = ({tSleeping, tFilings, tWoke, tPunch, tPulled, end}) => {
  const f = useCurrentFrame();
  const strike = prog(f, tFilings - 6, 10);
  const ext = prog(f, tPunch - 8, 8) * (1 - prog(f, tPulled, 18));
  const hit = prog(f, tPunch, 4) * (1 - prog(f, tPunch + 8, 12));
  const wake = prog(f, tWoke - 6, 12);
  const out = prog(f, end - 32, 12);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {/* the giant: a store with eyes (closed → open) */}
          <g transform="translate(80 640) scale(1.25)">
            <Store x={0} y={0} w={300} glow={wake} />
            <path d={`M70 -30 Q100 ${-30 + 14 * (1 - wake)} 130 -30`} stroke={C.goldHi} strokeWidth={5} fill="none" />
            <path d={`M170 -30 Q200 ${-30 + 14 * (1 - wake)} 230 -30`} stroke={C.goldHi} strokeWidth={5} fill="none" />
            {wake > 0.5 && <><circle cx={100} cy={-34} r={8} fill={C.goldHi} /><circle cx={200} cy={-34} r={8} fill={C.goldHi} /></>}
          </g>
          {/* arm + fist */}
          <g style={{filter: GLOW}}>
            <rect x={455} y={800} width={20 + 230 * ext} height={34} rx={17} fill={C.gold} />
            <rect x={465 + 230 * ext} y={770} width={80} height={96} rx={26} fill={C.goldHi} />
          </g>
          {/* envelope target */}
          <g transform={`translate(${745 + 30 * hit} ${770}) rotate(${12 * hit} 70 40)`}><Envelope x={0} y={0} w={150} disc={0.3} /></g>
          {hit > 0.05 && [0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={742} y1={810} x2={742 - 60 * Math.cos(i) * hit} y2={810 - 60 * Math.sin(i * 1.3) * hit} stroke={C.goldHi} strokeWidth={4} />)}
        </svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 420, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 44, color: C.white, opacity: prog(f, tSleeping - 10, 10) * (1 - 0.5 * strike)}}>MYTH: A SLEEPING GIANT</div>
        <div style={{position: 'absolute', left: 175, top: 448, width: 730 * strike, height: 5, background: C.gold}} />
        <Label x={COL.left} y={500} w={COL.right - COL.left} font={SANS} weight={800} size={40} ls={0} color={C.goldHi} text="THE FILINGS: IT FOUGHT BACK" o={prog(f, tFilings, 10)} />
        <Label x={COL.left} y={1000} w={COL.right - COL.left} size={22} color={C.white} text={'WOKE UP · LANDED A PUNCH · PULLED IT BACK'} o={prog(f, tWoke, 10)} />
        <Label x={COL.left} y={1060} w={COL.right - COL.left} size={18} color={DIM} text="INTERPRETATION OF THE 2006–07 FILINGS" o={prog(f, tFilings, 10)} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <g style={{filter: GLOW}}><Disc cx={505} cy={700} r={110} spin={f * 2} /></g>
        </svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 880, textAlign: 'center', fontFamily: MONO, fontSize: 26, letterSpacing: 10, color: C.gold}}>CORPORATE BLUEPRINT</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const BlockbusterTotalAccess: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L4', 'L6', 'L7', 'L8', 'L9', 'L10'];
  const cut = [0, ...ids.map((id) => L[id].s - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tLosing={WT('L1', 'losing')} tGaining={WT('L1', 'gaining')} />,
    <S2 tTotal={r(1, WT('L2', 'total'))} tMail={r(1, WT('L3', 'mail'))} tReturn={r(1, WT('L3', 'return'))} tStore={r(1, WT('L3', 'store'))} tFree={r(1, WT('L3', 'free'))} />,
    <S3 tDoubled={r(2, WT('L4', 'doubled'))} t36={r(2, WT('L4', '3.6'))} tL5={r(2, L.L5.s)} t674={r(2, WT('L5', '6.74'))} tCut={r(2, WT('L5', 'cut'))} />,
    <S4 tSwap={r(3, WT('L6', 'swap'))} tDiscs={r(3, WT('L6', 'discs'))} tMargin={r(3, WT('L6', 'margin'))} t8={r(3, WT('L6', '8'))} />,
    <S5 tJuly={r(4, WT('L7', 'july'))} tNew={r(4, WT('L7', 'new'))} />,
    <S6 tRaised={r(5, WT('L8', 'raised'))} tCut={r(5, WT('L8', 'cut'))} tPlayed={r(5, WT('L8', 'played'))} tMany={r(5, WT('L8', 'many'))} tLeft={r(5, WT('L8', 'left'))} />,
    <S7 tSep={r(6, WT('L9', 'september'))} tFiled={r(6, WT('L9', 'filed'))} />,
    <S8 tSleeping={r(7, WT('L10', 'sleeping'))} tFilings={r(7, WT('L10', 'filings'))} tWoke={r(7, WT('L10', 'woke'))} tPunch={r(7, WT('L10', 'punch'))} tPulled={r(7, WT('L10', 'pulled'))} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [700, 800, 700, 760, 700, 700, 760, 760];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.10 - 0.035 * speech(fr));
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + 10, 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.1}px) scale(${1 + (f - cut[i]) * 0.0002})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/blockbuster-total-access/vo.wav')} />
      <Audio src={staticFile('sfx/px_history-documentary.mp3')} volume={music} />
      {cut.slice(1, 8).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={WT('L3', 'free')} file="shimmer.wav" vol={0.16} />
      <SFX at={WT('L4', 'doubled')} file="stamp.wav" vol={0.16} />
      <SFX at={WT('L6', '8')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L9', 'filed')} file="stamp.wav" vol={0.18} />
      <SFX at={WT('L10', 'punch')} file="stamp.wav" vol={0.12} />
    </AbsoluteFill>
  );
};
