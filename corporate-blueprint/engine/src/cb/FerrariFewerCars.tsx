// Corporate Blueprint #018 — How Ferrari really makes money: fewer cars, more profit
// (Ferrari N.V., "Strong performance in 2025…", 10 Feb 2026: shipments 13,640 vs 13,752; EBIT €2,110m vs €1,888m (+12%);
//  cars and spare parts revenue €6,005m vs €5,728m. Ferrari Annual Report 2025: "strategy of maintaining low volumes compared to demand";
//  "100% of our clients' cars are uniquely personalized"; Atelier: special paints, personalized stitching, carbon fiber elements.
//  Q3 2026 release, 3 Nov 2026: "Our order book now reaches into 2028". Q3 2026 call (CFO): personalizations "surpassed 21% of total
//  revenues from cars and spare parts". Toyota + Lexus 10.5M sold in 2025: RTÉ, 29 Jan 2026.
//  Our calculations: €6,005m / 13,640 = €440K; €5,728m / 13,752 = €417K; 13,640 / (10.5M / 8,760 h) = 11.4 h.)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './ferrari-fewer-cars.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const FFC_FRAMES = Math.round(vo.total * FPS) + 18;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9€.,%'-]/g, '').startsWith(w.toLowerCase()));
  const x = xs[Math.min(nth, xs.length - 1)];
  return Math.round((x ? x.s : ln.start) * FPS);
};
const LS = (id: string) => Math.round(vo.lines.find((l) => l.id === id)!.start * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const DIM = 'rgba(244,241,234,0.6)';
const FILL = 'rgba(19,35,58,0.95)';
const pulse = (f: number, at: number, k = 0.08) => 1 + k * Math.max(0, 1 - Math.abs(f - at) / 9);

const Label: React.FC<{x: number; y: number; w?: number; text: string; o: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; ls?: number}> = ({x, y, w = 300, text, o, color = C.gold, size = 24, align = 'center', ls = 3}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: MONO, fontWeight: 500, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.35, whiteSpace: 'pre-line'}}>{text}</div>
);
const Big: React.FC<{x: number; y: number; text: string; o: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; s?: number}> = ({x, y, text, o, color = C.goldHi, size = 130, w = 420, align = 'left', s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: -2, color, opacity: o, transform: `scale(${s})`, transformOrigin: align === 'left' ? '0% 60%' : align === 'right' ? '100% 60%' : '50% 60%', fontVariantNumeric: 'tabular-nums', textShadow: color === C.goldHi ? '0 0 26px rgba(243,223,169,0.35)' : '0 0 20px rgba(0,0,0,0.6)'}}>{text}</div>
);

// ---------- drawings: an invented sports coupé (no badge, no maker's details) ----------
const BODY = 'M18 152 L10 114 Q12 90 40 82 L64 76 C120 70 150 42 210 26 C262 13 322 15 362 35 C392 50 414 66 442 75 C512 81 576 98 604 124 Q615 136 608 154 L547 158 A66 66 0 0 0 415 158 L191 158 A66 66 0 0 0 59 158 Z';
const GLASS = 'M150 72 C176 53 206 38 242 32 C292 25 330 33 356 47 L402 75 Z';
const Wheel: React.FC<{cx: number; cy: number; r?: number; a: number; col: string; o: number}> = ({cx, cy, r = 56, a, col, o}) => (
  <g opacity={o}>
    <circle cx={cx} cy={cy} r={r} fill={C.obsidian} stroke={col} strokeWidth={5} />
    <circle cx={cx} cy={cy} r={r * 0.7} fill="none" stroke={col} strokeWidth={2.5} />
    <g transform={`rotate(${a} ${cx} ${cy})`}>
      {[0, 72, 144, 216, 288].map((k) => (
        <g key={k} transform={`rotate(${k} ${cx} ${cy})`}>
          <path d={`M${cx - 4} ${cy - 6} L${cx - 9} ${cy - r * 0.68} M${cx + 4} ${cy - 6} L${cx + 9} ${cy - r * 0.68}`} stroke={col} strokeWidth={3} />
        </g>
      ))}
    </g>
    <circle cx={cx} cy={cy} r={7} fill={col} />
  </g>
);
const Coupe: React.FC<{x: number; y: number; s?: number; p?: number; col?: string; spin?: number; fill?: string; detail?: number; sw?: number}> = ({x, y, s = 1, p = 1, col = C.gold, spin = 0, fill = FILL, detail = 1, sw = 4.5}) => {
  const f = useCurrentFrame();
  const o = cl(p * 2 - 1);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <path d={BODY} fill={fill} fillOpacity={o} stroke={col} strokeWidth={sw / Math.min(1, s + 0.25)} {...draw(p)} />
      <path d={GLASS} fill="rgba(140,180,235,0.10)" fillOpacity={o} stroke={col} strokeWidth={3} {...draw(p)} />
      {detail > 0 && (
        <g opacity={o * detail} stroke={col} fill="none" strokeWidth={2.2}>
          <path d="M290 30 L284 74 C276 100 278 130 284 150" />
          <path d="M402 76 C412 104 408 132 398 152" />
          <path d="M66 110 C200 97 420 101 590 124" opacity={0.6} />
          <path d="M206 104 L250 98 L226 134 Z" fill={C.obsidian} />
          <path d="M556 105 L590 117 L566 121 Z" fill={C.goldHi} />
          <path d="M14 112 L44 108" strokeWidth={5} />
          <path d="M318 112 L344 111" strokeWidth={4} />
        </g>
      )}
      <Wheel cx={125} cy={160} a={f * spin} col={col} o={o} />
      <Wheel cx={481} cy={160} a={f * spin} col={col} o={o} />
    </g>
  );
};
// an ordinary small car for the traffic lanes
const Mini: React.FC<{x: number; y: number; s?: number; col?: string; o?: number}> = ({x, y, s = 1, col = C.white, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} stroke={col} strokeLinejoin="round" fill={FILL} strokeWidth={2.6}>
    <path d="M2 34 L4 22 L16 18 L28 4 L58 4 L72 18 L86 22 L88 34 Z" />
    <path d="M24 18 L32 8 L43 8 L43 18 Z M48 18 L48 8 L56 8 L65 18 Z" strokeWidth={1.6} />
    <circle cx={22} cy={35} r={8} fill={C.obsidian} /><circle cx={69} cy={35} r={8} fill={C.obsidian} />
  </g>
);
const Road: React.FC<{y: number; v?: number; x0?: number; x1?: number; o?: number}> = ({y, v = 16, x0 = 70, x1 = 940, o = 1}) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={C.line} strokeWidth={3} />
      <line x1={x0} y1={y + 26} x2={x1} y2={y + 26} stroke={C.white} strokeWidth={4} strokeDasharray="60 46" strokeDashoffset={f * v} opacity={0.5} />
    </g>
  );
};

