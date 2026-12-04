// Corporate Blueprint #007 — How Netflix really makes money: subscriptions + fixed-cost leverage (FY2020 → FY2025, 2026 forecast)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './netflix-money.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
const L = Object.fromEntries(vo.lines.map((l) => [l.id, {s: Math.round(l.start * FPS), e: Math.round(l.end * FPS)}]));
export const NETFLIX_FRAMES = Math.round(vo.total * FPS) + 15;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().startsWith(w.toLowerCase()));
  const x = xs[Math.min(nth, xs.length - 1)];
  return Math.round((x ? x.s : ln.start) * FPS);
};
const cl = (x: number) => Math.max(0, Math.min(1, x));
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

const Label: React.FC<{x: number; y: number; w?: number; text: string; o: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; font?: string; weight?: number; ls?: number}> = ({x, y, w = 300, text, o, color = C.gold, size = 24, align = 'center', font = MONO, weight = 500, ls = 4}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.3, whiteSpace: 'pre-line'}}>{text}</div>
);

// ---------- drawings (original, generic; no logos, no real UI) ----------
// Generic flat-screen TV with a playback scrubber and ad markers. f drives the scrubber.
const Tv: React.FC<{x: number; y: number; w: number; h: number; f: number; ad: number}> = ({x, y, w, h, f, ad}) => {
  const sx = x + 40, ex = x + w - 40, by = y + h - 46;
  const pos = ((f * 0.004) % 1);
  const marks = [0.22, 0.48, 0.74];
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <rect x={x} y={y} width={w} height={h} rx={18} stroke={C.white} strokeWidth={6} fill="rgba(12,23,38,0.9)" />
      <rect x={x + 18} y={y + 18} width={w - 36} height={h - 36} rx={8} stroke={C.line} strokeWidth={3} />
      {/* abstract scene: hills, moon, horizon */}
      <circle cx={x + w * 0.72} cy={y + h * 0.3} r={34} stroke={C.line} strokeWidth={3} />
      <path d={`M${x + 18} ${y + h * 0.66} Q${x + w * 0.25} ${y + h * 0.38} ${x + w * 0.45} ${y + h * 0.6} T${x + w - 18} ${y + h * 0.5}`} stroke={C.line} strokeWidth={4} />
      <path d={`M${x + w * 0.5 - 30} ${y + h * 0.4} L${x + w * 0.5 + 34} ${y + h * 0.48} L${x + w * 0.5 - 30} ${y + h * 0.56} Z`} stroke={C.white} strokeWidth={4} opacity={0.55} />
      {/* scrubber */}
      <line x1={sx} y1={by} x2={ex} y2={by} stroke={C.line} strokeWidth={6} />
      <line x1={sx} y1={by} x2={sx + (ex - sx) * pos} y2={by} stroke={C.white} strokeWidth={6} />
      {marks.map((m, i) => <rect key={i} x={sx + (ex - sx) * m - 6} y={by - 9} width={12} height={18} rx={3} fill={C.gold} opacity={0.5 + 0.5 * ad} />)}
      <circle cx={sx + (ex - sx) * pos} cy={by} r={11} fill={C.white} />
      {/* AD badge */}
      <rect x={x + w - 128} y={y + 36} width={86} height={44} rx={8} stroke={C.gold} strokeWidth={3} fill={`rgba(212,175,106,${0.12 + 0.25 * ad})`} />
      {/* stand */}
      <path d={`M${x + w / 2 - 70} ${y + h + 40} L${x + w / 2 + 70} ${y + h + 40} M${x + w / 2} ${y + h} L${x + w / 2} ${y + h + 40}`} stroke={C.white} strokeWidth={6} />
    </g>
  );
};

