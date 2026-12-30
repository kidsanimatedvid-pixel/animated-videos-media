// Corporate Blueprint #033 — Uber: six years of operating losses, then a $5.6B operating profit
// Sources: Uber 10-K filings via SEC XBRL companyfacts (CIK 1543151): loss from operations 2017 −4,080; 2018 −3,033; 2019 −8,596;
//  2020 −4,863; 2021 −3,834; 2022 −1,832 (US$M; sum −26,238, our arithmetic); income from operations 2023 1,110; 2024 2,799; 2025 5,565.
//  Revenue 2022 31,877 → 2025 52,017 (+20,140); total costs and expenses 2022 33,709 → 2025 46,452 (+12,743) (differences ours).
//  Uber Q4/FY2022 release (8 Feb 2023): trips 7,642M (2022). Uber Q4/FY2025 release (4 Feb 2026): trips 13,567M (2025).
//  NPR, 7 Dec 2020: Uber sold its self-driving unit (ATG) to Aurora; earlier in 2020 it sold its scooter and e-bike division.
//  AP via CBS News, 7 Feb 2024: first annual profit since going public; built up food delivery during the pandemic.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './uber-profit-turnaround.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog} from './kit';

const FPS = 30;
export const UBER_FRAMES = Math.round((vo.lines[vo.lines.length - 1].end + 1.0) * FPS);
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
// generic side-view sedan, centre-bottom at (x,y), ~220 x 90 at s=1
const Car: React.FC<{x: number; y: number; s?: number; p?: number; col?: string; f: number; flip?: boolean; lit?: boolean}> = ({x, y, s = 1, p = 1, col = C.white, f, flip = false, lit = false}) => {
  const spin = (f * 9) % 360;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} stroke={col} strokeWidth={5 / s} strokeLinejoin="round" strokeLinecap="round" fill="none">
      <path d="M-110 -28 L-104 -52 Q-98 -60 -84 -62 L-52 -64 L-24 -92 Q-16 -98 0 -98 L46 -98 Q60 -98 70 -88 L94 -62 L104 -60 Q114 -56 112 -44 L110 -28 Z" fill={lit ? GFILL : FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
      <path d="M-40 -64 L-18 -88 L14 -88 L14 -64 Z M24 -64 L24 -88 L50 -88 Q58 -88 64 -80 L76 -64 Z" strokeWidth={3.5 / s} opacity={p} />
      {[-62, 62].map((wx) => <g key={wx} transform={`translate(${wx} -26) rotate(${spin})`} opacity={p}>
        <circle r={24} fill={C.navy} /><circle r={9} /><path d="M0 -24 L0 24 M-24 0 L24 0" strokeWidth={2.5 / s} />
      </g>)}
      <circle cx={104} cy={-48} r={5} fill={lit ? C.goldHi : 'none'} opacity={p} />
    </g>
  );
};
// map pin, tip at (x,y)
const Pin: React.FC<{x: number; y: number; s?: number; col?: string; o?: number; fill?: string; mark?: string}> = ({x, y, s = 1, col = C.gold, o = 1, fill = GFILL, mark}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M0 0 C-14 -26 -46 -52 -46 -86 A46 46 0 0 1 46 -86 C46 -52 14 -26 0 0 Z" fill={fill} stroke={col} strokeWidth={5 / s} strokeLinejoin="round" />
    {mark ? <Tx x={0} y={-66} t={mark} size={58} col={C.goldHi} mono={false} /> : <circle cx={0} cy={-86} r={14} fill="none" stroke={col} strokeWidth={4 / s} />}
  </g>
);
// self-driving test car: car + roof sensor dome with sweep
const Sensor: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={C.white} strokeWidth={4 / s} fill="none">
    <rect x={-18} y={-128} width={36} height={22} rx={6} fill={FILL} />
    <path d="M-26 -128 A26 20 0 0 1 26 -128 Z" fill={FILL} />
    {[0, 1, 2].map((k) => { const t = ((f / 36 + k / 3) % 1); const r = 30 + t * 70; return <path key={k} d={`M${r * 0.8} ${-138 - r * 0.5} A${r} ${r} 0 0 1 ${r * 0.95} ${-138 + r * 0.2}`} opacity={1 - t} strokeWidth={3 / s} />; })}
  </g>
);
// kick scooter, ground at (x,y)
const Scooter: React.FC<{x: number; y: number; s?: number; col?: string}> = ({x, y, s = 1, col = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={5 / s} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <circle cx={-60} cy={-20} r={20} fill={C.navy} /><circle cx={60} cy={-20} r={20} fill={C.navy} />
    <path d="M-60 -20 L-40 -34 L44 -34 L60 -20 M44 -34 L64 -170 M44 -170 L86 -170" />
  </g>
);
// phone with app tiles
const Phone: React.FC<{x: number; y: number; s?: number; p?: number; f: number; bag: number}> = ({x, y, s = 1, p = 1, f, bag}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={C.white} strokeWidth={5 / s} strokeLinejoin="round" fill="none">
    <rect x={-150} y={-290} width={300} height={580} rx={40} fill={FILL} {...draw(p)} />
    <rect x={-126} y={-250} width={252} height={480} rx={14} fill={C.navy} opacity={p} />
    <path d="M-30 262 L30 262" strokeLinecap="round" opacity={p} />
    {/* map strip */}
    <g opacity={p}>
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M-120 ${-220 + k * 34} L120 ${-200 + k * 30}`} stroke={C.line} strokeWidth={3 / s} />)}
      <path d="M-90 -100 C-40 -170 40 -110 90 -190" stroke={C.gold} strokeWidth={4 / s} strokeDasharray="10 8" strokeDashoffset={-f * 1.5} />
    </g>
    {/* tile 1: ride */}
    <g opacity={p}>
      <rect x={-110} y={-40} width={220} height={110} rx={16} fill={GFILL} stroke={C.gold} />
      <Car x={-40} y={42} s={0.42} f={f} col={C.goldHi} lit />
      <Tx x={60} y={22} t="RIDE" size={24} col={C.goldHi} ls={3} />
    </g>
    {/* tile 2: delivery bag arrives */}
    <g opacity={bag} transform={`translate(0 ${(1 - bag) * 60})`}>
      <rect x={-110} y={92} width={220} height={110} rx={16} fill={GFILL} stroke={C.gold} />
      <path d="M-74 182 L-70 122 L-14 122 L-10 182 Z M-58 122 Q-42 98 -26 122" stroke={C.goldHi} strokeWidth={4 / s} />
      <Tx x={50} y={156} t="FOOD" size={24} col={C.goldHi} ls={3} />
    </g>
  </g>
);
const Stamp: React.FC<{x: number; y: number; t: string; p: number; rot?: number; w?: number}> = ({x, y, t, p, rot = -8, w = 300}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 + (1 - p) * 0.6})`} opacity={p}>
    <rect x={-w / 2} y={-34} width={w} height={68} rx={8} fill="none" stroke={C.goldHi} strokeWidth={5} />
    <Tx x={0} y={11} t={t} size={30} col={C.goldHi} ls={5} />
  </g>
);