// ---------- scenes ----------
const S1: React.FC<{tFewer: number; tMore: number}> = ({tFewer, tMore}) => {
  const f = useCurrentFrame();
  const lit = prog(f, tMore - 4, 14);
  const bob = Math.sin(f / 5) * 2;
  return (
    <AbsoluteFill>
      <Kicker text="FERRARI · 2025 VS. 2024" at={-30} />
      <Label x={70} y={410} w={400} align="left" size={26} color={C.white} text="CARS SHIPPED" o={1} />
      <Big x={70} y={452} w={420} size={118} color={C.white} text="−112" o={1} s={pulse(f, tFewer, 0.12)} />
      <Label x={70} y={584} w={420} align="left" size={24} color={DIM} text="13,752 → 13,640" o={1} />
      <Label x={520} y={410} w={420} align="left" size={26} text="OPERATING PROFIT" o={1} />
      <Big x={520} y={452} w={420} size={118} text="+12%" o={1} s={pulse(f, tMore, 0.12)} />
      <Label x={520} y={584} w={420} align="left" size={24} text="€1.89B → €2.11B" o={1} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={490} y1={412} x2={490} y2={620} stroke={C.line} strokeWidth={2} />
        {/* speed lines */}
        {Array.from({length: 9}, (_, i) => {
          const x = 940 - ((f * (14 + i * 2) + rnd(`sl${i}`) * 900) % 900);
          return <line key={i} x1={Math.max(70, x)} y1={700 + i * 30} x2={Math.min(940, x + 120)} y2={700 + i * 30} stroke={i % 3 ? C.line : C.goldLo} strokeWidth={2.5} opacity={0.75} />;
        })}
        {/* headlight beam */}
        <path d={`M852 ${842 + bob} L940 ${826 + bob} L940 ${900 + bob} Z`} fill={C.goldHi} opacity={0.14 + 0.1 * Math.sin(f / 7)} />
        <g style={{filter: lit > 0.3 ? GLOW : undefined}}><Coupe x={90} y={690 + bob} s={1.3} spin={14} col={lit > 0.3 ? C.goldHi : C.gold} /></g>
        <Road y={975} v={18} />
        {/* blueprint dimension line */}
        <g stroke={C.goldLo} strokeWidth={2}><line x1={104} y1={1050} x2={890} y2={1050} /><line x1={104} y1={1038} x2={104} y2={1062} /><line x1={890} y1={1038} x2={890} y2={1062} /></g>
      </svg>
      <Source text="FERRARI N.V. FULL-YEAR RESULTS, 10 FEB 2026 · EBIT" at={-30} y={1090} />
    </AbsoluteFill>
  );
};

const S2: React.FC<{tNum: number; tToy: number; tHalf: number}> = ({tNum, tToy, tHalf}) => {
  const f = useCurrentFrame();
  const n = Math.round(13640 * prog(f, 0, Math.max(20, tNum + 44)));
  const h = interpolate(f, [tToy - 4, tHalf + 8], [0, 11.4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cx = 250, cy = 830, r = 168;
  const a = (h / 12) * 360;
  const pt = (deg: number, rr: number): [number, number] => [cx + rr * Math.sin((deg * Math.PI) / 180), cy - rr * Math.cos((deg * Math.PI) / 180)];
  const [ex, ey] = pt(Math.min(359.5, a), r - 14);
  const on = prog(f, tToy - 10, 14);
  const end = prog(f, tHalf, 12);
  return (
    <AbsoluteFill>
      <Kicker text="HOW SMALL IS THAT?" at={0} />
      <Big x={70} y={400} w={870} size={136} text={n.toLocaleString('en-US')} o={1} s={pulse(f, tNum + 16, 0.05)} />
      <Label x={70} y={545} w={870} align="left" size={26} text="FERRARIS SHIPPED IN ALL OF 2025" o={1} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* lanes of ordinary cars */}
        <defs><clipPath id="lanes"><rect x={470} y={650} width={470} height={360} /></clipPath></defs>
        <g clipPath="url(#lanes)">
          {[0, 1, 2, 3, 4].map((l) => (
            <g key={l}>
              <line x1={470} y1={714 + l * 70} x2={940} y2={714 + l * 70} stroke={C.line} strokeWidth={2} />
              {Array.from({length: 6}, (_, i) => {
                const sp = 7 + l * 1.6;
                const x = ((f * sp + i * 112 + rnd(`l${l}`) * 100) % 672) + 370;
                return <Mini key={i} x={x} y={672 + l * 70} s={0.92} o={0.55 + 0.45 * on} />;
              })}
            </g>
          ))}
        </g>
        {/* 12-hour clock */}
        <circle cx={cx} cy={cy} r={r} fill={FILL} stroke={C.gold} strokeWidth={5} {...draw(prog(f, -6, 24))} />
        {h > 0.02 && <path d={`M${cx} ${cy} L${cx} ${cy - r + 14} A${r - 14} ${r - 14} 0 ${a > 180 ? 1 : 0} 1 ${ex} ${ey} Z`} fill={C.gold} opacity={0.28} />}
        {Array.from({length: 12}, (_, i) => { const [x1, y1] = pt(i * 30, r - 8); const [x2, y2] = pt(i * 30, r - (i % 3 ? 22 : 34)); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.gold} strokeWidth={i % 3 ? 3 : 6} />; })}
        {(() => { const [hx, hy] = pt(a, r - 62); const [mx, my] = pt(a * 12 + f * 2, r - 34); return <g strokeLinecap="round"><line x1={cx} y1={cy} x2={mx} y2={my} stroke={C.white} strokeWidth={4} /><line x1={cx} y1={cy} x2={hx} y2={hy} stroke={C.goldHi} strokeWidth={9} /><circle cx={cx} cy={cy} r={11} fill={C.goldHi} /></g>; })()}
      </svg>
      <Label x={470} y={604} w={470} size={25} color={C.white} text="TOYOTA + LEXUS" o={0.4 + 0.6 * on} />
      <Big x={470} y={1022} w={470} size={64} align="center" color={C.white} text={Math.round(13640 * (h / 11.4)).toLocaleString('en-US')} o={on} s={pulse(f, tHalf + 8, 0.08)} />
      <Big x={70} y={1026} w={360} size={46} align="center" text="≈ 11.4 HOURS" o={end} s={pulse(f, tHalf + 8, 0.08)} />
      <Source text="10.5M SOLD IN 2025 (RTÉ, 29 JAN 2026) · AVERAGE PACE, OUR CALCULATION" at={tToy - 6} y={1112} />
    </AbsoluteFill>
  );
};

