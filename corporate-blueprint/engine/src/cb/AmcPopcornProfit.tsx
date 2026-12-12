// Corporate Blueprint #015 — How AMC really makes money: the popcorn counter keeps more than the tickets
// (AMC Entertainment Holdings Form 10-K for FY2025 (year ended 31 Dec 2025), U.S. Markets segment:
//  admissions $1,992.0m, food and beverage $1,335.5m, film exhibition costs $1,020.5m (51.2% of admissions),
//  food and beverage costs $241.2m (18.1% of F&B revenues); consolidated net loss $632.4m.
//  Our arithmetic: tickets less film costs $971.5m; F&B less F&B costs $1,094.3m.
//  Cross-check: Form 10-Q for Q2 2026 (U.S. film costs 51.0%, F&B costs 18.7%); Sherwood News 27 Aug 2023 (H1 2023 F&B cost margin 81%).)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './amc-popcorn-profit.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
export const AMC_FRAMES = Math.round(vo.total * FPS) + 18;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().replace(/[^a-z0-9$.,%'-]/g, '').startsWith(w.toLowerCase()));
  const x = xs[Math.min(nth, xs.length - 1)];
  return Math.round((x ? x.s : ln.start) * FPS);
};
const LS = (id: string) => Math.round(vo.lines.find((l) => l.id === id)!.start * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';
const WGLOW = 'drop-shadow(0 0 10px rgba(244,241,234,0.45))';
const DIM = 'rgba(244,241,234,0.6)';
const FILL = 'rgba(19,35,58,0.95)';

const Label: React.FC<{x: number; y: number; w?: number; text: string; o: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; font?: string; weight?: number; ls?: number}> = ({x, y, w = 300, text, o, color = C.gold, size = 24, align = 'center', font = MONO, weight = 500, ls = 4}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.3, whiteSpace: 'pre-line'}}>{text}</div>
);
// big money figure: Inter for the ¢ glyph (Instrument Serif has none)
const Big: React.FC<{x: number; y: number; text: string; o: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; s?: number}> = ({x, y, text, o, color = C.goldHi, size = 130, w = 400, align = 'left', s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: -2, color, opacity: o, transform: `scale(${s})`, transformOrigin: align === 'left' ? '0% 60%' : '50% 60%', textShadow: color === C.goldHi ? '0 0 26px rgba(243,223,169,0.35)' : '0 0 20px rgba(0,0,0,0.6)'}}>{text}</div>
);