// ---------- the road chart (S1 + S2): the road is the zero line ----------
const LOSS = [-4.08, -3.033, -8.596, -4.863, -3.834, -1.832];
const GAIN = [1.11, 2.799, 5.565];
const ROAD_Y = 800; const UNIT = 34; const X0 = 100; const STEP = 92; const BW = 70;
const Road: React.FC<{f: number; lossP: (k: number) => number; gainP: (k: number) => number; carX: number; carY: number; dimLoss?: number; yearsO?: number}> = ({f, lossP, gainP, carX, carY, dimLoss = 0, yearsO = 1}) => (
  <>
    {/* loss pits under the road */}
    {LOSS.map((v, k) => { const p = lossP(k); const h = -v * UNIT * p; const x = X0 + k * STEP; return <g key={k} opacity={1 - dimLoss * 0.55}>
      <rect x={x} y={ROAD_Y} width={BW} height={h} fill={FILL} stroke={C.white} strokeWidth={4} />
      {Array.from({length: Math.floor(h / 28)}, (_, j) => <path key={j} d={`M${x + 8} ${ROAD_Y + 18 + j * 28} L${x + BW - 8} ${ROAD_Y + 10 + j * 28}`} stroke={C.line} strokeWidth={3} />)}
      <Tx x={x + BW / 2} y={ROAD_Y + h + 32} t={`${(-v).toFixed(1)}`} size={20} col={C.dim} o={p} />
      <Tx x={x + BW / 2} y={ROAD_Y - 14} t={`'${17 + k}`} size={20} col={C.dim} o={yearsO * p} />
    </g>; })}
    {/* profit pillars above the road */}
    {GAIN.map((v, k) => { const p = gainP(k); const h = v * UNIT * p; const x = X0 + (6 + k) * STEP; return <g key={k}>
      <rect x={x} y={ROAD_Y - h} width={BW} height={h} fill={GFILL} stroke={C.goldHi} strokeWidth={4} style={k === 2 && p > 0.9 ? {filter: GLOW} : undefined} />
      <Tx x={x + BW / 2} y={ROAD_Y + 34} t={`'${23 + k}`} size={20} col={C.gold} o={p} />
      <Tx x={x + BW / 2} y={ROAD_Y - h - 14} t={`${v.toFixed(1)}`} size={20} col={C.goldHi} o={p} />
    </g>; })}
    <path d={`M70 ${ROAD_Y} L940 ${ROAD_Y}`} stroke={C.white} strokeWidth={5} />
    <path d={`M70 ${ROAD_Y} L940 ${ROAD_Y}`} stroke={C.navy} strokeWidth={2} strokeDasharray="22 18" strokeDashoffset={f * 2} />
    <Car x={carX} y={carY} s={0.62} f={f} col={carY < ROAD_Y - 5 ? C.goldHi : C.white} lit={carY < ROAD_Y - 5} />
  </>
);