const S3: React.FC<{tKeeps: number; tLow: number; tDemand: number}> = ({tKeeps, tLow, tDemand}) => {
  const f = useCurrentFrame();
  const up = interpolate(f, [0, tDemand + 10], [40, 0], {extrapolateRight: 'clamp'});
  const gate = 26 - 14 * prog(f, tKeeps, tLow - tKeeps + 12);
  const top = 520 + up;
  const wave = (y: number, x0: number, x1: number, amp: number, k: number) => {
    let d = `M${x0} ${y + Math.sin(f / 9 + k) * amp}`;
    for (let x = x0 + 20; x <= x1; x += 20) d += ` L${x} ${(y + Math.sin(x / 46 + f / 9 + k) * amp).toFixed(1)}`;
    return d;
  };
  const gap = prog(f, tKeeps - 2, Math.max(16, tLow - tKeeps + 10));
  return (
    <AbsoluteFill>
      <Kicker text="THE VOLUME VALVE" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs><linearGradient id="wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FB4E8" stopOpacity={0.36} /><stop offset="1" stopColor="#2B4466" stopOpacity={0.5} /></linearGradient></defs>
        {/* reservoir = demand */}
        <path d={`${wave(top, 70, 530, 7, 0)} L560 1000 L70 1000 Z`} fill="url(#wat)" />
        <path d={wave(top, 70, 530, 7, 0)} stroke={C.white} strokeWidth={4} fill="none" />
        {[1, 2, 3, 4].map((i) => <path key={i} d={wave(top + i * 88, 90, 510, 5, i * 1.7)} stroke="#8FB4E8" strokeWidth={2} fill="none" opacity={0.35} />)}
        {Array.from({length: 12}, (_, i) => { const q = ((f * 1.1 + rnd(`bb${i}`) * 400) % 400); return <circle key={i} cx={100 + rnd(`bx${i}`) * 420} cy={985 - q} r={3 + rnd(`br${i}`) * 4} fill="none" stroke={C.white} strokeWidth={1.5} opacity={985 - q > top + 14 ? 0.4 : 0} />; })}
        {/* dam wall and sluice gate */}
        <path d={`M536 452 L600 452 L650 ${950 - gate} L546 ${950 - gate} Z`} fill={FILL} stroke={C.gold} strokeWidth={5} strokeLinejoin="round" {...draw(prog(f, -10, 22))} />
        <path d="M546 1000 L560 1000 M650 1000 L940 1000" stroke={C.gold} strokeWidth={5} />
        {[540, 620, 700, 780, 860].map((y, i) => <line key={y} x1={544} y1={y} x2={608 + i * 8} y2={y} stroke={C.goldLo} strokeWidth={2} opacity={0.7} />)}
        {/* hand wheel closing the gate */}
        <g transform={`translate(568 410) rotate(${-f * 1.2 - 260 * prog(f, tKeeps, 40)})`} stroke={C.goldHi} strokeWidth={5} fill="none"><circle r={40} /><path d="M-40 0 L40 0 M0 -40 L0 40" /><circle r={8} fill={C.goldHi} /></g>
        {/* a thin stream reaches the road */}
        <path d={`M552 ${1000 - gate / 2} L940 ${1000 - gate / 2}`} stroke="#8FB4E8" strokeWidth={gate} opacity={0.4} />
        <path d={`M552 ${1000 - gate / 2} L940 ${1000 - gate / 2}`} stroke={C.white} strokeWidth={3} strokeDasharray="30 26" strokeDashoffset={-f * 7} opacity={0.7} />
        {[0, 1].map((i) => { const x = 560 + ((f * 2.2 + i * 130) % 160); return i ? null : <g key={i} opacity={cl((x - 600) / 50) * cl((716 - x) / 20)}><Coupe x={x} y={1000 - gate - 74} s={0.38} spin={9} detail={0} /></g>; })}
        {/* the gap */}
        <g opacity={gap} stroke={C.goldHi} strokeWidth={4}>
          <path d={`M604 ${top} L760 ${top}`} strokeDasharray="10 8" />
          <path d={`M720 ${top + 8} L720 ${top + 8 + (900 - top) * gap}`} />
          <path d={`M708 ${top + 26} L720 ${top + 8} L732 ${top + 26} M708 ${(top + 8 + (900 - top) * gap) - 18} L720 ${top + 8 + (900 - top) * gap} L732 ${(top + 8 + (900 - top) * gap) - 18}`} fill="none" />
        </g>
      </svg>
      <Label x={110} y={600} w={400} size={44} ls={6} color={C.white} text="DEMAND" o={0.5 + 0.5 * prog(f, tDemand - 4, 10)} />
      <Label x={745} y={650} w={200} align="left" size={26} color={C.goldHi} text={'THE GAP\nFERRARI\nKEEPS'} o={gap} />
      <Label x={680} y={1022} w={260} size={26} color={C.gold} text="CARS SHIPPED" o={1} />
      <Source text="FERRARI ANNUAL REPORT 2025: “MAINTAINING LOW VOLUMES COMPARED TO DEMAND” · ILLUSTRATION, NOT TO SCALE" at={4} y={1090} />
    </AbsoluteFill>
  );
};