// ---------- drawings (original, generic: no brand marks, no real cinemas, no known characters) ----------
// popcorn bucket: x centre, y bottom; tapered, striped, with a heap of kernels
const Bucket: React.FC<{x: number; y: number; s?: number; col?: string; p?: number; heap?: number}> = ({x, y, s = 1, col = C.gold, p = 1, heap = 1}) => {
  const f = useCurrentFrame();
  const top = y - 230 * s, wt = 120 * s, wb = 85 * s;
  const stripes = [-0.6, -0.2, 0.2, 0.6];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* heap of kernels */}
      <g opacity={cl(p * 2 - 0.6) * heap}>
        {Array.from({length: 17}, (_, i) => {
          const a = rnd(`k${i}`), b = rnd(`kk${i}`);
          const kx = x + (a - 0.5) * 2 * wt * 0.92, ky = top - 8 * s - (1 - Math.abs(a - 0.5) * 2) * 52 * s * (0.6 + 0.4 * b) + 6 * s * Math.sin(f / 13 + i);
          const r = (19 + 9 * b) * s;
          return <path key={i} d={`M${kx - r} ${ky} q${r * 0.3} ${-r * 0.9} ${r} ${-r * 0.7} q${r * 0.7} ${-r * 0.2} ${r} ${r * 0.7} q${r * 0.2} ${r * 0.8} ${-r} ${r * 0.8} q${-r * 0.9} 0 ${-r} ${-r * 0.8} Z`} fill={FILL} stroke={col} strokeWidth={2.5} />;
        })}
      </g>
      <path d={`M${x - wt} ${top} L${x - wb} ${y} L${x + wb} ${y} L${x + wt} ${top} Z`} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} stroke={col} strokeWidth={4} {...draw(p)} />
      {stripes.map((k, i) => (
        <line key={i} x1={x + k * wt} y1={top + 6} x2={x + k * wb} y2={y - 6} stroke={col} strokeWidth={10} opacity={0.35 * cl(p * 2 - 1)} />
      ))}
      <path d={`M${x - wt - 6 * s} ${top} L${x + wt + 6 * s} ${top}`} stroke={col} strokeWidth={6} opacity={p} />
    </g>
  );
};
// popping kernels flying up from (x,y)
const Pops: React.FC<{x: number; y: number; s?: number; n?: number; o?: number; rate?: number}> = ({x, y, s = 1, n = 7, o = 1, rate = 1}) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {Array.from({length: n}, (_, i) => {
        const per = 34 + 9 * (i % 3);
        const q = ((f * rate + i * 13) % per) / per;
        const dx = (rnd(`px${i}`) - 0.5) * 220 * s, h = (90 + 90 * rnd(`ph${i}`)) * s;
        const px = x + dx * q, py = y - h * Math.sin(q * Math.PI) - 20 * s;
        const r = 11 * s * (0.6 + 0.4 * Math.sin(q * Math.PI));
        return <circle key={i} cx={px} cy={py} r={r} fill={C.goldHi} opacity={interpolate(q, [0, 0.1, 0.8, 1], [0, 0.9, 0.9, 0])} />;
      })}
    </g>
  );
};
// cinema ticket with a serrated tear line; x,y top-left; tear in [0,1] separates the stub
const Tix: React.FC<{x: number; y: number; w?: number; col?: string; p?: number; tear?: number; rot?: number; text?: string; noStub?: boolean}> = ({x, y, w = 300, col = C.white, p = 1, tear = 0, rot = 0, text = 'ADMIT ONE', noStub = false}) => {
  const h = w * 0.46, cut = w * 0.68, n = h * 0.12;
  const body = `M${x + n} ${y} H${x + cut} V${y + h} H${x + n} A${n} ${n} 0 0 0 ${x} ${y + h - n} V${y + n} A${n} ${n} 0 0 0 ${x + n} ${y} Z`;
  const stub = `M${x + cut} ${y} H${x + w - n} A${n} ${n} 0 0 0 ${x + w} ${y + n} V${y + h - n} A${n} ${n} 0 0 0 ${x + w - n} ${y + h} H${x + cut} Z`;
  const zig = Array.from({length: 9}, (_, i) => `${i ? 'L' : 'M'}${x + cut + (i % 2 ? 5 : -5)} ${y + (i * h) / 8}`).join(' ');
  return (
    <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`} strokeLinejoin="round" fill="none" stroke={col} strokeWidth={3.5}>
      <path d={body} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} {...draw(p)} />
      <g transform={`translate(${tear * 170} ${tear * -60}) rotate(${tear * 18} ${x + cut} ${y + h / 2})`} opacity={noStub ? 0 : 1}>
        <path d={stub} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} {...draw(p)} />
        <text x={x + (cut + w) / 2} y={y + h * 0.58} textAnchor="middle" fontFamily={MONO} fontSize={w * 0.07} fill={col} stroke="none" opacity={cl(p * 2 - 1)}>No.</text>
      </g>
      <path d={zig} strokeWidth={2} strokeDasharray="4 5" opacity={cl(p * 2 - 1) * (1 - tear)} />
      <text x={x + cut / 2} y={y + h * 0.46} textAnchor="middle" fontFamily={MONO} fontSize={w * 0.075} letterSpacing={3} fill={col} stroke="none" opacity={cl(p * 2 - 1)}>{text}</text>
      <line x1={x + cut * 0.2} y1={y + h * 0.66} x2={x + cut * 0.8} y2={y + h * 0.66} strokeWidth={2} opacity={0.5 * cl(p * 2 - 1)} />
    </g>
  );
};
// film canister seen from the front: x,y centre
const Can: React.FC<{x: number; y: number; r?: number; col?: string; p?: number; rot?: number}> = ({x, y, r = 90, col = C.white, p = 1, rot = 0}) => (
  <g fill="none" stroke={col} strokeLinecap="round">
    <circle cx={x} cy={y} r={r} strokeWidth={4} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} {...draw(p)} />
    <circle cx={x} cy={y} r={r * 0.78} strokeWidth={1.5} opacity={0.6 * p} />
    <g transform={`rotate(${rot} ${x} ${y})`} opacity={cl(p * 2 - 1)}>
      {[0, 120, 240].map((a) => {
        const t = (a * Math.PI) / 180;
        return <path key={a} d={`M${x + r * 0.2 * Math.cos(t)} ${y + r * 0.2 * Math.sin(t)} A${r * 0.55} ${r * 0.55} 0 0 1 ${x + r * 0.62 * Math.cos(t + 0.9)} ${y + r * 0.62 * Math.sin(t + 0.9)}`} strokeWidth={r * 0.16} opacity={0.5} />;
      })}
      <circle cx={x} cy={y} r={r * 0.12} strokeWidth={3} />
    </g>
  </g>
);
// one-dollar note: x,y top-left; splitAt (0..1) draws a cut line; shift slides the left part away
const Note: React.FC<{x: number; y: number; w?: number; h?: number; col?: string; p?: number; splitAt?: number; cutP?: number; leftTf?: string; leftO?: number; leftCol?: string}> = ({x, y, w = 760, h = 300, col = C.gold, p = 1, splitAt = 0.5, cutP = 0, leftTf = '', leftO = 1, leftCol = C.white}) => {
  const sx = x + w * splitAt;
  return (
    <g strokeLinejoin="round" fill="none">
      <g transform={leftTf} opacity={leftO}>
        <rect x={x} y={y} width={w * splitAt} height={h} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} stroke={cutP > 0.99 ? leftCol : col} strokeWidth={4} {...draw(p)} />
        <ellipse cx={x + w * 0.22} cy={y + h / 2} rx={h * 0.26} ry={h * 0.32} stroke={cutP > 0.99 ? leftCol : col} strokeWidth={2.5} opacity={cl(p * 2 - 1)} />
        <text x={x + w * 0.22} y={y + h * 0.6} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={h * 0.3} fill={cutP > 0.99 ? leftCol : col} opacity={cl(p * 2 - 1)}>$1</text>
      </g>
      <rect x={sx} y={y} width={w * (1 - splitAt)} height={h} fill={FILL} fillOpacity={cl(p * 2 - 0.8)} stroke={col} strokeWidth={4} {...draw(p)} />
      <rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} stroke={col} strokeWidth={1.5} opacity={0.45 * cl(p * 2 - 1) * (1 - cl(cutP * 3))} />
      <text x={x + w * 0.8} y={y + h * 0.6} textAnchor="middle" fontFamily={MONO} fontSize={h * 0.13} letterSpacing={6} fill={col} opacity={cl(p * 2 - 1)}>ONE</text>
      {/* the cut line */}
      <line x1={sx} y1={y - 30} x2={sx} y2={y - 30 + (h + 60) * cutP} stroke={C.goldHi} strokeWidth={3} strokeDasharray="12 8" opacity={cutP > 0 && cutP < 1 ? 1 : 0} />
    </g>
  );
};
// snack counter with a popcorn kettle, a cup and a candy box: x centre, y = counter top
const Counter: React.FC<{x: number; y: number; p?: number}> = ({x, y, p = 1}) => {
  const f = useCurrentFrame();
  const o = cl(p * 2 - 1);
  return (
    <g strokeLinejoin="round" strokeLinecap="round" fill="none">
      <path d={`M${x - 400} ${y} H${x + 400}`} stroke={C.gold} strokeWidth={6} {...draw(p)} />
      <rect x={x - 380} y={y} width={760} height={150} stroke={C.line} strokeWidth={3} fill={FILL} opacity={o} />
      {Array.from({length: 5}, (_, i) => <line key={i} x1={x - 380 + i * 190} y1={y + 12} x2={x - 380 + i * 190} y2={y + 138} stroke={C.line} strokeWidth={2} opacity={o} />)}
      {/* popcorn machine: glass box with kettle */}
      <g opacity={o}>
        <rect x={x - 330} y={y - 300} width={260} height={300} stroke={C.gold} strokeWidth={4} fill="rgba(19,35,58,0.7)" />
        <path d={`M${x - 340} ${y - 300} L${x - 200} ${y - 350} L${x - 60} ${y - 300}`} stroke={C.gold} strokeWidth={4} />
        <path d={`M${x - 245} ${y - 250} q35 -30 70 0 v26 h-70 Z`} stroke={C.goldHi} strokeWidth={3} fill={FILL} transform={`rotate(${8 * Math.sin(f / 9)} ${x - 210} ${y - 240})`} />
        <path d={`M${x - 320} ${y - 10} q40 -60 80 -30 q40 -50 80 -10 q40 -40 80 0 v40 h-240 Z`} stroke={C.gold} strokeWidth={2.5} fill="rgba(212,175,106,0.18)" />
      </g>
      <Pops x={x - 210} y={y - 220} s={0.55} n={8} o={o} rate={1.3} />
      {/* cup with straw */}
      <g opacity={o} stroke={C.white} strokeWidth={3.5}>
        <path d={`M${x + 20} ${y - 190} L${x + 40} ${y} L${x + 120} ${y} L${x + 140} ${y - 190} Z`} fill={FILL} />
        <path d={`M${x + 10} ${y - 190} H${x + 150}`} strokeWidth={6} />
        <path d={`M${x + 90} ${y - 190} L${x + 110} ${y - 260} L${x + 135} ${y - 262}`} />
        <path d={`M${x + 32} ${y - 110} H${x + 128}`} strokeWidth={2} opacity={0.5} />
      </g>
      {/* candy box */}
      <g opacity={o} stroke={C.white} strokeWidth={3.5}>
        <rect x={x + 200} y={y - 130} width={140} height={130} fill={FILL} />
        <path d={`M${x + 215} ${y - 95} h110 M${x + 215} ${y - 70} h80`} strokeWidth={2} opacity={0.6} />
        {[0, 1, 2].map((i) => <circle key={i} cx={x + 235 + i * 35} cy={y - 32} r={10} fill={C.white} fillOpacity={0.25} strokeWidth={2} />)}
      </g>
    </g>
  );
};
// theatre facade with a marquee of blinking bulbs: x centre, y bottom
const Theatre: React.FC<{x: number; y: number; p?: number; dim?: number}> = ({x, y, p = 1, dim = 0}) => {
  const f = useCurrentFrame();
  const o = cl(p * 2 - 1);
  const w = 560, h = 470;
  return (
    <g strokeLinejoin="round" fill="none">
      <path d={`M${x - w / 2} ${y} V${y - h} L${x} ${y - h - 90} L${x + w / 2} ${y - h} V${y}`} stroke={C.gold} strokeWidth={4} fill={FILL} fillOpacity={o} {...draw(p)} />
      <rect x={x - w / 2 + 40} y={y - h + 40} width={w - 80} height={110} stroke={C.goldHi} strokeWidth={3} opacity={o} />
      {Array.from({length: 22}, (_, i) => {
        const per = 2 * (w - 80) + 220, d = (i / 22) * per;
        let bx, by;
        if (d < w - 80) { bx = x - w / 2 + 40 + d; by = y - h + 40; } else if (d < w - 80 + 110) { bx = x + w / 2 - 40; by = y - h + 40 + (d - (w - 80)); } else if (d < 2 * (w - 80) + 110) { bx = x + w / 2 - 40 - (d - (w - 80) - 110); by = y - h + 150; } else { bx = x - w / 2 + 40; by = y - h + 150 - (d - 2 * (w - 80) - 110); }
        const on = (Math.floor(f / 5) + i) % 3 !== 0;
        return <circle key={i} cx={bx} cy={by} r={6} fill={on ? C.goldHi : C.goldLo} opacity={o * (1 - dim * 0.6)} />;
      })}
      <text x={x} y={y - h + 110} textAnchor="middle" fontFamily={MONO} fontSize={34} letterSpacing={10} fill={C.goldHi} opacity={o * (1 - dim * 0.5)}>NOW SHOWING</text>
      {[-1, 1].map((k) => <rect key={k} x={x + k * 120 - 70} y={y - 190} width={140} height={190} stroke={C.gold} strokeWidth={3} opacity={o} />)}
      <line x1={x - w / 2 - 60} y1={y} x2={x + w / 2 + 60} y2={y} stroke={C.line} strokeWidth={4} opacity={o} />
    </g>
  );
};
const Coin: React.FC<{x: number; y: number; r?: number; o?: number; col?: string}> = ({x, y, r = 16, o = 1, col = C.goldHi}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={col} stroke={C.goldLo} strokeWidth={2} />
    <text x={x} y={y + r * 0.42} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={r * 1.15} fill={C.goldLo}>$</text>
  </g>
);
const Ring: React.FC<{x: number; y: number; rx: number; ry: number; p: number}> = ({x, y, rx, ry, p}) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={C.goldHi} strokeWidth={4} transform={`rotate(-8 ${x} ${y})`} {...draw(p)} style={{filter: GLOW}} />
);

// ---------- scenes ----------
// S1 · hook: a ticket worth $2B next to a popcorn bucket that "kept more"
const S1: React.FC<{tBn: number; tKept: number; tPop: number}> = ({tBn, tKept, tPop}) => {
  const f = useCurrentFrame();
  const pop = 1 + 0.07 * Math.max(0, 1 - Math.abs(f - tBn) / 9);
  const ring = prog(f, tPop - 3, 16);
  const hiP = prog(f, tKept - 4, 12);
  return (
    <AbsoluteFill>
      <Kicker text="AMC · U.S. THEATRES · 2025" at={-20} />
      <Big x={66} y={388} text="$2.0B" o={1} color={C.white} size={150} s={pop} />
      <Label x={540} y={404} w={400} align="left" size={24} color={C.white} text={'OF MOVIE\nTICKETS SOLD'} o={1} />
      <Label x={70} y={560} w={870} align="left" size={30} ls={3} color={C.goldHi} font={SANS} weight={700} text={'…BUT THE POPCORN COUNTER KEPT MORE'} o={0.75 + 0.25 * hiP} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={70} y1={1060} x2={940} y2={1060} stroke={C.line} strokeWidth={4} />
        <g style={{filter: WGLOW}}>
          <Tix x={90} y={780 + 6 * Math.sin(f / 20)} w={360} rot={-8 + 2 * Math.sin(f / 30)} />
        </g>
        <g style={{filter: hiP > 0.3 ? GLOW : undefined}}>
          <Bucket x={700} y={1050} s={1.05} col={hiP > 0.3 ? C.goldHi : C.gold} />
        </g>
        <Pops x={700} y={790} s={0.8} n={8} rate={1.1} />
        <Ring x={700} y={890} rx={180} ry={170} p={ring} />
      </svg>
      <Label x={70} y={1075} w={400} size={20} ls={3} color={C.white} text={'TICKETS\n$1.99B SOLD'} o={1} />
      <Label x={520} y={1075} w={360} size={20} ls={3} color={C.goldHi} text={'FOOD & DRINK\n$1.34B SOLD'} o={1} />
      <Source text="AMC FORM 10-K, FY2025 · U.S. MARKETS SEGMENT" at={-20} y={1160} />
    </AbsoluteFill>
  );
};

// S2 · every ticket comes with a bill: the stub tears off and goes to the studio's film can
const S2: React.FC<{tBill: number; tStudio: number; tBox: number}> = ({tBill, tStudio, tBox}) => {
  const f = useCurrentFrame();
  const pT = prog(f, -8, 22);
  const bill = prog(f, tBill - 4, 16);
  const tear = prog(f, tStudio - 2, 20);
  const pCan = prog(f, 4, 26);
  const pBox = prog(f, tBox - 6, 14);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 1 · THE FILM RENT" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* film can belongs to the studio */}
        <Can x={760} y={520} r={110} p={pCan} rot={f * 1.4} />
        {/* the bill unrolling from the ticket */}
        <g opacity={bill}>
          <path d={`M150 ${930} V${930 + 170 * bill} H430 V930`} stroke={C.white} strokeWidth={3} fill={FILL} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={175} y1={965 + i * 34} x2={175 + (i === 3 ? 140 : 230)} y2={965 + i * 34} stroke={i === 3 ? C.goldHi : C.dim} strokeWidth={i === 3 ? 4 : 2} opacity={cl(bill * 5 - 1 - i)} />)}
        </g>
        <g transform={`translate(${tear * 0} 0)`}>
          <Tix x={110} y={760} w={420} p={pT} tear={0} text="ADMIT ONE" noStub />
        </g>
        {/* stub flies to the studio */}
        <g opacity={tear > 0 ? 1 : 0}>
          <path d={`M430 820 Q560 600 690 560`} stroke={C.goldHi} strokeWidth={2.5} fill="none" {...draw(tear)} />
        </g>
        <g transform={`translate(${tear * 300} ${tear * -300}) rotate(${tear * 30} 462 856) translate(462 856) scale(${1 - 0.55 * tear}) translate(-462 -856)`} opacity={1 - prog(f, tStudio + 16, 8)}>
          <rect x={395} y={760} width={135} height={193} rx={14} opacity={pT} stroke={C.goldHi} strokeWidth={3.5} fill={FILL} style={{filter: tear > 0.2 ? GLOW : undefined}} />
          <text x={462} y={868} textAnchor="middle" fontFamily={MONO} fontSize={26} fill={C.goldHi}>SHARE</text>
        </g>
      </svg>
      <Label x={560} y={650} w={400} size={22} ls={4} color={C.white} text={'THE STUDIO\n(FILM DISTRIBUTOR)'} o={pCan} />
      <Label x={130} y={1110} w={320} size={20} ls={3} color={C.white} text={'FILM RENT'} o={bill} />
      <Label x={490} y={1010} w={450} align="left" size={20} ls={2} color={DIM} text={'A SHARE OF THE BOX OFFICE,\nSET FILM BY FILM,\nTHEATRE BY THEATRE'} o={pBox} />
      <Source text="AMC FORM 10-K, FY2025 · 'FILM EXHIBITION COSTS'" at={10} y={1180} />
    </AbsoluteFill>
  );
};

// S3 · the ticket dollar is cut at 51¢: that part goes out as film costs
const S3: React.FC<{t51: number; tDollar: number; tFilm: number}> = ({t51, tDollar, tFilm}) => {
  const f = useCurrentFrame();
  const pN = prog(f, -6, 22);
  const cut = prog(f, t51 - 6, 22);
  const slide = prog(f, tFilm - 8, 22);
  const big = prog(f, t51 - 4, 10);
  const pop = 1 + 0.07 * Math.max(0, 1 - Math.abs(f - t51) / 9);
  const keep = prog(f, tDollar, 14);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 2 · THE TICKET DOLLAR" at={-10} />
      <Big x={70} y={400} text="51¢" o={big} color={C.white} size={170} s={pop} />
      <Label x={420} y={420} w={520} align="left" size={24} color={C.white} text={'WENT OUT AS\nFILM COSTS'} o={big} />
      <Label x={420} y={500} w={520} align="left" size={20} color={DIM} text={'51.2% OF U.S. ADMISSIONS, 2025'} o={big} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Can x={300} y={1010} r={80} p={prog(f, tFilm - 30, 20)} rot={f * 2} />
        <g transform={`translate(0 ${6 * Math.sin(f / 14)}) rotate(${0.8 * Math.sin(f / 22)} 505 730)`}>
        <Note x={130} y={600} w={760} h={260} p={pN} splitAt={0.512} cutP={cut} leftTf={`translate(${slide * (300 - 325)} ${slide * (1010 - 730)}) translate(325 730) scale(${1 - 0.8 * slide}) translate(-325 -730)`} leftO={1 - prog(f, tFilm + 10, 10)} />
        </g>
      </svg>
      <Label x={530} y={880} w={360} size={22} ls={3} color={C.goldHi} text={'49¢ STAYS\nWITH AMC'} o={keep} />
      <Label x={400} y={995} w={400} align="left" size={20} ls={3} color={C.white} text={'51¢ TO THE FILM'} o={slide} />
      <Source text="AMC FORM 10-K, FY2025 · U.S. MARKETS SEGMENT" at={0} y={1180} />
    </AbsoluteFill>
  );
};

// S4 · the counter works the other way: food and drinks cost about 18¢ per dollar
const S4: React.FC<{tOther: number; tFood: number; t18: number; tSold: number}> = ({tOther, tFood, t18, tSold}) => {
  const f = useCurrentFrame();
  const pC = prog(f, -8, 26);
  const big = prog(f, t18 - 4, 10);
  const pop = 1 + 0.07 * Math.max(0, 1 - Math.abs(f - t18) / 9);
  const coin = prog(f, tOther - 10, 22);
  const bar = prog(f, tFood - 6, 18);
  const split = prog(f, t18 - 2, 18);
  const keep = prog(f, tSold - 6, 14);
  const BX = 130, BW = 760, BY = 1035, BH = 56;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 3 · THE COUNTER" at={-10} />
      <Big x={70} y={400} text="18¢" o={big} color={C.white} size={150} s={pop} />
      <Label x={390} y={414} w={550} align="left" size={24} color={C.white} text={'COST OF THE FOOD & DRINK\nIN EACH $1 SOLD'} o={big} />
      <Label x={390} y={494} w={550} align="left" size={20} color={DIM} text={'18.1% OF U.S. F&B SALES, 2025'} o={big} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Counter x={505} y={900} p={pC} />
        {/* a dollar dropping into the till */}
        <Coin x={760} y={interpolate(coin, [0, 1], [560, 880])} r={22} o={coin * (1 - prog(f, tOther + 14, 8))} />
        {/* the dollar bar: 18% white slice, 82% gold */}
        <g opacity={bar}>
          <rect x={BX} y={BY} width={BW} height={BH} fill="none" stroke={C.gold} strokeWidth={3} />
          <rect x={BX} y={BY} width={BW * 0.181 * split} height={BH} fill="rgba(244,241,234,0.25)" stroke={C.white} strokeWidth={3} />
          <rect x={BX + BW * 0.181} y={BY} width={BW * 0.819 * keep} height={BH} fill="rgba(212,175,106,0.35)" stroke="none" style={{filter: keep > 0.5 ? GLOW : undefined}} />
        </g>
      </svg>
      <Label x={BX - 20} y={BY + 64} w={180} size={20} ls={2} color={C.white} text={'18¢ COST'} o={split} />
      <Label x={380} y={BY + 64} w={500} size={22} ls={3} color={C.goldHi} text={'82¢ LEFT · BEFORE STAFF & RENT'} o={keep} />
      <Source text="AMC FORM 10-K, FY2025 · U.S. MARKETS SEGMENT" at={0} y={1180} />
    </AbsoluteFill>
  );
};

// S5 · add it up: both revenue bars lose their direct cost; the food bar ends taller
const S5: React.FC<{tLeft1: number; tUnder: number; tSnack: number; tLeft2: number; tAbout: number}> = ({tLeft1, tUnder, tSnack, tLeft2, tAbout}) => {
  const f = useCurrentFrame();
  const BASE = 1080, K = 0.29; // px per $m
  const pA = prog(f, -10, 22);
  const pB = prog(f, tSnack - 30, 22);
  const cutA = prog(f, tLeft1 - 4, 22);
  const cutB = prog(f, tLeft2 - 4, 22);
  const lab1 = prog(f, tUnder - 2, 10), lab2 = prog(f, tAbout + 6, 10);
  const level = prog(f, tAbout + 18, 18);
  const xa = 150, xb = 560, bw = 250;
  const hA = 1992.0 * K, hA2 = 971.5 * K, hB = 1335.5 * K, hB2 = 1094.3 * K;
  const offA = cutA * 120, offB = cutB * 120;
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 4 · WHAT EACH ONE LEFT" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={70} y1={BASE} x2={940} y2={BASE} stroke={C.line} strokeWidth={4} />
        {/* tickets: revenue bar, the film-cost slice lifts away */}
        <g opacity={pA}>
          <rect x={xa} y={BASE - hA2 * pA} width={bw} height={hA2 * pA} fill="rgba(244,241,234,0.16)" stroke={C.white} strokeWidth={3} />
          <g transform={`translate(${-cutA * 40} ${-offA})`} opacity={1 - cutA * 0.75}>
            <rect x={xa} y={BASE - hA * pA} width={bw} height={(hA - hA2) * pA} fill="rgba(244,241,234,0.06)" stroke={C.white} strokeWidth={2.5} strokeDasharray="10 8" />
          </g>
        </g>
        {/* food & drink */}
        <g opacity={pB}>
          <rect x={xb} y={BASE - hB2 * pB} width={bw} height={hB2 * pB} fill="rgba(212,175,106,0.3)" stroke={C.goldHi} strokeWidth={3} style={{filter: cutB > 0.6 ? GLOW : undefined}} />
          <g transform={`translate(${cutB * 40} ${-offB})`} opacity={1 - cutB * 0.75}>
            <rect x={xb} y={BASE - hB * pB} width={bw} height={(hB - hB2) * pB} fill="rgba(212,175,106,0.08)" stroke={C.gold} strokeWidth={2.5} strokeDasharray="10 8" />
          </g>
        </g>
        {/* comparison level */}
        <line x1={xa - 20} y1={BASE - hA2} x2={xa - 20 + 700 * level} y2={BASE - hA2} stroke={C.dim} strokeWidth={2} strokeDasharray="6 8" />
        <path d={`M${xb + bw + 30} ${BASE - hA2} V${BASE - hB2}`} stroke={C.goldHi} strokeWidth={3} opacity={level} />
        {/* icons inside the bars */}
        <g opacity={pA}><Tix x={xa + 40} y={BASE - 170} w={170} p={1} /></g>
        <g opacity={pB}><Bucket x={xb + bw / 2} y={BASE - 30} s={0.42} col={C.goldHi} /></g>
      </svg>
      <Label x={xa - 30} y={BASE - hA - 70} w={bw + 60} size={20} ls={2} color={C.white} text={'$1.99B SOLD'} o={pA * (1 - cutA)} />
      <Label x={xa - 50 - cutA * 40} y={BASE - (hA + hA2) / 2 - offA - 14} w={bw + 100} size={20} ls={2} color={C.white} text={'− $1.02B\nFILM COSTS'} o={cutA} />
      <Label x={xb - 30} y={BASE - hB - 70} w={bw + 60} size={20} ls={2} color={C.gold} text={'$1.34B SOLD'} o={pB * (1 - cutB)} />
      <Label x={xb - 50 + cutB * 40} y={BASE - hB - offB - 70} w={bw + 100} size={20} ls={2} color={C.gold} text={'− $0.24B\nFOOD COSTS'} o={cutB} />
      <Big x={xa - 50} y={BASE + 18} w={bw + 100} align="center" text="$0.97B" o={lab1} color={C.white} size={54} />
      <Big x={xb - 50} y={BASE + 18} w={bw + 100} align="center" text="$1.09B" o={lab2} color={C.goldHi} size={54} />
      <Label x={xa - 30} y={BASE + 80} w={bw + 60} size={18} ls={2} color={C.white} text={'TICKETS'} o={pA} />
      <Label x={xb - 30} y={BASE + 80} w={bw + 60} size={18} ls={2} color={C.goldHi} text={'FOOD & DRINK'} o={pB} />
      <Source text="U.S. 2025 · REVENUE MINUS DIRECT COSTS · OUR CALCULATION FROM AMC FORM 10-K" at={tLeft1} y={1200} />
    </AbsoluteFill>
  );
};

// S6 · rent and staff come after that: the theatre drains, the whole company ran a net loss
const S6: React.FC<{tRent: number; tStaff: number; tLost: number}> = ({tRent, tStaff, tLost}) => {
  const f = useCurrentFrame();
  const pT = prog(f, -8, 24);
  const pR = prog(f, tRent - 4, 14), pS = prog(f, tStaff - 4, 14);
  const stamp = prog(f, tLost - 2, 8);
  const sc = 1 + 0.25 * (1 - stamp);
  return (
    <AbsoluteFill>
      <Kicker text="FIG. 5 · THEN THE OTHER BILLS" at={-10} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Theatre x={470} y={1000} p={pT} dim={stamp} />
        {/* coins draining out to the side */}
        {Array.from({length: 8}, (_, k) => {
          const q = ((f * 0.03 + k / 8) % 1);
          const toRent = k % 2 === 0;
          const on = toRent ? pR : pS;
          const x0 = 470, y0 = 900, x1 = toRent ? 830 : 830, y1 = toRent ? 520 : 760;
          return <Coin key={k} x={interpolate(q, [0, 1], [x0, x1])} y={interpolate(q, [0, 1], [y0, y1]) - 60 * Math.sin(q * Math.PI)} r={13} o={on * interpolate(q, [0, 0.15, 0.85, 1], [0, 1, 1, 0])} />;
        })}
      </svg>
      <Label x={740} y={470} w={200} size={22} ls={4} color={C.white} text={'RENT'} o={pR} />
      <Label x={700} y={710} w={240} size={22} ls={4} color={C.white} text={'STAFF'} o={pS} />
      <div style={{position: 'absolute', left: 140, top: 650, width: 660, padding: '18px 0', textAlign: 'center', border: `5px solid ${C.goldHi}`, color: C.goldHi, fontFamily: MONO, fontSize: 40, letterSpacing: 8, background: 'rgba(12,23,38,0.92)', opacity: stamp, transform: `rotate(-6deg) scale(${sc})`, boxShadow: '0 0 30px rgba(243,223,169,0.25)'}}>
        NET LOSS · 2025
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: 0, marginTop: 6}}>$632M</div>
        <div style={{fontSize: 20, letterSpacing: 4, color: C.white, marginTop: 6}}>WHOLE COMPANY</div>
      </div>
      <Source text="AMC FORM 10-K, FY2025 · CONSOLIDATED NET LOSS $632.4M" at={tLost} y={1180} />
    </AbsoluteFill>
  );
};

// S7 · payoff: the movie brings people through the door; the popcorn is what stays
const S7: React.FC<{tMovie: number; tIn: number; tPop: number; tKeep: number; end: number}> = ({tMovie, tIn, tPop, tKeep, end}) => {
  const f = useCurrentFrame();
  const pS = prog(f, -8, 22);
  const beam = prog(f, tMovie - 6, 16);
  const pB = prog(f, tPop - 10, 18);
  const pK = prog(f, tKeep - 4, 12);
  const out = prog(f, end - 34, 10);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {/* screen and projector beam */}
          <rect x={90} y={430} width={520} height={270} fill={FILL} stroke={C.white} strokeWidth={4} {...draw(pS)} />
          <g opacity={pS}>
            {Array.from({length: 5}, (_, k) => <line key={k} x1={110} x2={590} y1={470 + ((f * 1.6 + k * 50) % 230)} y2={470 + ((f * 1.6 + k * 50) % 230)} stroke={C.white} strokeWidth={2} opacity={0.18} />)}
            <circle cx={350 + 120 * Math.sin(f / 18)} cy={570 + 40 * Math.cos(f / 13)} r={26} fill="none" stroke={C.white} strokeWidth={3} opacity={0.5} />
          </g>
          <path d={`M940 470 L610 440 L610 690 Z`} fill="rgba(244,241,234,0.07)" stroke="none" opacity={beam * (0.7 + 0.3 * Math.sin(f / 4))} />
          <rect x={890} y={450} width={40} height={40} stroke={C.white} strokeWidth={3} fill={FILL} opacity={pS} />
          {/* people walking in */}
          {Array.from({length: 7}, (_, k) => {
            const q = ((f * 0.012 + k / 7) % 1);
            return (
              <g key={k} opacity={prog(f, tIn - 20, 14) * interpolate(q, [0, 0.1, 0.85, 1], [0, 1, 1, 0])}>
                <circle cx={interpolate(q, [0, 1], [90, 560])} cy={830} r={14} fill="none" stroke={C.white} strokeWidth={3} />
                <path d={`M${interpolate(q, [0, 1], [90, 560]) - 18} 885 q18 -40 36 0`} fill="none" stroke={C.white} strokeWidth={3} />
              </g>
            );
          })}
          <line x1={70} y1={890} x2={600} y2={890} stroke={C.line} strokeWidth={3} />
          {/* the bucket that stays */}
          <g style={{filter: pK > 0.3 ? GLOW : undefined}} opacity={pB}>
            <Bucket x={760} y={1030} s={0.8} col={C.goldHi} p={pB} />
          </g>
          <Pops x={760} y={830} s={0.8} n={7} o={pB} />
          {Array.from({length: 4}, (_, k) => {
            const q = ((f * 0.03 + k / 4) % 1);
            return <Coin key={k} x={760 + 24 * Math.sin(k * 2.1)} y={interpolate(q, [0, 1], [620, 760])} r={13} o={pK * interpolate(q, [0, 0.15, 0.8, 1], [0, 1, 1, 0])} />;
          })}
        </svg>
        <Label x={90} y={720} w={520} size={22} ls={4} color={C.white} text={'THE MOVIE GETS YOU IN'} o={beam} />
        <Label x={590} y={1050} w={340} size={22} ls={3} color={C.goldHi} text={'THE POPCORN:\nWHAT IT KEEPS'} o={pK} />
        <Label x={70} y={1150} w={870} align="left" size={18} color={DIM} text="INTERPRETATION" o={pK} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <Bucket x={505} y={930} s={0.75} col={C.goldHi} />
          <Pops x={505} y={740} s={0.75} n={6} />
        </svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 990, textAlign: 'center', fontFamily: MONO, fontSize: 26, letterSpacing: 10, color: C.gold}}>CORPORATE BLUEPRINT</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const AmcPopcornProfit: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => LS(id) - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tBn={WT('L1', '$2')} tKept={WT('L1', 'kept')} tPop={WT('L1', 'popcorn')} />,
    <S2 tBill={r(1, WT('L2', 'bill'))} tStudio={r(1, WT('L2', "studio's"))} tBox={r(1, WT('L2', 'box'))} />,
    <S3 t51={r(2, WT('L3', '51'))} tDollar={r(2, WT('L3', 'dollar'))} tFilm={r(2, WT('L3', 'film'))} />,
    <S4 tOther={r(3, WT('L4', 'other'))} tFood={r(3, WT('L4', 'food'))} t18={r(3, WT('L4', '18'))} tSold={r(3, WT('L4', 'sold'))} />,
    <S5 tLeft1={r(4, WT('L5', 'left'))} tUnder={r(4, WT('L5', 'under'))} tSnack={r(4, WT('L6', '$1.3'))} tLeft2={r(4, WT('L6', 'left'))} tAbout={r(4, WT('L6', 'about'))} />,
    <S6 tRent={r(5, WT('L7', 'rent'))} tStaff={r(5, WT('L7', 'staff'))} tLost={r(5, WT('L7', 'lost'))} />,
    <S7 tMovie={r(6, WT('L8', 'movie'))} tIn={r(6, WT('L8', 'in'))} tPop={r(6, WT('L8', 'popcorn'))} tKeep={r(6, WT('L8', 'keep'))} end={durationInFrames - cut[6]} />,
  ];
  const glowY = [820, 760, 800, 760, 800, 760, 780];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.10 - 0.045 * speech(fr));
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
      <Audio src={staticFile('cb/amc-popcorn-profit/vo.wav')} />
      <Audio src={staticFile('sfx/px_unsolved-story-documentary-music.mp3')} volume={music} />
      {cut.slice(1, 7).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={WT('L1', 'popcorn')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L2', "studio's")} file="whoosh.wav" vol={0.10} />
      <SFX at={WT('L3', '51')} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L4', '18')} file="cb_tick.wav" vol={0.14} />
      <SFX at={WT('L6', 'about')} file="shimmer.wav" vol={0.12} />
      <SFX at={WT('L7', 'lost')} file="stamp.wav" vol={0.10} />
      <SFX at={WT('L8', 'keep')} file="shimmer.wav" vol={0.12} />
    </AbsoluteFill>
  );
};