// A coin with a 5% wedge lifted out
const SplitCoin: React.FC<{cx: number; cy: number; r: number; lift: number; pulse: number}> = ({cx, cy, r, lift, pulse}) => {
  const a0 = -Math.PI / 2, a1 = a0 + 2 * Math.PI * 0.05;
  const mid = (a0 + a1) / 2; const dx = Math.cos(mid) * lift, dy = Math.sin(mid) * lift;
  const P = (a: number, rr = r) => `${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr}`;
  return (
    <g strokeLinejoin="round">
      <path d={`M${cx} ${cy} L${P(a1)} A${r} ${r} 0 1 1 ${P(a0)} Z`} fill="rgba(244,241,234,0.08)" stroke={C.white} strokeWidth={5} />
      <circle cx={cx} cy={cy} r={r - 18} fill="none" stroke={C.line} strokeWidth={3} />
      <g transform={`translate(${dx} ${dy})`} style={{filter: GLOW}}>
        <path d={`M${cx} ${cy} L${P(a0)} A${r} ${r} 0 0 1 ${P(a1)} Z`} fill={C.gold} stroke={C.goldHi} strokeWidth={4 + 3 * pulse} />
      </g>
    </g>
  );
};

// Generic house outline with a glowing screen window
const House: React.FC<{x: number; y: number; p: number; glow: number}> = ({x, y, p, glow}) => (
  <g fill="none" strokeLinejoin="round" strokeLinecap="round">
    <path d={`M${x} ${y + 60} L${x + 75} ${y} L${x + 150} ${y + 60} L${x + 150} ${y + 150} L${x} ${y + 150} Z`} stroke={C.white} strokeWidth={5} fill="rgba(12,23,38,0.85)" {...draw(p)} />
    <rect x={x + 35} y={y + 78} width={80} height={50} rx={5} stroke={C.gold} strokeWidth={3} fill={`rgba(212,175,106,${0.1 + 0.3 * glow})`} opacity={cl(p * 2 - 0.6)} />
  </g>
);

// Generic clapperboard
const Clapper: React.FC<{x: number; y: number; p: number; open: number}> = ({x, y, p, open}) => (
  <g fill="none" strokeLinejoin="round" strokeLinecap="round">
    <rect x={x} y={y + 70} width={300} height={200} rx={10} stroke={C.white} strokeWidth={6} fill="rgba(12,23,38,0.85)" {...draw(p)} />
    {[0, 1, 2].map((i) => <line key={i} x1={x + 24} y1={y + 130 + i * 44} x2={x + 276} y2={y + 130 + i * 44} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 0.8)} />)}
    <g transform={`rotate(${-18 * open} ${x} ${y + 70})`}>
      <rect x={x} y={y + 20} width={300} height={46} rx={6} stroke={C.white} strokeWidth={6} fill="rgba(12,23,38,0.95)" {...draw(p)} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${x + 20 + i * 58} ${y + 22} L${x + 50 + i * 58} ${y + 64}`} stroke={C.gold} strokeWidth={8} opacity={cl(p * 2 - 1)} />)}
    </g>
  </g>
);

// Small "screen" glyph with a play triangle
const Screen: React.FC<{cx: number; cy: number; w: number; o?: number; gold?: boolean}> = ({cx, cy, w, o = 1, gold = false}) => {
  const h = w * 0.62;
  return (
    <g opacity={o}>
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={w * 0.06} fill="rgba(12,23,38,0.9)" stroke={gold ? C.gold : C.white} strokeWidth={Math.max(2, w * 0.03)} />
      <path d={`M${cx - w * 0.1} ${cy - h * 0.2} L${cx + w * 0.14} ${cy} L${cx - w * 0.1} ${cy + h * 0.2} Z`} fill={gold ? C.gold : C.white} opacity={0.85} />
    </g>
  );
};

// Generic banknote outline split into a gold share
const Bill: React.FC<{x: number; y: number; w: number; h: number; p: number; share: number; id: string}> = ({x, y, w, h, p, share, id}) => (
  <g fill="none" strokeLinejoin="round" opacity={cl(p * 3)}>
    <defs><clipPath id={`bc${id}`}><rect x={x} y={y} width={w * share} height={h} rx={14} /></clipPath></defs>
    <rect x={x} y={y} width={w} height={h} rx={14} stroke={C.white} strokeWidth={5} fill="rgba(244,241,234,0.05)" {...draw(p)} />
    <rect x={x} y={y} width={w} height={h} rx={14} fill="rgba(212,175,106,0.55)" clipPath={`url(#bc${id})`} opacity={cl(p * 2 - 0.8)} />
    <rect x={x + 16} y={y + 16} width={w - 32} height={h - 32} rx={8} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 0.6)} />
    <ellipse cx={x + w / 2} cy={y + h / 2} rx={h * 0.32} ry={h * 0.36} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 0.6)} />
    <line x1={x + w * share} y1={y - 10} x2={x + w * share} y2={y + h + 10} stroke={C.goldHi} strokeWidth={4} opacity={cl(p * 2 - 1)} />
  </g>
);