const S4: React.FC<{tBook: number; tInto: number; t28: number}> = ({tBook, tInto, t28}) => {
  const f = useCurrentFrame();
  const sp = 505, yT = 520, yB = 960;
  const flips = [tBook + 2, t28 - 12];
  const years = ['2026', '2027', '2028'];
  const ps = flips.map((a) => prog(f, a, 22));
  const cur = ps[1] > 0 ? 2 : ps[0] > 0 ? 1 : 0;
  const page = (side: 1 | -1, k: number, col = C.gold) => {
    const x = (u: number) => sp + side * u * k;
    const lift = (1 - Math.abs(k)) * -70;
    return `M${sp} ${yT + 26} C${x(120)} ${yT + lift - 10} ${x(280)} ${yT + lift - 6} ${x(400)} ${yT + lift + 10} L${x(400)} ${yB + lift + 10} C${x(280)} ${yB + lift - 6} ${x(120)} ${yB + lift - 10} ${sp} ${yB + 26} Z`;
  };
  const rows = (side: 1 | -1, seed: string, o: number, p: number) => Array.from({length: 9}, (_, i) => {
    const x0 = side === 1 ? sp + 46 : sp - 370;
    const q = cl(p * 9 - i);
    return <g key={seed + i} opacity={o}><path d={`M${x0} ${690 + i * 28} q12 -10 24 0 t24 0 t24 0 t24 0`} stroke={side === 1 ? C.goldHi : C.gold} strokeWidth={2.5} fill="none" {...draw(q)} /><line x1={x0 + 130} y1={690 + i * 28} x2={x0 + 130 + (110 + rnd(`${seed}${i}`) * 80) * q} y2={690 + i * 28} stroke={C.line} strokeWidth={4} /></g>;
  });
  const lit = prog(f, t28, 12);
  return (
    <AbsoluteFill>
      <Kicker text="THE ORDER BOOK" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g transform={`translate(0 ${Math.sin(f / 14) * 5})`} strokeLinejoin="round">
          <path d={`M92 ${yT + 30} L918 ${yT + 30} L918 ${yB + 46} L92 ${yB + 46} Z`} fill={C.obsidian} stroke={C.goldLo} strokeWidth={5} />
          <path d={page(-1, 1)} fill={FILL} stroke={C.gold} strokeWidth={4} />
          <path d={page(1, 1)} fill={FILL} stroke={C.gold} strokeWidth={4} />
          {rows(-1, 'lf', 0.8, 1)}
          {rows(1, `rt${cur}`, 1, cur === 0 ? prog(f, -16, 30) : prog(f, flips[cur - 1] + 10, 34))}
          {/* page in flight */}
          {ps.map((p, i) => (p > 0.001 && p < 0.999 ? <path key={i} d={page(1, Math.cos(p * Math.PI))} fill={C.navy2} stroke={C.goldHi} strokeWidth={4} /> : null))}
          <line x1={sp} y1={yT + 26} x2={sp} y2={yB + 40} stroke={C.goldLo} strokeWidth={5} />
          {/* ribbon and pen */}
          <path d={`M${sp + 6} ${yB + 30} C${sp + 20} ${yB + 70} ${sp - 6 + Math.sin(f / 9) * 8} ${yB + 80} ${sp + 12 + Math.sin(f / 9) * 10} ${yB + 112}`} stroke={C.gold} strokeWidth={9} fill="none" />
        </g>
      </svg>
      <Label x={130} y={596} w={340} size={26} color={DIM} text={'ORDERS\nAHEAD'} o={1} />
      <Big x={530} y={584} w={360} size={96} align="center" text={years[cur]} color={cur === 2 ? C.goldHi : C.white} o={cl(1 - ps.reduce((m, p) => Math.max(m, p > 0.01 && p < 0.5 ? 1 : 0), 0))} s={pulse(f, t28 + 4, 0.14)} />
      <Label x={70} y={420} w={870} size={30} align="left" color={C.white} text={lit > 0 ? 'OPEN UNTIL: 2028' : 'OPEN UNTIL: …'} o={1} />
      <Source text="“OUR ORDER BOOK NOW REACHES INTO 2028”, CEO, 3 NOV 2026" at={Math.min(tInto, 10)} y={1110} />
    </AbsoluteFill>
  );
};

