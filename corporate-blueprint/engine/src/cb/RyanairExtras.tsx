// Corporate Blueprint #025 — Ryanair: the fare fills the plane, the extras make the money
// Sources: Ryanair Holdings plc Annual Report 2026 (FY to 31 Mar 2026), Item 5 operating data: average booked passenger fare €50.66,
//  ancillary revenue per booked passenger €23.94, total revenue per booked passenger €74.60, cost per booked passenger €63.21,
//  break-even load factor 80%, booked passenger load factor 94%; "operates mainly Boeing 737s"; CEO letter: "our 25-minute turnarounds";
//  ancillary note: priority boarding, reserved seats, car hire, travel insurance, excess baggage. FY26 results release (18 May 2026):
//  ancillary revenue €4.99bn (€24 per pax), 208.4m passengers. €74.60 − €63.21 = €11.39 is our arithmetic.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './ryanair-extras.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const RYR_FRAMES = Math.round(vo.total * FPS) + 6;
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

// ---------- drawings ----------
// boarding pass, origin top-left, 600 x 260
const Pass: React.FC<{x: number; y: number; s?: number; p?: number; o?: number; rot?: number; fare?: string; fareO?: number; tear?: number}> = ({x, y, s = 1, p = 1, o = 1, rot = 0, fare = '€50.66', fareO = 1, tear = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot} 300 130) scale(${s})`} opacity={o}>
    <path d="M0 16 Q0 0 16 0 L584 0 Q600 0 600 16 L600 244 Q600 260 584 260 L16 260 Q0 260 0 244 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} stroke={C.white} strokeWidth={5} {...draw(p)} />
    <path d="M430 10 L430 250" stroke={C.white} strokeWidth={3} strokeDasharray="10 10" opacity={0.6 * p} transform={`translate(${tear * 30} 0)`} />
    <g opacity={cl(p * 2 - 1)}>
      <Tx x={30} y={50} t="BOARDING PASS" size={22} col={C.dim} a="start" ls={4} />
      <Tx x={30} y={100} t="DUB  ✈  STN" size={34} a="start" ls={3} />
      <Tx x={30} y={150} t="AVERAGE FARE" size={20} col={C.dim} a="start" ls={3} />
      <Tx x={30} y={225} t={fare} size={72} mono={false} a="start" ls={-1} o={fareO} />
      <Tx x={515} y={60} t="SEAT" size={18} col={C.dim} ls={3} />
      <Tx x={515} y={105} t="—" size={34} />
      <Tx x={515} y={160} t="BAG" size={18} col={C.dim} ls={3} />
      <Tx x={515} y={205} t="—" size={34} />
    </g>
  </g>
);
// airliner, side view, nose right; origin = centre of fuselage; ~620 wide
const PlaneSide: React.FC<{x: number; y: number; s?: number; p?: number; o?: number; col?: string; glow?: boolean}> = ({x, y, s = 1, p = 1, o = 1, col = C.white, glow = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} stroke={col} strokeWidth={5 / s} strokeLinejoin="round" strokeLinecap="round" fill="none" filter={glow ? GLOW : undefined}>
    <path d="M-300 -6 C-300 -30 -272 -38 -232 -38 L246 -38 C282 -38 304 -20 314 0 C306 14 286 24 250 24 L-232 24 C-272 24 -300 14 -300 -6 Z" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <path d="M-222 -38 L-292 -150 L-254 -150 L-160 -38" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)} {...draw(p)} />
    <path d="M-10 8 L-120 74 L-86 74 L70 12" {...draw(p)} />
    <ellipse cx={-30} cy={44} rx={42} ry={15} {...draw(p)} />
    <path d="M268 -24 L292 -24 L300 -12 L276 -12 Z" strokeWidth={3 / s} {...draw(p)} />
    {Array.from({length: 18}, (_, i) => <circle key={i} cx={-196 + i * 24} cy={-14} r={4} fill={col} stroke="none" opacity={cl(p * 3 - 2)} />)}
  </g>
);
// airliner, top view, nose up; origin = centre
const PlaneTop: React.FC<{x: number; y: number; s?: number; rot?: number; p?: number; o?: number; col?: string}> = ({x, y, s = 1, rot = 0, p = 1, o = 1, col = C.white}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o} stroke={col} strokeWidth={5 / s} strokeLinejoin="round" fill={FILL} fillOpacity={cl(p * 1.4 - 0.4)}>
    <path d="M0 -260 C22 -240 24 -200 24 -160 L24 -40 L250 60 L250 92 L24 50 L24 180 L96 232 L96 252 L14 236 C10 254 4 262 0 268 C-4 262 -10 254 -14 236 L-96 252 L-96 232 L-24 180 L-24 50 L-250 92 L-250 60 L-24 -40 L-24 -160 C-24 -200 -22 -240 0 -260 Z" {...draw(p)} />
  </g>
);
const Seat: React.FC<{x: number; y: number; s?: number; p?: number; col?: string}> = ({x, y, s = 1, p = 1, col = C.gold}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M-30 -60 L-18 20 L36 20 M-18 20 L-24 52 M30 20 L34 52 M-40 -66 L-26 -66" {...draw(p)} />
    <path d="M-26 -10 L30 -10" {...draw(p)} />
  </g>
);
const Bag: React.FC<{x: number; y: number; s?: number; p?: number; col?: string}> = ({x, y, s = 1, p = 1, col = C.gold}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={5} fill="none" strokeLinejoin="round">
    <path d="M-40 -40 L40 -40 L40 46 L-40 46 Z" {...draw(p)} />
    <path d="M-16 -40 L-16 -58 L16 -58 L16 -40 M-20 -40 L-20 46 M20 -40 L20 46" {...draw(p)} />
    <circle cx={-28} cy={54} r={6} {...draw(p)} /><circle cx={28} cy={54} r={6} {...draw(p)} />
  </g>
);
const Car: React.FC<{x: number; y: number; s?: number; p?: number; col?: string}> = ({x, y, s = 1, p = 1, col = C.gold}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={5} fill="none" strokeLinejoin="round">
    <path d="M-60 20 L-60 -2 L-38 -8 L-20 -34 L26 -34 L44 -8 L62 -2 L62 20 Z" {...draw(p)} />
    <circle cx={-34} cy={24} r={12} {...draw(p)} /><circle cx={36} cy={24} r={12} {...draw(p)} />
  </g>
);
const Shield: React.FC<{x: number; y: number; s?: number; p?: number; col?: string}> = ({x, y, s = 1, p = 1, col = C.gold}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={5} fill="none" strokeLinejoin="round">
    <path d="M0 -56 L44 -40 C44 6 28 36 0 56 C-28 36 -44 6 -44 -40 Z" {...draw(p)} />
    <path d="M-16 0 L-4 14 L20 -14" {...draw(p)} />
  </g>
);
const Priority: React.FC<{x: number; y: number; s?: number; p?: number; col?: string}> = ({x, y, s = 1, p = 1, col = C.gold}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={5} fill="none" strokeLinecap="round">
    <circle cx={-30} cy={-34} r={10} {...draw(p)} /><path d="M-30 -22 L-30 18 M-30 18 L-40 50 M-30 18 L-20 50 M-46 -6 L-14 -6" {...draw(p)} />
    <path d="M0 0 L52 0 M38 -14 L52 0 L38 14" {...draw(p)} />
  </g>
);

// ---------- scenes ----------
const BAR_B = 1080; // bar baseline
const S1: React.FC<{tCover: number; tCost: number; tIn: number; tOut: number; tPer: number}> = ({tCover, tCost, tIn, tOut, tPer}) => {
  const f = useCurrentFrame();
  const sc = 6.4; // px per euro
  const hFare = 50.66 * sc, hCost = 63.21 * sc;
  const gFare = 0.82 + 0.18 * prog(f, 0, 30);
  const gCost = 0.7 + 0.3 * prog(f, tCost - 8, 22);
  const gap = prog(f, tOut + 6, 16);
  const inP = prog(f, tIn - 4, 18), outP = prog(f, tOut - 4, 18);
  const bob = Math.sin(f / 22) * 6;
  return (
    <AbsoluteFill>
      <Kicker text="THE FARE VS THE COST" at={-20} />
      <Svg>
        <Pass x={70} y={430 + bob} s={0.78} rot={-3 + Math.sin(f / 40) * 1.2} fareO={1} />
        {/* fare bar (white) and cost bar (gold) */}
        <rect x={600} y={BAR_B - hFare * gFare} width={130} height={hFare * gFare} fill={FILL} stroke={C.white} strokeWidth={5} />
        <rect x={780} y={BAR_B - hCost * gCost} width={130} height={hCost * gCost} fill={GFILL} stroke={C.gold} strokeWidth={5} filter={gCost > 0.98 ? GLOW : undefined} />
        <path d={`M580 ${BAR_B} L930 ${BAR_B}`} stroke={C.line} strokeWidth={3} />
        <Tx x={665} y={BAR_B + 40} t="FARE" size={22} col={C.white} ls={3} />
        <Tx x={845} y={BAR_B + 40} t="COST" size={22} col={C.gold} ls={3} />
        {/* in / out arrows */}
        <g opacity={inP}><path d={`M665 ${BAR_B - hFare - 120} L665 ${BAR_B - hFare - 30} M645 ${BAR_B - hFare - 52} L665 ${BAR_B - hFare - 30} L685 ${BAR_B - hFare - 52}`} stroke={C.white} strokeWidth={5} fill="none" {...draw(inP)} /><Tx x={665} y={BAR_B - hFare - 134} t="IN" size={22} ls={4} /></g>
        <g opacity={outP}><path d={`M845 ${BAR_B - hCost - 30} L845 ${BAR_B - hCost - 120} M825 ${BAR_B - hCost - 98} L845 ${BAR_B - hCost - 120} L865 ${BAR_B - hCost - 98}`} stroke={C.gold} strokeWidth={5} fill="none" {...draw(outP)} /><Tx x={845} y={BAR_B - hCost - 134} t="OUT" size={22} col={C.gold} ls={4} /></g>
        {/* the gap */}
        <g opacity={gap}>
          <path d={`M600 ${BAR_B - hCost} L730 ${BAR_B - hCost}`} stroke={C.goldHi} strokeWidth={3} strokeDasharray="10 8" />
          <rect x={600} y={BAR_B - hCost} width={130} height={hCost - hFare} fill={C.gold} fillOpacity={0.18 + 0.08 * Math.sin(f / 6)} stroke="none" />
        </g>
      </Svg>
      <Big x={600} y={BAR_B - hFare * gFare + 24} w={130} align="center" size={38} color={C.white} text="€50.66" s={pulse(f, tIn + 4, 0.06)} />
      <Big x={780} y={BAR_B - hCost * gCost + 24} w={130} align="center" size={38} text="€63.21" o={0.6 + 0.4 * prog(f, tCover - 6, 12)} s={pulse(f, tOut + 4, 0.06)} />
      <Label x={70} y={830} w={470} align="left" size={26} color={C.goldHi} o={gap} text={'−€12.55 A SEAT\nBEFORE ANY EXTRAS'} />
      <Label x={70} y={930} w={470} align="left" size={20} color={C.dim} o={prog(f, tPer - 4, 12)} text={'AVERAGES PER BOOKED PASSENGER'} />
      <Source text="RYANAIR ANNUAL REPORT 2026 · YEAR TO 31 MAR 2026" at={-20} />
    </AbsoluteFill>
  );
};

const S2: React.FC<{tHow: number; tMoney: number; end: number}> = ({tHow, tMoney, end}) => {
  const f = useCurrentFrame();
  const t = cl(f / Math.max(1, end));
  const px = 200 + 600 * t, py = 1010 - Math.sin(t * Math.PI) * 185;
  const ang = Math.atan2(-Math.cos(t * Math.PI) * 185 * Math.PI, 600) * 180 / Math.PI + 90;
  const q = prog(f, tHow - 4, 12);
  return (
    <AbsoluteFill>
      <Kicker text="THE QUESTION" at={-20} />
      <Svg>
        <path d="M200 1010 Q500 640 800 1010" fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="14 12" />
        <circle cx={200} cy={1010} r={14} fill={C.white} /><circle cx={800} cy={1010} r={14} fill={C.gold} />
        <Tx x={200} y={1066} t="DUB" size={24} ls={4} /><Tx x={800} y={1066} t="STN" size={24} col={C.gold} ls={4} />
        <PlaneTop x={px} y={py} s={0.42} rot={ang} />
      </Svg>
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 380, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 260, color: C.goldHi, opacity: q, transform: `scale(${0.9 + 0.1 * q}) rotate(${Math.sin(f / 10) * 2}deg)`, textShadow: '0 0 40px rgba(243,223,169,0.35)'}}>?</div>
      <Label x={70} y={1100} w={870} size={26} color={C.white} o={prog(f, tMoney - 4, 10)} text="WHERE DOES THE PROFIT COME FROM?" />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tCosts: number; tOne: number; tPlane: number; tTurned: number; t25: number; end: number}> = ({tCosts, tOne, tPlane, tTurned, t25, end}) => {
  const f = useCurrentFrame();
  const sw = prog(f, tTurned - 6, end - tTurned);
  const hand = -90 + 360 * (25 / 60) * sw;
  return (
    <AbsoluteFill>
      <Kicker text="1 · KEEP COSTS DOWN" at={-20} />
      <Svg>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${(f * 0.4) % 1} 0)`}>
            <PlaneSide x={505} y={540 + i * 110} s={0.62} p={prog(f, tOne - 20 + i * 8, 18)} col={i === 1 ? C.gold : C.white} o={0.55 + 0.45 * (i === 1 ? 1 : 0.6)} />
          </g>
        ))}
        <Tx x={505} y={840} t="SAME TYPE · SAME PARTS · SAME TRAINING" size={22} col={C.gold} ls={3} o={prog(f, tPlane, 12)} />
        <g transform="translate(330 1010)">
          <circle r={120} fill={FILL} stroke={C.white} strokeWidth={5} {...draw(prog(f, tTurned - 30, 20))} />
          <path d="M-14 -132 L14 -132 L14 -148 L-14 -148 Z M0 -132 L0 -120" stroke={C.white} strokeWidth={5} fill="none" />
          {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 100} ${Math.sin(a) * 100} L${Math.cos(a) * 112} ${Math.sin(a) * 112}`} stroke={C.line} strokeWidth={4} />; })}
          <path d={`M0 0 L${Math.cos(-Math.PI / 2) * 100} ${Math.sin(-Math.PI / 2) * 100} A100 100 0 ${25 / 60 * sw > 0.5 ? 1 : 0} 1 ${Math.cos(hand * Math.PI / 180) * 100} ${Math.sin(hand * Math.PI / 180) * 100} Z`} fill={C.gold} fillOpacity={0.25} stroke="none" />
          <path d={`M0 0 L${Math.cos(hand * Math.PI / 180) * 96} ${Math.sin(hand * Math.PI / 180) * 96}`} stroke={C.goldHi} strokeWidth={6} strokeLinecap="round" />
          <circle r={8} fill={C.goldHi} />
        </g>
      </Svg>
      <Big x={500} y={920} text="25" size={150} s={pulse(f, t25 + 4, 0.04)} o={prog(f, t25 - 8, 10)} />
      <Label x={500} y={1080} w={420} align="left" size={24} color={C.gold} o={prog(f, t25, 12)} text="MINUTE TURNAROUND" />
      <Label x={70} y={400} w={870} align="left" size={22} color={C.dim} o={prog(f, tCosts - 4, 12)} text="MAINLY BOEING 737s" />
      <Source text="RYANAIR ANNUAL REPORT 2026 (FLEET; CEO LETTER)" at={-20} y={1180} />
    </AbsoluteFill>
  );
};

const S4: React.FC<{tFill: number; t80: number; tFilled: number; t94: number}> = ({tFill, t80, tFilled, t94}) => {
  const f = useCurrentFrame();
  const rows = 17, cols = 6, n = rows * cols; // 102 seats
  const filled = interpolate(f, [0, t80 + 4, tFilled, t94 + 8], [0.15, 0.8, 0.8, 0.94], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const x0 = 120, y0 = 440, cw = 50, ch = 38;
  const be = prog(f, t80 - 6, 14);
  const order = Array.from({length: n}, (_, i) => i).sort((a, b) => rnd(`s${a}`) - rnd(`s${b}`));
  const rank = new Array(n); order.forEach((s, r) => (rank[s] = r));
    return (
    <AbsoluteFill>
      <Kicker text="2 · FILL EVERY PLANE" at={-20} />
      <Svg>
        <path d={`M${x0 - 30} ${y0 - 60} Q${x0 + 165} ${y0 - 150} ${x0 + 360} ${y0 - 60} L${x0 + 360} ${y0 + rows * ch + 20} L${x0 - 30} ${y0 + rows * ch + 20} Z`} fill="none" stroke={C.line} strokeWidth={4} {...draw(prog(f, -10, 20))} />
        {Array.from({length: n}, (_, i) => {
          const r = Math.floor(i / cols), c = i % cols;
          const x = x0 + c * cw + (c >= 3 ? 30 : 0), y = y0 + r * ch;
          const on = rank[i] < filled * n;
          return <rect key={i} x={x} y={y} width={cw - 12} height={ch - 10} rx={6} fill={on ? C.gold : 'none'} fillOpacity={on ? 0.55 : 0} stroke={on ? C.gold : C.line} strokeWidth={3} />;
        })}
        {/* gauge: share of seats sold */}
        <rect x={560} y={880} width={360} height={36} rx={6} fill="none" stroke={C.line} strokeWidth={3} />
        <rect x={563} y={883} width={354 * filled} height={30} rx={4} fill={C.gold} fillOpacity={0.6} />
        <g opacity={be}><path d={`M${560 + 360 * 0.8} 860 L${560 + 360 * 0.8} 936`} stroke={C.white} strokeWidth={4} /><Tx x={560 + 360 * 0.8} y={970} t="BREAK-EVEN" size={18} ls={2} /></g>
        <Tx x={560} y={970} t="0" size={18} col={C.dim} a="start" /><Tx x={920} y={970} t="100%" size={18} col={C.dim} a="end" o={1 - be} />
      </Svg>
      <Big x={560} y={560} text={f >= tFilled ? '94%' : '80%'} size={150} color={f >= tFilled ? C.goldHi : C.white} o={be} s={pulse(f, f >= tFilled ? t94 + 4 : t80 + 4, 0.025)} />
      <Label x={560} y={720} w={380} align="left" size={24} color={f >= tFilled ? C.gold : C.white} o={be} text={f >= tFilled ? 'OF SEATS FILLED\n(LAST YEAR)' : 'FULL TO\nBREAK EVEN'} />
      <Label x={560} y={470} w={380} align="left" size={22} color={C.dim} o={prog(f, tFill - 4, 12) * (1 - be)} text={'LOW FARES FIRST,\nUNTIL THE PLANE FILLS'} />
      <Source text="RYANAIR AR 2026: BOOKED LOAD FACTOR 94%, BREAK-EVEN LOAD FACTOR 80% (FY26). SEAT MAP ILLUSTRATIVE" at={-20} y={1160} />
    </AbsoluteFill>
  );
};

const ITEMS = ['SEAT', 'PRIORITY', 'BAG', 'CAR', 'INSURANCE'];
const S5: React.FC<{tLeaves: number; ts: number[]}> = ({tLeaves, ts}) => {
  const f = useCurrentFrame();
  const pos = [[140, 900], [312, 900], [484, 900], [656, 900], [828, 900]];
  return (
    <AbsoluteFill>
      <Kicker text="3 · SELL WHAT THE FARE LEAVES OUT" at={-20} />
      <Svg>
        <Pass x={250} y={430} s={0.84} rot={Math.sin(f / 30) * 1.5} tear={prog(f, tLeaves - 4, 16)} />
        {[0, 1].map((k) => { const hp = prog(f, tLeaves - 14 + k * 6, 10); return <rect key={k} x={250 + 455 * 0.84} y={430 + (28 + k * 100) * 0.84} width={120 * 0.84} height={90 * 0.84} rx={8} fill="none" stroke={C.goldHi} strokeWidth={4} opacity={hp * (0.6 + 0.4 * Math.sin(f / 5))} />; })}
        <Tx x={505} y={720} t="NOT INCLUDED" size={22} col={C.goldHi} ls={5} o={prog(f, tLeaves, 10)} />
        {ts.map((t, i) => {
          const p = prog(f, t - 6, 14);
          const [x, y] = pos[i];
          const sx = 505 + (x - 505) * p, sy = 600 + (y - 600) * p;
          const s = (0.5 + 0.35 * p) * pulse(f, t + 6, 0.08);
          const ic = [Seat, Priority, Bag, Car, Shield][i];
          return <g key={i} opacity={p} transform={`translate(0 ${Math.sin(f / 16 + i) * 4})`}>
            <circle cx={sx} cy={sy} r={70 * s} fill={GFILL} stroke={C.gold} strokeWidth={3} />
            {React.createElement(ic, {x: sx, y: sy, s: 0.9 * s, p: prog(f, t - 2, 14), col: C.goldHi})}
            <Tx x={sx} y={sy + 106 * s} t={ITEMS[i]} size={20} col={C.gold} ls={3} />
          </g>;
        })}
      </Svg>
      <Source text="RYANAIR AR 2026, ANCILLARY REVENUE: PRIORITY BOARDING, RESERVED SEATS, BAGS, CAR HIRE, INSURANCE" at={-20} y={1150} />
    </AbsoluteFill>
  );
};

const S6: React.FC<{tAvg: number; t24: number}> = ({tAvg, t24}) => {
  const f = useCurrentFrame();
  const pull = prog(f, -6, 24);
  const num = prog(f, t24 - 6, 10);
  const stack = Math.round(interpolate(f, [0, t24], [2, 9], {extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill>
      <Kicker text="EXTRAS, PER PASSENGER" at={-20} />
      <Svg>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = -Math.PI / 2 + (i - 2) * 0.55;
          const r = 380 * (1 - pull);
          const ic = [Seat, Priority, Bag, Car, Shield][i];
          return <g key={i} opacity={1 - pull * 0.9}>{React.createElement(ic, {x: 505 + Math.cos(a) * r, y: 880 + Math.sin(a) * r * 0.8, s: 0.6, col: C.gold})}</g>;
        })}
        {Array.from({length: stack}, (_, i) => (
          <g key={i} transform={`translate(260 ${1040 - i * 22})`}>
            <ellipse rx={80} ry={22} fill={GFILL} stroke={C.gold} strokeWidth={4} />
          </g>
        ))}
        <ellipse cx={260} cy={1040 - (stack - 1) * 22 - 4} rx={80} ry={22} fill="none" stroke={C.goldHi} strokeWidth={4} filter={GLOW} opacity={num} />
      </Svg>
      <Big x={380} y={740} w={540} text="€23.94" size={148} o={0.12 + 0.88 * num} s={pulse(f, t24 + 6, 0.025)} />
      <Label x={400} y={920} w={540} align="left" size={26} color={C.gold} o={prog(f, tAvg, 12)} text={'AVERAGE EXTRAS\nPER PASSENGER'} />
      <Label x={400} y={1010} w={540} align="left" size={22} color={C.dim} o={num} text={'€4.99BN IN A YEAR'} />
      <Source text="RYANAIR AR 2026 AND FY26 RESULTS (18 MAY 2026), YEAR TO 31 MAR 2026" at={-20} y={1160} />
    </AbsoluteFill>
  );
};

const S7: React.FC<{tPlus: number; t75: number; tMinus: number; t11: number; tEvery: number}> = ({tPlus, t75, tMinus, t11, tEvery}) => {
  const f = useCurrentFrame();
  const sc = 10.6, x0 = 90, y1 = 560, y2 = 800, h = 110;
  const fare = prog(f, -8, 18), ext = prog(f, tPlus - 4, 16), cost = prog(f, tMinus - 6, 18), gap = prog(f, t11 - 6, 14);
  const wF = 50.66 * sc, wE = 23.94 * sc, wC = 63.21 * sc;
  return (
    <AbsoluteFill>
      <Kicker text="WHERE THE PROFIT IS" at={-20} />
      <Svg>
        <rect x={x0} y={y1} width={wF * fare} height={h} fill={FILL} stroke={C.white} strokeWidth={4} />
        <rect x={x0 + wF} y={y1} width={wE * ext} height={h} fill={GFILL} stroke={C.gold} strokeWidth={4} />
        <Tx x={x0 + wF / 2} y={y1 + 70} t="FARE €50.66" size={24} o={fare} />
        <Tx x={x0 + wF + (wC - wF) / 2} y={y1 + 68} t="+€23.94" size={22} col={C.goldHi} o={ext} />
        <rect x={x0} y={y2} width={wC * cost} height={h} fill={FILL} stroke={C.white} strokeWidth={4} strokeDasharray="12 8" />
        <Tx x={x0 + wC / 2} y={y2 + 70} t="COST €63.21" size={24} o={cost} />
        <g opacity={gap}>
          <path d={`M${x0 + wC} ${y1 - 20} L${x0 + wC} ${y2 + h + 20}`} stroke={C.goldHi} strokeWidth={3} strokeDasharray="8 8" />
          <rect x={x0 + wC} y={y1} width={(wF + wE - wC)} height={h} fill={C.goldHi} fillOpacity={0.3 + 0.12 * Math.sin(f / 6)} stroke={C.goldHi} strokeWidth={4} filter={GLOW} />
          <path d={`M${x0 + wC + (wF + wE - wC) / 2} ${y1 + h + 10} L${x0 + wC + (wF + wE - wC) / 2} ${y2 - 10}`} stroke={C.goldHi} strokeWidth={3} />
        </g>
      </Svg>
      <Big x={x0 + wF + wE - 240} y={y1 - 120} w={240} align="right" size={64} color={C.white} text="€74.60" o={prog(f, t75 - 6, 10)} s={pulse(f, t75 + 4, 0.05)} />
      <Big x={540} y={966} w={380} align="right" size={92} text="€11.39" o={gap} s={pulse(f, t11 + 4, 0.025)} />
      <Label x={90} y={965} w={460} align="left" size={24} color={C.gold} o={gap} text={'LEFT PER PASSENGER\n(OUR ARITHMETIC:\n€74.60 − €63.21)'} />
      <Label x={90} y={1090} w={480} align="left" size={20} color={C.dim} o={prog(f, tEvery, 12)} text="BEFORE TAX AND FINANCE" />
      <Source text="RYANAIR ANNUAL REPORT 2026, OPERATING DATA, FY26" at={-20} y={1160} />
    </AbsoluteFill>
  );
};

const S8: React.FC<{tFills: number; tExtras: number; tMoney: number; end: number}> = ({tFills, tExtras, tMoney, end}) => {
  const f = useCurrentFrame();
  const wm = prog(f, end - 34, 14);
  const lift = prog(f, tExtras - 6, 20);
  return (
    <AbsoluteFill>
      <Kicker text="THE BLUEPRINT" at={-20} />
      <Svg>
        <PlaneSide x={505} y={760 - lift * 20} s={1.15} p={prog(f, -14, 20)} glow={lift > 0.5} col={lift > 0.5 ? C.gold : C.white} />
        <g opacity={prog(f, tFills - 4, 12)}><Pass x={330} y={900} s={0.58} fare="€50.66" /></g>
        {[0, 1, 2, 3, 4].map((i) => {
          const p = prog(f, tExtras + i * 3, 14);
          const ic = [Seat, Priority, Bag, Car, Shield][i];
          return <g key={i} opacity={p}>{React.createElement(ic, {x: 205 + i * 150, y: 560 - p * 20 + Math.sin(f / 14 + i) * 4, s: 0.55, col: C.goldHi})}</g>;
        })}
      </Svg>
      <Label x={70} y={430} w={870} size={24} color={C.goldHi} o={prog(f, tMoney - 4, 12)} text="THE EXTRAS MAKE THE MONEY" />
      <Label x={70} y={1090} w={870} size={24} color={C.white} o={prog(f, tFills - 2, 12)} text="THE FARE FILLS THE PLANE" />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1160, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: wm, background: C.obsidian}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const RyanairExtras: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const a = (id: string, w: string, i: number, n = 0) => WT(id, w, n) - cut[i];
  const scenes = [
    <S1 tCover={a('L1', 'cover', 0)} tCost={a('L1', 'cost', 0)} tIn={a('L2', 'in', 0)} tOut={a('L2', 'out', 0)} tPer={a('L2', 'per', 0)} />,
    <S2 tHow={a('L3', 'how', 1)} tMoney={a('L3', 'money', 1)} end={cut[2] - cut[1] + 10} />,
    <S3 tCosts={a('L4', 'costs', 2)} tOne={a('L4', 'one', 2)} tPlane={a('L4', 'plane', 2)} tTurned={a('L4', 'turned', 2)} t25={a('L4', '25', 2)} end={cut[3] - cut[2]} />,
    <S4 tFill={a('L5', 'fill', 3)} t80={a('L5', '80', 3)} tFilled={a('L5', 'filled', 3)} t94={a('L5', '94', 3)} />,
    <S5 tLeaves={a('L6', 'leaves', 4)} ts={[a('L6', 'seat', 4), a('L6', 'priority', 4), a('L6', 'bigger', 4), a('L6', 'rental', 4), a('L6', 'insurance', 4)]} />,
    <S6 tAvg={a('L7', 'averaged', 5)} t24={a('L7', '€24', 5)} />,
    <S7 tPlus={a('L8', 'plus', 6)} t75={a('L8', '€75', 6)} tMinus={a('L8', 'minus', 6)} t11={a('L8', '€11', 6)} tEvery={a('L8', 'every', 6)} />,
    <S8 tFills={a('L9', 'fills', 7)} tExtras={a('L9', 'extras', 7)} tMoney={a('L9', 'money', 7)} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [760, 700, 760, 760, 820, 860, 780, 760];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.10 - 0.05 * speech(fr));
  // whooshes only where the pause before the line is >= 0.35 s, starting 22 frames before the cut
  const pauses = ids.map((id) => { const i = vo.lines.findIndex((l) => l.id === id); return vo.lines[i].start - vo.lines[i - 1].end; });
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
      <Audio src={staticFile('cb/ryanair-extras/vo.wav')} />
      <Audio src={staticFile('sfx/px_suspense-cinematic.mp3')} volume={music} />
      {ids.map((id, i) => pauses[i] >= 0.35 ? <SFX key={id} at={cut[i + 1] - 22} file="whoosh.wav" vol={0.05} /> : null)}
      <SFX at={WT('L2', 'out') + 16} file="stamp.wav" vol={0.05} />
      <SFX at={WT('L4', '25') + 22} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L5', '94') + 22} file="cb_tick.wav" vol={0.14} />
      {['seat', 'priority', 'bigger', 'rental', 'insurance'].map((w) => <SFX key={w} at={WT('L6', w) + 18} file="cb_tick.wav" vol={0.1} />)}
      <SFX at={WT('L7', '€24') + 26} file="stamp.wav" vol={0.05} />
      <SFX at={WT('L8', '€11') + 22} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L9', 'money') + 16} file="shimmer.wav" vol={0.09} />
    </AbsoluteFill>
  );
};