// ---------- scenes ----------
const S1: React.FC<{t26: number; tLost: number; t2017: number}> = ({t26, tLost, t2017}) => {
  const f = useCurrentFrame();
  // pits deepen one by one across the whole line (frame 0 already shows them half drawn)
  const lossP = (k: number) => 0.45 + 0.55 * prog(f, k * 22, 26);
  const carX = interpolate(f, [0, Math.max(60, t2017 + 40)], [150, 640], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 1 · OPERATING LOSSES" at={-20} />
      <Svg><Road f={f} lossP={lossP} gainP={() => 0} carX={carX} carY={ROAD_Y} /></Svg>
      <Big x={70} y={410} text="−$26.2B" size={150} w={760} color={C.white} s={pulse(f, t26 + 6)} />
      <Label x={70} y={570} w={800} align="left" size={24} color={C.gold} text={'UBER · LOSS FROM OPERATIONS\n2017–2022, US$ BILLIONS'} />
      <Source text="Uber 10-K filings 2017–2022 (SEC XBRL): loss from operations each year; six-year sum is our arithmetic" at={-12} y={1150} />
    </AbsoluteFill>
  );
};

const S2: React.FC<{tLast: number; t56: number; tProfit: number}> = ({tLast, t56, tProfit}) => {
  const f = useCurrentFrame();
  const gainP = (k: number) => prog(f, -4 + k * 16, 18);
  // car climbs onto the 2025 pillar as the number lands
  const climb = prog(f, t56 - 20, 30);
  const carX = interpolate(climb, [0, 1], [640, X0 + 8 * STEP + BW / 2]);
  const carY = interpolate(climb, [0, 1], [ROAD_Y, ROAD_Y - GAIN[2] * UNIT]);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 2 · THE TURN" at={0} />
      <Svg><Road f={f} lossP={() => 1} gainP={gainP} carX={carX} carY={carY} dimLoss={prog(f, 0, 20)} /></Svg>
      <Big x={70} y={410} text="+$5.6B" size={150} w={760} o={prog(f, t56 - 6, 8)} s={pulse(f, t56 + 8)} />
      <Label x={70} y={570} w={800} align="left" size={24} color={C.gold} text={'INCOME FROM OPERATIONS · 2025'} o={prog(f, tProfit - 8, 10)} />
      <Label x={70} y={410} w={800} align="left" size={30} color={C.white} ls={5} text={'LAST YEAR'} o={prog(f, tLast - 6, 8) * (1 - prog(f, t56 - 8, 6))} />
      <Source text="Uber Q4 and full-year 2025 results, 4 Feb 2026: GAAP income from operations $5,565M (2024: $2,799M)" at={0} y={1150} />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tChanged: number}> = ({tChanged}) => {
  const f = useCurrentFrame();
  const drop = prog(f, -4, 16);
  return (
    <AbsoluteFill>
      <Kicker text="THE QUESTION" at={0} />
      <Svg>
        {/* city grid seen from above */}
        <g opacity={prog(f, -8, 14)}>
          {Array.from({length: 7}, (_, k) => <path key={`h${k}`} d={`M90 ${660 + k * 70} L920 ${640 + k * 74}`} stroke={C.line} strokeWidth={k % 3 === 0 ? 6 : 3} />)}
          {Array.from({length: 7}, (_, k) => <path key={`v${k}`} d={`M${130 + k * 130} 620 L${110 + k * 136} 1110`} stroke={C.line} strokeWidth={k % 3 === 1 ? 6 : 3} />)}
          <path d="M180 1060 C300 900 420 1000 505 880" stroke={C.gold} strokeWidth={5} fill="none" strokeDasharray="12 10" strokeDashoffset={-f * 2} />
        </g>
        <Pin x={505} y={880 - (1 - drop) * 140} s={1.5} o={drop} mark="?" />
        <ellipse cx={505} cy={884} rx={40 * drop} ry={10 * drop} fill="rgba(0,0,0,0.4)" />
      </Svg>
      <Label x={70} y={410} w={870} align="left" size={48} color={C.gold} ls={6} text={'SO WHAT\nCHANGED?'} o={prog(f, tChanged - 10, 10)} />
    </AbsoluteFill>
  );
};