// ---------- scenes ----------
const S1: React.FC<{tAds: number; tFive: number}> = ({tAds, tFive}) => {
  const f = useCurrentFrame();
  const ad = Math.max(prog(f, tAds - 4, 8) * (1 - prog(f, tAds + 30, 20)), 0.3 + 0.2 * Math.sin(f / 9));
  const pulse = prog(f, tFive - 3, 6) * (1 - prog(f, tFive + 12, 14));
  const lift = 18 + 22 * prog(f, tFive - 3, 10);
  return (
    <AbsoluteFill>
      <Kicker text="HOW NETFLIX MAKES MONEY" at={-20} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Tv x={200} y={410} w={610} h={340} f={f + 40} ad={ad} />
        <SplitCoin cx={505} cy={985} r={118} lift={lift} pulse={pulse} />
      </svg>
      <Label x={694} y={457} w={86} text="AD" o={1} color={C.gold} size={26} ls={2} />
      <Label x={70} y={905} w={260} align="left" font={SANS} weight={800} size={112 + 14 * pulse} ls={0} color={C.goldHi} text="5¢" o={1} />
      <Label x={70} y={1045} w={260} align="left" size={22} text={'ADS · 2026\nFORECAST'} o={1} />
      <Label x={640} y={925} w={280} align="right" font={SANS} weight={700} size={78} ls={0} color={C.white} text="95¢" o={1} />
      <Label x={640} y={1025} w={280} align="right" size={22} color={C.dim} text={'EVERYTHING\nELSE'} o={1} />
      <Source text="Netflix Q3 2026 letter, 20 Oct 2026: ad revenue ~$2.7B of $51.1B 2026 forecast (≈5%)" at={-20} y={1150} />
    </AbsoluteFill>
  );
};