const S5: React.FC<{tEarns: number; tMore: number}> = ({tEarns, tMore}) => {
  const f = useCurrentFrame();
  const up = prog(f, tEarns - 4, 30);
  const base = 1010, H = 84 + 146 * up + Math.sin(f / 6) * 2;
  const deck = base - H;
  const n = Math.round(417 + 23 * up);
  return (
    <AbsoluteFill>
      <Kicker text="REVENUE PER CAR SHIPPED" at={0} />
      <Big x={70} y={396} w={600} size={130} text={`€${n}K`} color={up > 0.6 ? C.goldHi : C.white} o={1} s={pulse(f, tMore + 8, 0.08)} />
      <Label x={560} y={420} w={380} align="left" size={26} color={C.white} text={'2024: €417K\n2025: €440K'} o={1} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* workshop floor and scissor lift */}
        <line x1={70} y1={base + 16} x2={940} y2={base + 16} stroke={C.line} strokeWidth={4} />
        {[0, 1].map((k) => { const y0 = base - (H / 2) * k, y1 = base - (H / 2) * (k + 1); const w = 300 - 60 * up; return <g key={k} stroke={C.white} strokeWidth={9} strokeLinecap="round"><line x1={540 - w} y1={y0} x2={540 + w} y2={y1} /><line x1={540 + w} y1={y0} x2={540 - w} y2={y1} /><circle cx={540} cy={(y0 + y1) / 2} r={9} fill={C.goldHi} stroke="none" /></g>; })}
        <rect x={190} y={deck - 16} width={700} height={18} rx={5} fill={FILL} stroke={C.gold} strokeWidth={4} />
        <rect x={190} y={base} width={700} height={16} rx={5} fill={FILL} stroke={C.gold} strokeWidth={4} />
        <g style={{filter: up > 0.5 ? GLOW : undefined}}><Coupe x={236} y={deck - 16 - 216} s={1} spin={up > 0 && up < 1 ? 1.5 : 0} /></g>
        {/* height ruler */}
        <g stroke={C.goldLo} strokeWidth={3}>
          <line x1={120} y1={640} x2={120} y2={1010} />
          {Array.from({length: 11}, (_, i) => <line key={i} x1={120} y1={1010 - i * 37} x2={i % 5 ? 136 : 150} y2={1010 - i * 37} />)}
        </g>
        <path d={`M158 ${deck - 8} L184 ${deck - 20} L184 ${deck + 4} Z`} fill={C.goldHi} />
        {/* rising arrows keep the scene moving before the lift starts */}
        {[0, 1, 2].map((i) => { const q = ((f * 2.4 + i * 60) % 180); return <path key={i} d={`M905 ${980 - q} L920 ${962 - q} L935 ${980 - q}`} stroke={C.goldHi} strokeWidth={5} fill="none" opacity={Math.sin((q / 180) * Math.PI)} />; })}
      </svg>
      <Source text="CAR, EXTRAS AND PARTS REVENUE ÷ CARS SHIPPED, OUR CALCULATION FROM FERRARI FY2025 RESULTS" at={2} y={1070} />
    </AbsoluteFill>
  );
};