const S4: React.FC<{tBets: number; t2020: number; tDriverless: number; tScooter: number}> = ({tBets, t2020, tDriverless, tScooter}) => {
  const f = useCurrentFrame();
  const a = prog(f, tDriverless - 10, 36);
  const b = prog(f, tScooter - 6, 30);
  const sway = Math.sin(f / 12) * 4;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 3 · SIDE BETS" at={0} />
      <Svg>
        <path d="M70 1010 L940 1010" stroke={C.line} strokeWidth={4} />
        {/* the core car keeps driving; tow ropes to the two bets snap and they roll away */}
        <Car x={760} y={1008} s={0.95} f={f} col={C.goldHi} lit />
        <Tx x={760} y={1060} t="RIDES" size={22} col={C.gold} ls={4} />
        <path d={`M${650} 980 L${470 - a * 200} 980`} stroke={C.white} strokeWidth={3} strokeDasharray="8 8" opacity={1 - a} />
        <g transform={`translate(${-a * 120} ${a * 70 + sway * a}) rotate(${-a * 8} 420 1008)`} opacity={1 - a * 0.7}>
          <Car x={420} y={1008} s={0.75} f={f * (1 - a)} col={C.white} />
          <Sensor x={420} y={1014} s={0.75} f={f} />
          <Tx x={420} y={1060} t="SELF-DRIVING" size={20} col={C.white} ls={2} />
        </g>
        <path d="M330 990 L190 990" stroke={C.white} strokeWidth={3} strokeDasharray="8 8" opacity={(1 - b) * prog(f, -6, 10)} />
        <g transform={`translate(${-b * 260} ${b * 40}) rotate(${-b * 20} 150 1008)`} opacity={(1 - b * 0.85) * prog(f, -6, 10)}>
          <Scooter x={150} y={1008} s={0.7} />
          <Tx x={150} y={1060} t="SCOOTERS" size={20} col={C.white} ls={2} />
        </g>
        <Stamp x={300} y={780} t="SOLD · 2020" p={prog(f, t2020 - 2, 8)} w={290} rot={-7} />
      </Svg>
      <Label x={70} y={410} w={870} align="left" size={34} color={C.white} ls={5} text={'1. DROP THE\nSIDE BETS'} o={prog(f, tBets - 8, 10)} />
      <Source text="NPR, 7 Dec 2020: Uber sells its self-driving unit to Aurora; earlier in 2020 it sold its scooter and e-bike division" at={t2020 - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{tPandemic: number; tFood: number; tApp: number}> = ({tPandemic, tFood, tApp}) => {
  const f = useCurrentFrame();
  const ph = prog(f, -6, 16);
  const bag = prog(f, tFood - 8, 14);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4 · ONE APP" at={0} />
      <Svg>
        <Phone x={505} y={870} s={0.8} p={ph} f={f} bag={bag} />
        {/* pandemic: houses with lit windows on both sides */}
        {[0, 1].map((k) => { const x = k ? 830 : 180; const o = prog(f, tPandemic - 10 + k * 6, 12); return <g key={k} opacity={o} stroke={C.white} strokeWidth={4} fill="none" strokeLinejoin="round">
          <path d={`M${x - 70} 1040 L${x - 70} 940 L${x} 880 L${x + 70} 940 L${x + 70} 1040 Z`} fill={FILL} />
          <rect x={x - 22} y={960} width={44} height={44} fill={Math.floor(f / 20 + k) % 2 ? GFILL : C.navy} stroke={C.gold} />
        </g>; })}
        {[0, 1].map((k) => { const t = ((f / 50 + k / 2) % 1); const fromX = 505; const toX = k ? 830 : 180; return <circle key={k} cx={fromX + (toX - fromX) * t} cy={1000 - Math.sin(t * Math.PI) * 120} r={9} fill={C.goldHi} opacity={bag * Math.sin(t * Math.PI)} style={{filter: GLOW}} />; })}
      </Svg>
      <Label x={70} y={410} w={870} align="left" size={34} color={C.white} ls={5} text={'2. DELIVERY ON\nTHE SAME APP'} o={prog(f, tApp - 14, 10)} />
      <Source text="AP via CBS News, 7 Feb 2024: Uber built up its food delivery business during the pandemic" at={tFood - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S6: React.FC<{t76: number; t136: number}> = ({t76, t136}) => {
  const f = useCurrentFrame();
  const a = prog(f, t76 - 8, 14);
  const b = prog(f, t136 - 26, 30);
  // pins multiply over a map from the first frame: each pin = ~0.25B trips
  const n = Math.round(30 * prog(f, -6, Math.max(16, t76 + 6)) + 24 * b);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 5 · TRIPS PER YEAR" at={0} />
      <Svg>
        <g opacity={prog(f, -8, 12)}>
          {Array.from({length: 6}, (_, k) => <path key={k} d={`M90 ${700 + k * 70} L920 ${690 + k * 72}`} stroke={C.line} strokeWidth={3} />)}
          {Array.from({length: 7}, (_, k) => <path key={k} d={`M${120 + k * 130} 660 L${110 + k * 134} 1090`} stroke={C.line} strokeWidth={3} />)}
        </g>
        {Array.from({length: n}, (_, i) => { const x = 110 + ((i * 137) % 800); const y = 720 + ((i * 89) % 340); const gold = i >= 30; return <Pin key={i} x={x} y={y} s={0.36} col={gold ? C.goldHi : C.white} fill={gold ? GFILL : FILL} />; })}
      </Svg>
      <Big x={70} y={400} text="7.6B" size={120} w={380} color={C.white} o={a} s={pulse(f, t76 + 6)} />
      <Label x={70} y={530} w={380} align="left" size={22} color={C.dim} text={'2022'} o={a} />
      <Big x={480} y={400} text="13.6B" size={120} w={460} align="right" o={prog(f, t136 - 4, 8)} s={pulse(f, t136 + 6)} />
      <Label x={560} y={530} w={380} align="right" size={22} color={C.gold} text={'2025'} o={prog(f, t136 - 4, 8)} />
      <Source text="Uber full-year results: trips 7,642M (2022, release 8 Feb 2023) and 13,567M (2025, release 4 Feb 2026)" at={t76 - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S7: React.FC<{tRev: number; t20: number; tCosts: number; t13: number}> = ({tRev, t20, tCosts, t13}) => {
  const f = useCurrentFrame();
  const REV = [31.877, 37.281, 43.978, 52.017];
  const COST = [33.709, 36.171, 41.179, 46.452];
  const xs = [150, 400, 650, 900]; const base = 1090; const k = 19; // px per $B above 30
  const Y = (v: number) => base - (v - 30) * k;
  const ct = 1.832 / 2.942; const cx = xs[0] + ct * (xs[1] - xs[0]); const cy = Y(REV[0] + ct * (REV[1] - REV[0]));
  const pr = prog(f, -4, Math.max(30, t20 + 10));
  const pc = prog(f, 6, Math.max(30, t13 + 10));
  const path = (vals: number[], p: number) => { const n = p * 3; let d = `M${xs[0]} ${Y(vals[0])}`; for (let i = 1; i <= 3; i++) { const t = cl(n - (i - 1)); if (t <= 0) break; d += ` L${xs[i - 1] + (xs[i] - xs[i - 1]) * t} ${Y(vals[i - 1] + (vals[i] - vals[i - 1]) * t)}`; } return d; };
  const gap = Math.min(pr, pc);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 6 · REVENUE VS COSTS" at={0} />
      <Svg>
        {xs.map((x, i) => <g key={i}><path d={`M${x} ${base} L${x} ${Y(53)}`} stroke={C.line} strokeWidth={2} strokeDasharray="4 8" /><Tx x={x} y={base + 34} t={`${2022 + i}`} size={20} col={C.dim} /></g>)}
        {/* the profit gap fills in gold where revenue runs above costs */}
        <path d={`M${cx} ${cy} L${xs[1]} ${Y(REV[1])} L${xs[2]} ${Y(REV[2])} L${xs[3]} ${Y(REV[3])} L${xs[3]} ${Y(COST[3])} L${xs[2]} ${Y(COST[2])} L${xs[1]} ${Y(COST[1])} Z`} fill={C.gold} opacity={0.22 * prog(f, t13 + 4, 16)} />
        <path d={path(COST, pc)} stroke={C.white} strokeWidth={6} fill="none" strokeLinejoin="round" />
        <path d={path(REV, pr)} stroke={C.goldHi} strokeWidth={7} fill="none" strokeLinejoin="round" style={{filter: GLOW}} />
        {REV.map((v, i) => <circle key={i} cx={xs[i]} cy={Y(v)} r={9} fill={C.goldHi} opacity={cl((pr * 3 - i + 0.15) * 6)} />)}
        {COST.map((v, i) => <circle key={i} cx={xs[i]} cy={Y(v)} r={8} fill={C.white} opacity={cl((pc * 3 - i + 0.15) * 6)} />)}
        <Tx x={xs[0] + 10} y={Y(REV[0]) + 42} t="REVENUE" size={22} col={C.gold} a="start" o={pr} />
        <Tx x={xs[0] + 10} y={Y(COST[0]) - 22} t="COSTS" size={22} col={C.white} a="start" o={pc} />
        <Tx x={790} y={Y(49.0) + 8} t="PROFIT" size={22} col={C.goldHi} ls={4} o={prog(f, t13 + 4, 14)} />
      </Svg>
      <Big x={70} y={400} text="+$20.1B" size={96} w={420} o={prog(f, t20 - 4, 8)} s={pulse(f, t20 + 6)} />
      <Label x={70} y={505} w={420} align="left" size={22} color={C.gold} text={'REVENUE, 2022→2025'} o={prog(f, t20 - 4, 8)} />
      <Big x={520} y={400} text="+$12.7B" size={96} w={420} align="right" color={C.white} o={prog(f, t13 - 4, 8)} s={pulse(f, t13 + 6)} />
      <Label x={520} y={505} w={420} align="right" size={22} color={C.white} text={'COSTS, 2022→2025'} o={prog(f, t13 - 4, 8)} />
      <Source text="Uber 10-K: revenue $31.9B → $52.0B; total costs and expenses $33.7B → $46.5B (2022 → 2025); differences ours" at={tRev - 4} y={1150} />
    </AbsoluteFill>
  );
};

const S8: React.FC<{tSame: number; tFewer: number; tFar: number; tCosts: number; tKeep: number; end: number}> = ({tSame, tFewer, tFar, tCosts, tKeep, end}) => {
  const f = useCurrentFrame();
  const items = [['SAME APP', tSame], ['FEWER BETS', tFewer], ['MORE TRIPS', tFar]] as const;
  const wm = prog(f, end - 30, 10);
  const costs = prog(f, tCosts - 6, 10);
  const lag = prog(f, tKeep - 10, 24);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 7 · THE TURNAROUND" at={0} />
      <Svg>
        {/* the gold car pulls ahead of a white cost car that can't keep up */}
        <path d="M70 1040 L940 1040" stroke={C.line} strokeWidth={4} />
        <path d="M70 1040 L940 1040" stroke={C.navy} strokeWidth={2} strokeDasharray="22 18" strokeDashoffset={f * 3} />
        <Car x={interpolate(f, [0, 80], [520, 760], {extrapolateRight: 'clamp'})} y={1038} s={0.8} f={f} col={C.goldHi} lit />
        <g opacity={costs}><Car x={interpolate(lag, [0, 1], [430, 230])} y={1038} s={0.66} f={f * (1 - lag * 0.6)} col={C.white} /><Tx x={interpolate(lag, [0, 1], [430, 230])} y={1084} t="COSTS" size={20} col={C.white} ls={3} /></g>
      </Svg>
      {items.map(([t, at], i) => <Label key={t} x={70} y={420 + i * 92} w={870} align="left" size={52} ls={6} color={i === 2 ? C.goldHi : C.white} text={t} o={prog(f, (at as number) - 8, 8)} />)}
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1160, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm, background: C.obsidian}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const UberProfitTurnaround: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const a = (id: string, w: string, i: number, n = 0) => WT(id, w, n) - cut[i];
  const scenes = [
    <S1 t26={a('L1', 'over', 0)} tLost={a('L1', 'lost', 0)} t2017={a('L1', '2017', 0)} />,
    <S2 tLast={a('L2', 'last', 1)} t56={a('L2', '$5.6', 1)} tProfit={a('L2', 'operating', 1)} />,
    <S3 tChanged={a('L3', 'changed', 2)} />,
    <S4 tBets={a('L4', 'bets', 3)} t2020={a('L4', '2020', 3)} tDriverless={a('L4', 'driverless', 3)} tScooter={a('L4', 'scooter', 3)} />,
    <S5 tPandemic={a('L5', 'pandemic', 4)} tFood={a('L5', 'food', 4)} tApp={a('L5', 'same', 4)} />,
    <S6 t76={a('L6', '7.6', 5)} t136={a('L6', '13.6', 5)} />,
    <S7 tRev={a('L7', 'revenue', 6)} t20={a('L7', '$20', 6)} tCosts={a('L7', 'costs', 6)} t13={a('L7', '$13', 6)} />,
    <S8 tSame={a('L8', 'same', 7)} tFewer={a('L8', 'fewer', 7)} tFar={a('L8', 'far', 7)} tCosts={a('L8', 'costs', 7)} tKeep={a('L8', 'keep', 7)} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [800, 780, 860, 900, 880, 860, 820, 900];
  const last = scenes.length - 1;
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 20, durationInFrames], [0, 1, 1, 0], {extrapolateRight: 'clamp'}) * (0.10 - 0.065 * speech(fr));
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
      <Audio src={staticFile('cb/uber-profit-turnaround/vo.wav')} />
      <Audio src={staticFile('sfx/px_dark-mystery.mp3')} volume={music} />
      {ids.map((id, i) => pauses[i] >= 0.35 ? <SFX key={id} at={cut[i + 1] - 22} file="whoosh.wav" vol={0.05} /> : null)}
      <SFX at={WT('L2', '$5.6') + 24} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L4', '2020') + 20} file="stamp.wav" vol={0.08} />
      <SFX at={WT('L6', '13.6') + 24} file="cb_tick.wav" vol={0.12} />
      <SFX at={WT('L8', 'keep') + 16} file="shimmer.wav" vol={0.08} />
    </AbsoluteFill>
  );
};