const S2: React.FC<{tSubs: number; tMonthly: number; tYou: number}> = ({tSubs, tMonthly, tYou}) => {
  const f = useCurrentFrame();
  const hx = [95, 300, 505, 710];
  const fill = 0.08 + 0.87 * prog(f, 0, tYou + 20);
  const TX = 170, TY = 720, TW = 670, TH = 330;
  const month = Math.min(12, 1 + Math.floor(Math.max(0, f - tMonthly) / 6));
  return (
    <AbsoluteFill>
      <Kicker text="WHERE THE OTHER 95¢ COMES FROM" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {hx.map((x, i) => <House key={i} x={x} y={430} p={prog(f, i * 3, 16)} glow={0.5 + 0.5 * Math.sin(f / 8 + i)} />)}
        {hx.map((x, i) => {
          const cx = x + 75; const tx = TX + 120 + i * 145;
          return <g key={i}>
            <path d={`M${cx} 585 C${cx} 650 ${tx} 650 ${tx} ${TY}`} stroke={C.line} strokeWidth={3} fill="none" strokeDasharray="8 10" opacity={prog(f, 6 + i * 3, 12)} />
            {[0, 1, 2].map((k) => {
              const q = ((f + i * 9 + k * 15) % 45) / 45;
              const xx = cx + (tx - cx) * q, yy = 585 + (TY - 585) * q;
              return f > 10 ? <circle key={k} cx={xx} cy={yy} r={11} fill={C.gold} stroke={C.goldHi} strokeWidth={2} opacity={0.9} /> : null;
            })}
          </g>;
        })}
        {/* tank */}
        <defs><clipPath id="tank"><rect x={TX} y={TY} width={TW} height={TH} rx={24} /></clipPath></defs>
        <rect x={TX} y={TY + TH * (1 - fill)} width={TW} height={TH * fill} fill="rgba(212,175,106,0.45)" clipPath="url(#tank)" />
        <path d={`M${TX} ${TY + TH * (1 - fill)} ${Array.from({length: 13}, (_, i) => `L${TX + i * TW / 12} ${TY + TH * (1 - fill) + 6 * Math.sin(f / 6 + i)}`).join(' ')}`} stroke={C.goldHi} strokeWidth={3} fill="none" clipPath="url(#tank)" />
        <rect x={TX} y={TY} width={TW} height={TH} rx={24} stroke={C.white} strokeWidth={5} fill="none" {...draw(prog(f, 0, 18))} />
      </svg>
      <Label x={TX} y={TY + 60} w={TW} font={SANS} weight={800} size={50} ls={0} color={C.white} text="SUBSCRIPTIONS" o={prog(f, tSubs - 4, 10)} />
      <Label x={TX} y={TY + 140} w={TW} font={SANS} weight={800} size={96} ls={0} color={C.goldHi} text={`≈${Math.round(fill * 100)}%`} o={prog(f, tSubs - 4, 10)} />
      <Label x={TX} y={TY + 262} w={TW} size={22} color={C.white} text={`MEMBERSHIP FEES · MONTH ${month}`} o={prog(f, tMonthly - 4, 10)} />
      <Source text="Netflix 10-K: revenue = monthly membership fees + advertising. Share ≈ 100% − ads." at={0} y={1150} />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tOne: number; tMillion: number}> = ({tOne, tMillion}) => {
  const f = useCurrentFrame();
  const open = 0.5 + 0.5 * Math.sin(f / 7);
  const cnt = f < tOne ? 0 : f < tMillion ? 1 + (300e6 - 1) * Math.pow(prog(f, tOne + 4, tMillion - tOne + 6), 3) : 300e6;
  const dotsOn = Math.max(f >= tOne ? 1 : 0, Math.round(80 * prog(f, tOne + 4, tMillion - tOne + 6)));
  const same = prog(f, tMillion + 2, 10);
  return (
    <AbsoluteFill>
      <Kicker text="THE TRICK · FIXED COST" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Clapper x={90} y={470} p={prog(f, 0, 18)} open={open} />
        {/* price tag hanging from the clapper */}
        <path d="M240 740 L240 800" stroke={C.gold} strokeWidth={3} opacity={prog(f, 10, 10)} />
        <rect x={120} y={800} width={240} height={130} rx={14} stroke={C.gold} strokeWidth={4} fill="rgba(12,23,38,0.9)" opacity={prog(f, 10, 10)} />
        {Array.from({length: 80}, (_, i) => {
          const c = i % 10, r = Math.floor(i / 10);
          const on = i < dotsOn;
          return <circle key={i} cx={540 + c * 40} cy={640 + r * 40} r={on ? 11 : 5} fill={on ? C.white : 'none'} stroke={on ? 'none' : C.line} strokeWidth={2} opacity={on ? 0.9 : 0.6} />;
        })}
      </svg>
      <Label x={120} y={820} w={240} size={20} color={C.dim} text="COST TO MAKE" o={prog(f, 10, 10)} />
      <Label x={120} y={856} w={240} font={SANS} weight={800} size={46} ls={0} color={C.goldHi} text="SAME" o={prog(f, 10, 10)} />
      <Label x={520} y={470} w={420} align="left" size={22} color={C.dim} text="VIEWERS" o={prog(f, 4, 10)} />
      <Label x={520} y={505} w={420} align="left" font={SANS} weight={800} size={cnt > 9.99e6 ? 54 : 72} ls={0} color={C.white} text={fmt(cnt)} o={prog(f, 4, 10)} />
      <Label x={520} y={970} w={420} align="left" size={20} color={C.dim} text="EACH DOT = MORE VIEWERS (ILLUSTRATIVE)" o={prog(f, tOne, 10)} />
      <div style={{position: 'absolute', left: 120, top: 1040, width: 820, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 40, color: C.gold, opacity: same, transform: `scale(${1 + 0.15 * (1 - same)})`}}>1 viewer or 300 million: same cost</div>
    </AbsoluteFill>
  );
};

const S4: React.FC<{tMore: number; tSame: number}> = ({tMore, tSame}) => {
  const f = useCurrentFrame();
  const CX = 505, CY = 735;
  const rings = [{r: 150, n: 10}, {r: 215, n: 16}, {r: 280, n: 22}];
  const grow = prog(f, Math.max(0, tMore - 20), 70);
  let k = 0; const total = 48;
  const costW = 600 * (1 - 0.75 * grow);
  return (
    <AbsoluteFill>
      <Kicker text="SAME SHOWS · MORE MEMBERS" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {rings.map((rg, ri) => <circle key={ri} cx={CX} cy={CY} r={rg.r} fill="none" stroke={C.line} strokeWidth={2} strokeDasharray="4 10" opacity={prog(f, ri * 4, 14)} />)}
        {rings.map((rg) => Array.from({length: rg.n}, (_, i) => {
          const idx = k++;
          const a = (i / rg.n) * Math.PI * 2 + rg.r * 0.01 + f * 0.003;
          const on = prog(f, 4 + (idx / total) * Math.max(30, tSame + 10), 8);
          const x = CX + Math.cos(a) * rg.r, y = CY + Math.sin(a) * rg.r;
          return <g key={`${rg.r}-${i}`} opacity={on}>
            <line x1={CX} y1={CY} x2={CX + (x - CX) * on} y2={CY + (y - CY) * on} stroke={C.gold} strokeWidth={1.5} opacity={0.35} />
            <circle cx={x} cy={y - 8} r={9} fill={C.white} />
            <path d={`M${x - 14} ${y + 16} Q${x} ${y - 2} ${x + 14} ${y + 16}`} stroke={C.white} strokeWidth={4} fill="none" />
          </g>;
        }))}
        <g style={{filter: GLOW}}><Screen cx={CX} cy={CY} w={190} gold /></g>
        <rect x={240} y={1085} width={600} height={18} rx={9} fill="none" stroke={C.line} strokeWidth={2} />
        <rect x={240} y={1085} width={costW} height={18} rx={9} fill={C.gold} />
      </svg>
      <Label x={200} y={1040} w={700} align="left" size={20} color={C.white} text="COST PER MEMBER ↓ · ILLUSTRATIVE" o={prog(f, 6, 10)} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{t25: number; t43: number; tL6: number; t45: number; tGrew: number; tSlower: number; t36: number}> = ({t25, t43, tL6, t45, tGrew, tSlower, t36}) => {
  const f = useCurrentFrame();
  const BX = 155, BW = 700, BH = 230;
  const s1 = 0.432 * prog(f, t43 - 14, 16);
  const p2 = prog(f, tL6 - 6, 18);
  const s2 = interpolate(prog(f, t36 - 18, 20), [0, 1], [0.432, 0.363]);
  const c2 = Math.round(s2 * 100);
  const rev1 = 25.0 * prog(f, 0, Math.max(10, t25 + 6));
  const rev2 = 25.0 + 20.2 * prog(f, t45 - 16, 20);
  return (
    <AbsoluteFill>
      <Kicker text="CONTENT COSTS PER $1 OF REVENUE" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Bill x={BX} y={470} w={BW} h={BH} p={prog(f, 0, 18)} share={s1} id="a" />
        <Bill x={BX} y={790} w={BW} h={BH} p={p2} share={s2} id="b" />
      </svg>
      <Label x={BX} y={425} w={BW} align="left" size={24} color={C.white} text={`2020 · REVENUE $${rev1.toFixed(1)}B`} o={prog(f, 0, 10)} />
      <Label x={BX + 20} y={520} w={300} align="left" font={SANS} weight={800} size={92} ls={0} color={C.goldHi} text={`${Math.round(s1 * 100)}¢`} o={prog(f, t43 - 14, 8)} />
      <Label x={BX + 24} y={630} w={300} align="left" size={20} color={C.obsidian} text="CONTENT" o={prog(f, t43, 8)} />
      <Label x={BX} y={745} w={BW} align="left" size={24} color={C.white} text={`2025 · REVENUE $${rev2.toFixed(1)}B`} o={p2} />
      <Label x={BX + 20} y={840} w={300} align="left" font={SANS} weight={800} size={92} ls={0} color={C.goldHi} text={`${c2}¢`} o={prog(f, tL6 + 10, 10)} />
      <Label x={BX + 24} y={950} w={300} align="left" size={20} color={C.obsidian} text="CONTENT" o={prog(f, tL6 + 14, 8)} />
      <Label x={BX} y={1036} w={340} align="left" font={SANS} weight={700} size={30} ls={0} color={C.white} text="Revenue ×1.8" o={prog(f, tGrew - 30, 10)} />
      <Label x={BX + 360} y={1036} w={340} align="right" font={SANS} weight={700} size={30} ls={0} color={C.gold} text="Content costs ×1.5" o={prog(f, tSlower - 6, 10)} />
      <Source text="Netflix Q4 2020 & Q4 2025 letters: content amortization $10.8B / $25.0B (2020), $16.4B / $45.2B (2025)" at={6} y={1150} />
    </AbsoluteFill>
  );
};

const S6: React.FC<{t18: number; t30: number; t31: number}> = ({t18, t30, t31}) => {
  const f = useCurrentFrame();
  const BASE = 1050, K = 16.5;
  const cols = [
    {x: 150, v: 18.3, lab: '2020', t: t18, fc: false},
    {x: 405, v: 29.5, lab: '2025', t: t30, fc: false},
    {x: 660, v: 31.5, lab: '2026F', t: t31, fc: true},
  ];
  return (
    <AbsoluteFill>
      <Kicker text="THE GAP = OPERATING MARGIN" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs><pattern id="hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1={0} y1={0} x2={0} y2={14} stroke={C.gold} strokeWidth={5} /></pattern></defs>
        <line x1={110} y1={BASE} x2={900} y2={BASE} stroke={C.white} strokeWidth={4} {...draw(prog(f, 0, 14))} />
        {[10, 20, 30].map((g) => <g key={g}>
          <line x1={110} y1={BASE - g * K} x2={900} y2={BASE - g * K} stroke={C.line} strokeWidth={2} strokeDasharray="6 10" opacity={prog(f, 4, 12)} />
        </g>)}
        {cols.map((c, i) => {
          const g = i === 0 ? prog(f, 0, c.t + 4) : prog(f, c.t - 10, 18);
          const h = c.v * K * g;
          return <rect key={i} x={c.x} y={BASE - h} width={180} height={h} rx={6} fill={c.fc ? 'url(#hatch)' : 'rgba(212,175,106,0.75)'} stroke={C.goldHi} strokeWidth={3} strokeDasharray={c.fc ? '10 8' : undefined} opacity={g > 0.01 ? 1 : 0} style={i === 2 ? {filter: GLOW} : undefined} />;
        })}
        {/* brackets above the first column at scene start: revenue minus content costs */}
        <path d="M150 980 L150 960 L330 960 L330 980" stroke={C.white} strokeWidth={3} fill="none" opacity={1 - prog(f, t18 - 12, 10)} />
      </svg>
      <Label x={110} y={400} w={790} align="left" size={22} color={C.white} text={'REVENUE − COSTS = OPERATING PROFIT\nAS A SHARE OF REVENUE'} o={prog(f, 0, 12)} />
      {[10, 20, 30].map((g) => <Label key={g} x={850} y={BASE - g * K - 30} w={90} align="right" size={18} color={C.dim} text={`${g}%`} o={prog(f, 4, 12)} />)}
      {cols.map((c, i) => {
        const g = i === 0 ? prog(f, 0, c.t + 4) : prog(f, c.t - 10, 18);
        return <React.Fragment key={i}>
          <Label x={c.x - 20} y={BASE - c.v * K * g - 78} w={220} font={SANS} weight={800} size={i === 2 ? 60 : 54} ls={0} color={i === 0 ? C.white : C.goldHi} text={`${(c.v * g).toFixed(1)}%`} o={g} />
          <Label x={c.x - 20} y={BASE + 16} w={220} size={24} color={c.fc ? C.gold : C.white} text={c.lab} o={prog(f, 2, 10)} />
        </React.Fragment>;
      })}
      <Source text="Netflix letters: FY2020 18.3%, FY2025 29.5%; 2026 forecast 31.5% (20 Oct 2026). F = forecast" at={6} y={1150} />
    </AbsoluteFill>
  );
};

const S7: React.FC<{tShows: number; tSame: number; t325: number; end: number}> = ({tShows, tSame, t325, end}) => {
  const f = useCurrentFrame();
  const strike = prog(f, tShows + 4, 10);
  const same = prog(f, tSame - 4, 12);
  const out = prog(f, end - 32, 12);
  const SC = {x: 505, y: 560};
  const cols = 7, rows = 5;
  const cnt = 325 * prog(f, t325 - 6, 24);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <g style={{filter: GLOW}}><Screen cx={SC.x} cy={SC.y} w={230} gold /></g>
          {Array.from({length: cols * rows}, (_, i) => {
            const c = i % cols, r = Math.floor(i / cols);
            const tx = 150 + c * 118, ty = 760 + r * 70;
            const d = Math.hypot(c - 3, r) ;
            const q = prog(f, tSame - 6 + d * 5, 14);
            const x = SC.x + (tx - SC.x) * q, y = SC.y + (ty - SC.y) * q;
            return <Screen key={i} cx={x} cy={y} w={90} o={q} />;
          })}
          <line x1={285} y1={437} x2={285 + 440 * strike} y2={437} stroke={C.gold} strokeWidth={6} />
        </svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 400, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 52, color: C.white, opacity: prog(f, 0, 10) * (1 - 0.5 * strike)}}>SELLING SHOWS</div>
        <Label x={COL.left} y={660} w={COL.right - COL.left} font={SANS} weight={800} size={40} ls={0} color={C.goldHi} text="THE SAME SHOWS, AGAIN AND AGAIN" o={same} />
        <Label x={COL.left} y={1100} w={COL.right - COL.left} font={SANS} weight={800} size={64} ls={0} color={C.goldHi} text={`${Math.round(cnt)}M+`} o={prog(f, t325 - 6, 10)} />
        <Label x={COL.left} y={1180} w={COL.right - COL.left} size={22} color={C.white} text="PAID MEMBERSHIPS · Q4 2025 (NETFLIX)" o={prog(f, t325, 10)} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <g style={{filter: GLOW}}><Screen cx={505} cy={700} w={260} gold /></g>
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

export const NetflixMoney: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => L[id].s - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tAds={WT('L1', 'ads', 1)} tFive={WT('L1', '5')} />,
    <S2 tSubs={r(1, WT('L2', 'subscriptions'))} tMonthly={r(1, WT('L2', 'monthly'))} tYou={r(1, WT('L2', 'you'))} />,
    <S3 tOne={r(2, WT('L3', 'one'))} tMillion={r(2, WT('L3', 'million'))} />,
    <S4 tMore={r(3, WT('L4', 'more'))} tSame={r(3, WT('L4', 'same'))} />,
    <S5 t25={r(4, WT('L5', '$25'))} t43={r(4, WT('L5', '43'))} tL6={r(4, L.L6.s)} t45={r(4, WT('L6', '$45'))} tGrew={r(4, WT('L6', 'grew'))} tSlower={r(4, WT('L6', 'slower'))} t36={r(4, WT('L6', '36'))} />,
    <S6 t18={r(5, WT('L7', '18'))} t30={r(5, WT('L7', '30'))} t31={r(5, WT('L7', '31'))} />,
    <S7 tShows={r(6, WT('L8', 'shows'))} tSame={r(6, WT('L8', 'same'))} t325={r(6, WT('L8', '325'))} end={durationInFrames - cut[6]} />,
  ];
  const glowY = [760, 820, 760, 735, 760, 800, 700];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.11 - 0.03 * speech(fr));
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
      <Audio src={staticFile('cb/netflix-money/vo.wav')} />
      <Audio src={staticFile('sfx/px_the-epic-dramatic-movie-score-short.mp3')} volume={music} />
      {cut.slice(1, 7).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={WT('L1', '5')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L3', 'million')} file="stamp.wav" vol={0.16} />
      <SFX at={WT('L6', '36')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L7', '31')} file="shimmer.wav" vol={0.18} />
      <SFX at={WT('L8', 'same')} file="shimmer.wav" vol={0.16} />
    </AbsoluteFill>
  );
};