const S6: React.FC<{tPers: number; tPaint: number; tSt: number; tCf: number}> = ({tPers, tPaint, tSt, tCf}) => {
  const f = useCurrentFrame();
  const pp = interpolate(f, [tPaint - 6, tPaint + 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const gx = 120 + 790 * pp;
  const st = prog(f, tSt - 6, 26);
  const cf = prog(f, tCf - 6, 24);
  const plate = prog(f, tPers - 4, 10);
  const tiles: [string, number][] = [['PAINT', pp], ['STITCHING', st], ['CARBON FIBER', cf]];
  return (
    <AbsoluteFill>
      <Kicker text="NO TWO LEAVE ALIKE" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <clipPath id="sprayed"><rect x={0} y={0} width={gx - 120} height={900} transform="translate(0 0)" /></clipPath>
          <linearGradient id="pnt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.goldHi} /><stop offset="0.55" stopColor={C.gold} /><stop offset="1" stopColor={C.goldLo} /></linearGradient>
          <pattern id="weave" width={24} height={24} patternUnits="userSpaceOnUse"><rect width={24} height={24} fill="#0B1420" /><rect width={12} height={12} fill="#3A5478" /><rect x={12} y={12} width={12} height={12} fill="#3A5478" /><path d="M0 6 H12 M12 18 H24" stroke="#8FB4E8" strokeWidth={1.4} opacity={0.6} /><path d="M18 0 V12 M6 12 V24" stroke="#8FB4E8" strokeWidth={1.4} opacity={0.35} /></pattern>
        </defs>
        <g transform="translate(120 450)">
          <Coupe x={0} y={0} s={1.26} p={prog(f, -14, 26)} col={C.white} />
          <g clipPath="url(#sprayed)"><Coupe x={0} y={0} s={1.26} col={C.goldHi} fill="url(#pnt)" /></g>
          {/* carbon parts appear on the car too: sill and rear intake */}
          <path d="M250 190 L512 190 L520 206 L244 206 Z" fill="url(#weave)" stroke={C.goldHi} strokeWidth={2} opacity={cf} />
        </g>
        {/* spray gun */}
        {pp > 0 && pp < 1 && <g transform={`translate(${gx} ${456 + Math.sin(f / 3) * 16})`} stroke={C.white} strokeWidth={4} fill={FILL} strokeLinejoin="round">
          <path d="M-16 -30 L40 -30 L40 -10 L14 -6 L8 34 L-14 34 L-8 -8 L-16 -10 Z" /><rect x={-2} y={-62} width={30} height={30} rx={5} />
          {Array.from({length: 14}, (_, i) => <circle key={i} cx={-24 - rnd(`s${i}${f % 5}`) * 50} cy={-20 + (rnd(`t${i}${f % 7}`) - 0.3) * 190} r={2.5} fill={C.goldHi} stroke="none" opacity={0.8} />)}
        </g>}
        <line x1={110} y1={725} x2={920} y2={725} stroke={C.line} strokeWidth={3} />
        {/* three option tiles */}
        {tiles.map(([, p], i) => { const x = 78 + i * 291; return <rect key={i} x={x} y={790} width={272} height={220} rx={10} fill={FILL} stroke={p > 0.05 ? C.goldHi : C.line} strokeWidth={p > 0.05 ? 4 : 2.5} />; })}
        {/* paint chips fan */}
        {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(214 984) rotate(${(-33 + i * 22) * (0.45 + 0.55 * prog(f, tPaint - 12, 20)) + Math.sin(f / 12 + i) * 1.5})`}><rect x={-24} y={-166} width={48} height={150} rx={6} fill={[C.goldLo, C.gold, C.goldHi, C.white][i]} opacity={0.35 + 0.65 * Math.min(1, pp * 2)} stroke={C.obsidian} strokeWidth={2} /></g>)}
        {/* stitching across a leather panel */}
        <g fill="none" strokeLinecap="round">
          <path d="M392 826 C440 880 440 930 398 988 M612 826 C566 880 566 930 608 988" stroke={C.line} strokeWidth={3} />
          {[-1, 1].map((k) => Array.from({length: 9}, (_, i) => { const y = 828 + i * 18; const cv = 34 * Math.sin(((y - 826) / 162) * Math.PI); const x = k < 0 ? 408 + cv : 596 - cv; return <line key={`${k}${i}`} x1={x - 8} y1={y} x2={x + 8} y2={y + 12} stroke={C.goldHi} strokeWidth={5} opacity={st * 9 > i ? 1 : 0.12} />; }))}
          {st > 0 && st < 1 && <path d={`M${470} ${828 + st * 150} l46 -34`} stroke={C.white} strokeWidth={5} />}
          {[0, 1, 2].map((i) => <line key={i} x1={470 + i * 34} y1={846} x2={470 + i * 34} y2={970} stroke={C.line} strokeWidth={2.5} />)}
        </g>
        {/* carbon weave fills its tile */}
        <rect x={672} y={802} width={248} height={196 * cf} fill="url(#weave)" />
        <path d={`M672 ${802 + ((f * 4) % 196)} h248`} stroke={C.goldHi} strokeWidth={2} opacity={cf > 0.9 ? 0.5 : 0.15} />
        {/* build plate */}
        <g transform={`translate(826 352) rotate(${-6 + 2 * Math.sin(f / 10)}) scale(${0.6 + 0.4 * plate})`} opacity={plate}>
          <rect x={-110} y={-40} width={220} height={80} rx={10} fill={C.gold} stroke={C.goldHi} strokeWidth={3} />
          <text x={0} y={14} textAnchor="middle" fontFamily={MONO} fontSize={40} fontWeight={500} letterSpacing={4} fill={C.obsidian}>1 OF 1</text>
        </g>
      </svg>
      {tiles.map(([t, p], i) => <Label key={t} x={78 + i * 291} y={1024} w={272} size={25} ls={2} color={p > 0.05 ? C.goldHi : DIM} text={t} o={1} />)}
      <Source text="FERRARI ANNUAL REPORT 2025: “100% OF OUR CLIENTS’ CARS ARE UNIQUELY PERSONALIZED”" at={4} y={1090} />
    </AbsoluteFill>
  );
};

const S7: React.FC<{tExtras: number; t21: number; tRev: number}> = ({tExtras, t21, tRev}) => {
  const f = useCurrentFrame();
  const s = 1.3, X = 100, Y = 660;
  const fillP = prog(f, tExtras - 4, Math.max(20, t21 - tExtras + 10));
  const split = 34 * prog(f, t21 + 2, 14);
  const cutX = 10 + 600 * 0.21;
  const scan = ((f * 9) % 900);
  return (
    <AbsoluteFill>
      <Kicker text="THE EXTRAS · JUL–SEP 2026" at={0} />
      <Big x={70} y={398} w={560} size={158} text="21%+" o={prog(f, t21 - 4, 8)} s={pulse(f, t21 + 4, 0.1)} />
      {f < t21 - 2 && <Big x={70} y={398} w={560} size={170} text="?%" color={DIM} o={(0.55 + 0.35 * Math.sin(f / 6)) * (1 - prog(f, t21 - 6, 6))} />}
      <Label x={612} y={424} w={330} align="left" size={26} color={C.white} text={'OF CAR AND\nPARTS REVENUE\nIS EXTRAS'} o={0.6 + 0.4 * prog(f, tRev - 8, 10)} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <clipPath id="sl"><rect x={-20} y={-20} width={cutX + 20} height={260} /></clipPath>
          <clipPath id="sr"><rect x={cutX} y={-20} width={700} height={260} /></clipPath>
          <clipPath id="sf"><rect x={-20} y={-20} width={(cutX + 20) * fillP} height={260} /></clipPath>
        </defs>
        <g transform={`translate(${X + 10} ${Y})`}>
          <g transform={`translate(${split * 0.6} 0) scale(${s})`}><g clipPath="url(#sr)"><Coupe x={0} y={0} col={C.white} p={prog(f, -14, 26)} /></g></g>
          <g transform={`translate(${-split * 0.5} 0) scale(${s})`} style={{filter: f > t21 ? GLOW : undefined}}>
            <g clipPath="url(#sl)"><Coupe x={0} y={0} col={C.white} p={prog(f, -14, 26)} /></g>
            <g clipPath="url(#sf)"><g clipPath="url(#sl)"><Coupe x={0} y={0} col={C.goldHi} fill={C.gold} /></g></g>
          </g>
        </g>
        {/* cutting line */}
        <line x1={X + 10 + cutX * s} y1={620} x2={X + 10 + cutX * s} y2={980} stroke={C.goldHi} strokeWidth={3} strokeDasharray="14 10" strokeDashoffset={f * 2} />
        {/* scanner */}
        <path d={`M${70 + Math.min(870, scan)} 650 V960`} stroke={C.goldHi} strokeWidth={2} opacity={0.25} />
        {/* coins lift off the gold slice */}
        {Array.from({length: 7}, (_, i) => { const q = ((f * 2.6 + i * 37) % 260); const o = f > tExtras ? Math.sin((q / 260) * Math.PI) : 0; return <g key={i} opacity={o} transform={`translate(${110 + rnd(`cx${i}`) * 130} ${690 - q * 0.42})`}><ellipse rx={13} ry={13 * Math.abs(Math.cos(f / 8 + i)) + 2} fill={C.gold} stroke={C.goldHi} strokeWidth={2.5} /></g>; })}
        <g stroke={C.goldLo} strokeWidth={3}><path d={`M${X + 6} 990 v18 h${cutX * s - 8} v-18`} fill="none" /></g>
        <g stroke={C.line} strokeWidth={3}><path d={`M${X + 30 + cutX * s} 990 v18 H930 v-18`} fill="none" /></g>
      </svg>
      <Label x={70} y={1018} w={230} size={26} color={C.goldHi} text="EXTRAS" o={1} />
      <Label x={330} y={1018} w={600} size={26} color={C.white} text="CARS AND SPARE PARTS" o={1} />
      <Source text="CFO, Q3 2026 EARNINGS CALL, 3 NOV 2026 · CARS AND SPARE PARTS REVENUE" at={2} y={1090} />
    </AbsoluteFill>
  );
};

const S8: React.FC<{tRare: number; tProfit: number; t12: number; t21: number}> = ({tRare, tProfit, t12, t21}) => {
  const f = useCurrentFrame();
  const un = prog(f, tRare - 6, 30);
  const v = 1.888 + (2.11 - 1.888) * prog(f, tProfit - 4, Math.max(16, t12 - tProfit + 18));
  const cx = 505, cy = 930, r = 262;
  const ang = (x: number) => -180 + ((x - 1.6) / 0.8) * 180;
  const pt = (x: number, rr: number): [number, number] => { const a = (ang(x) * Math.PI) / 180; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; };
  const jit = Math.sin(f / 1.7) * 0.004 + Math.sin(f / 5) * 0.004;
  const [nx, ny] = pt(v + jit, r - 46);
  const [ax, ay] = pt(1.888, r - 18); const [bx, by] = pt(Math.max(1.889, v), r - 18);
  return (
    <AbsoluteFill>
      <Kicker text="OPERATING PROFIT, 2025" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* a covered car is unveiled */}
        <g style={{filter: un > 0.5 ? GLOW : undefined}}><Coupe x={300} y={424} s={0.66} col={C.goldHi} p={1} spin={9} /></g>
        {Array.from({length: 6}, (_, i) => { const q = (f * 11 + i * 160) % 870; return <line key={i} x1={70 + q} y1={600} x2={Math.min(940, 130 + q)} y2={600} stroke={C.goldLo} strokeWidth={4} opacity={0.8 * un} />; })}
        <g transform={`translate(${un * 215} ${-un * 50}) `} opacity={1 - prog(f, tRare + 14, 14)}>
          <path d={`M292 566 C290 500 ${352 + Math.sin(f / 8) * 4} 470 430 436 C500 ${420 + Math.sin(f / 9) * 4} 556 440 596 474 C650 486 712 500 716 566 C690 ${574 + Math.sin(f / 5) * 4} 660 560 630 570 C590 576 560 560 520 570 C470 578 440 560 400 570 C360 577 330 560 292 566 Z`} fill="#22395A" stroke={C.white} strokeWidth={4} strokeLinejoin="round" />
          <path d="M400 470 C420 510 410 540 400 566 M520 440 C530 500 524 540 520 566 M610 486 C624 520 630 540 630 566" stroke={C.white} strokeWidth={2} opacity={0.5} fill="none" />
        </g>
        <line x1={270} y1={572} x2={740} y2={572} stroke={C.line} strokeWidth={3} />
        {/* tachometer */}
        <path d={`M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke={C.gold} strokeWidth={6} {...draw(prog(f, -8, 26))} />
        {Array.from({length: 33}, (_, i) => { const x = 1.6 + i * 0.025; const mj = i % 8 === 0; const [x1, y1] = pt(x, r - 8); const [x2, y2] = pt(x, r - (mj ? 36 : 20)); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={x > 1.888 && x <= v ? C.goldHi : C.white} strokeWidth={mj ? 5 : 2.5} opacity={mj ? 1 : 0.6} />; })}
        {[1.6, 1.8, 2.0, 2.2, 2.4].map((x) => { const [tx, ty] = pt(x, r - 66); return <text key={x} x={tx} y={ty + 8} textAnchor="middle" fontFamily={MONO} fontSize={24} fill={DIM}>{x.toFixed(1)}</text>; })}
        <path d={`M${ax} ${ay} A${r - 18} ${r - 18} 0 0 1 ${bx} ${by}`} stroke={C.goldHi} strokeWidth={20} fill="none" opacity={0.75} />
        <g style={{filter: GLOW}} strokeLinecap="round"><line x1={cx} y1={cy} x2={nx} y2={ny} stroke={C.goldHi} strokeWidth={9} /><circle cx={cx} cy={cy} r={18} fill={C.goldHi} /></g>
      </svg>
      <Label x={70} y={520} w={215} size={24} align="left" color={C.goldHi} text={'RARER\nMODELS'} o={prog(f, tRare, 10)} />
      <Big x={70} y={960} w={430} size={92} align="center" text={`€${v.toFixed(2)}B`} o={1} s={pulse(f, t21 + 4, 0.08)} />
      <Big x={510} y={960} w={430} size={92} align="center" text="+12%" o={prog(f, t12 - 4, 8)} s={pulse(f, t12 + 4, 0.12)} />
      {f < t12 + 4 && <Label x={510} y={985} w={430} size={26} color={DIM} text="VS. 2024" o={1 - prog(f, t12 - 8, 6)} />}
      <Source text="FERRARI FY2025 RESULTS (EBIT): MAINLY PRODUCT MIX, PLUS RACING AND LIFESTYLE" at={2} y={1090} />
    </AbsoluteFill>
  );
};

const S9: React.FC<{tCars: number; tSell: number; tCar: number; end: number}> = ({tCars, tSell, tCar, end}) => {
  const f = useCurrentFrame();
  const strike = prog(f, tCars, 12);
  const grow = prog(f, tSell - 4, Math.max(20, tCar - tSell + 10));
  const lit = prog(f, tCar, 12);
  const out = prog(f, end - 42, 14);
  const s = 0.78 + 0.06 * prog(f, 0, 40) + 0.48 * grow;
  const y = 900 - 216 * s;
  const call = (i: number) => prog(f, tSell + 6 + i * 5, 12);
  return (
    <AbsoluteFill>
      <Kicker text="THE BLUEPRINT" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* more cars: a row of plain cars, struck out */}
        <g opacity={1 - 0.55 * grow}>
          {Array.from({length: 7}, (_, i) => <Mini key={i} x={86 + ((i * 122 + f * 1.6) % 854) - (((i * 122 + f * 1.6) % 854) > 762 ? 0 : 0)} y={440} s={1} o={cl((((i * 122 + f * 1.6) % 854)) / 40) * cl((764 - ((i * 122 + f * 1.6) % 854)) / 40)} />)}
          <line x1={78} y1={486} x2={932} y2={486} stroke={C.line} strokeWidth={3} />
          <line x1={78} y1={466} x2={78 + 854 * strike} y2={466} stroke={C.goldHi} strokeWidth={7} strokeLinecap="round" />
        </g>
        {/* more car: one machine grows and gains detail */}
        <g style={{filter: lit > 0.3 ? GLOW : undefined}}><Coupe x={505 - 310 * s} y={y} s={s} spin={10} col={lit > 0.3 ? C.goldHi : C.gold} /></g>
        <Road y={900 + 4} v={14} />
        {[[230, 730, 150, 620], [470, 655, 470, 590], [700, 720, 800, 620]].map(([x0, y0, x1, y1], i) => { const p = call(i); return <g key={i} opacity={p}><path d={`M${x0} ${y0} L${x0 + (x1 - x0) * p} ${y0 + (y1 - y0) * p}`} stroke={C.gold} strokeWidth={3} /><circle cx={x0} cy={y0} r={7} fill={C.goldHi} /></g>; })}
      </svg>
      <Label x={70} y={512} w={870} size={26} color={DIM} text="MORE CARS" o={1 - call(0)} />
      <Label x={70} y={580} w={170} size={24} color={C.goldHi} text="PAINT" o={call(0)} />
      <Label x={385} y={552} w={180} size={24} color={C.goldHi} text="STITCHING" o={call(1)} />
      <Label x={696} y={580} w={230} size={24} ls={2} color={C.goldHi} text="CARBON FIBER" o={call(2)} />
      <Big x={70} y={970} w={870} size={92} align="center" text="MORE CAR" o={lit * (1 - out)} s={pulse(f, tCar + 5, 0.1)} />
      <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 1000, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.gold, opacity: out}}>CORPORATE BLUEPRINT</div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const FerrariFewerCars: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tFewer={WT('L1', 'fewer')} tMore={WT('L1', 'more')} />,
    <S2 tNum={r(1, WT('L2', '13,640'))} tToy={r(1, WT('L2', 'toyota'))} tHalf={r(1, WT('L2', 'half'))} />,
    <S3 tKeeps={r(2, WT('L3', 'keeps'))} tLow={r(2, WT('L3', 'low'))} tDemand={r(2, WT('L3', 'demand'))} />,
    <S4 tBook={r(3, WT('L4', 'book'))} tInto={r(3, WT('L4', 'into'))} t28={r(3, WT('L4', '2028'))} />,
    <S5 tEarns={r(4, WT('L5', 'earns'))} tMore={r(4, WT('L5', 'more'))} />,
    <S6 tPers={r(5, WT('L6', 'personalized'))} tPaint={r(5, WT('L6', 'paint'))} tSt={r(5, WT('L6', 'stitching'))} tCf={r(5, WT('L6', 'carbon'))} />,
    <S7 tExtras={r(6, WT('L7', 'extras'))} t21={r(6, WT('L7', '21%'))} tRev={r(6, WT('L7', 'revenue'))} />,
    <S8 tRare={r(7, WT('L8', 'rarer'))} tProfit={r(7, WT('L8', '2025'))} t12={r(7, WT('L8', '12%'))} t21={r(7, WT('L8', '€2.1'))} />,
    <S9 tCars={r(8, WT('L9', 'cars'))} tSell={r(8, WT('L9', 'selling', 1))} tCar={r(8, WT('L9', 'car', 1))} end={durationInFrames - cut[8]} />,
  ];
  const glowY = [800, 780, 780, 760, 820, 640, 800, 860, 760];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.10 - 0.05 * speech(fr));
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + (i === 8 ? 40 : 10), 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.1}px) scale(${1 + (f - cut[i]) * 0.00015})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/ferrari-fewer-cars/vo.wav')} />
      <Audio src={staticFile('sfx/px_suspense-cinematic.mp3')} volume={music} />
      {[1, 2, 4, 8].map((i) => <SFX key={i} at={cut[i] - 22} file="whoosh.wav" vol={0.06} />)}
      <SFX at={WT('L1', 'more')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L2', 'half')} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L3', 'low')} file="stamp.wav" vol={0.07} />
      <SFX at={WT('L4', '2028')} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L6', 'personalized')} file="stamp.wav" vol={0.07} />
      <SFX at={WT('L7', '21%')} file="shimmer.wav" vol={0.11} />
      <SFX at={WT('L8', '12%')} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L9', 'car', 1) + 14} file="shimmer.wav" vol={0.10} />
    </AbsoluteFill>
  );
};
