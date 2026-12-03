// Corporate Blueprint #006 — How HP really makes money: printing (mostly ink) out-earns PCs (FY2026)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './hp-printer-ink.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog, rnd} from './kit';

const FPS = 30;
const L = Object.fromEntries(vo.lines.map((l) => [l.id, {s: Math.round(l.start * FPS), e: Math.round(l.end * FPS)}]));
export const HP_FRAMES = Math.round(vo.total * FPS) + 15;
const words = vo.lines.flatMap((l) => l.words);
const WT = (id: string, w: string, nth = 0) => {
  const ln = vo.lines.find((l) => l.id === id)!;
  const xs = ln.words.filter((q) => q.w.toLowerCase().startsWith(w.toLowerCase()));
  const x = xs[Math.min(nth, xs.length - 1)];
  return Math.round((x ? x.s : ln.start) * FPS);
};
const cl = (x: number) => Math.max(0, Math.min(1, x));
const GLOW = 'drop-shadow(0 0 14px rgba(243,223,169,0.6))';

const Label: React.FC<{x: number; y: number; w?: number; text: string; o: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; font?: string; weight?: number; ls?: number}> = ({x, y, w = 300, text, o, color = C.gold, size = 24, align = 'center', font = MONO, weight = 500, ls = 4}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.3, whiteSpace: 'pre-line'}}>{text}</div>
);

// ---------- drawings (all original, generic; no logos or real products) ----------
// Generic home inkjet printer, front three-quarter elevation. origin = top-left of body. paper = 0..1 sheet out.
const Printer: React.FC<{x: number; y: number; s?: number; p?: number; paper?: number; dim?: number; slot?: number; stroke?: string}> = ({x, y, s = 1, p = 1, paper = 0, dim = 0, slot = 0, stroke = C.white}) => {
  const W = 420, H = 170;
  const col = dim > 0.5 ? C.line : stroke;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={cl(p * 4)}>
      {/* rear paper feed with a sheet */}
      <path d={`M90 10 L120 -70 L300 -70 L330 10`} stroke={col} strokeWidth={4} {...draw(p)} />
      <path d={`M135 -60 L150 -110 L270 -110 L285 -60`} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 1)} />
      {/* body */}
      <path d={`M0 40 Q0 10 30 10 L${W - 30} 10 Q${W} 10 ${W} 40 L${W} ${H - 10} Q${W} ${H} ${W - 10} ${H} L10 ${H} Q0 ${H} 0 ${H - 10} Z`} stroke={col} strokeWidth={5} fill="rgba(12,23,38,0.85)" {...draw(p)} />
      <line x1={0} y1={62} x2={W} y2={62} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 0.8)} />
      {/* cartridge bay window */}
      <rect x={150} y={22} width={120} height={30} rx={6} stroke={slot > 0 ? C.gold : C.line} strokeWidth={3} opacity={cl(p * 2 - 0.9)} />
      {/* control panel */}
      <rect x={W - 110} y={78} width={80} height={36} rx={6} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 1)} />
      <circle cx={W - 50} cy={96} r={6} fill={C.gold} opacity={cl(p * 2 - 1)} />
      {/* output slot */}
      <path d={`M60 ${H - 40} L${W - 150} ${H - 40}`} stroke={col} strokeWidth={4} opacity={cl(p * 2 - 0.9)} />
      {/* sheet coming out of the front */}
      {paper > 0 && <g>
        <path d={`M80 ${H - 40} L${W - 170} ${H - 40} L${W - 160} ${H - 40 + 120 * paper} L70 ${H - 40 + 120 * paper} Z`} fill="rgba(244,241,234,0.12)" stroke={C.white} strokeWidth={3} />
        {[0.3, 0.55, 0.8].map((k) => k < paper ? <line key={k} x1={100} y1={H - 40 + 120 * k} x2={W - 190} y2={H - 40 + 120 * k} stroke={C.gold} strokeWidth={3} opacity={0.7} /> : null)}
      </g>}
    </g>
  );
};

// Generic laptop, front elevation
const Laptop: React.FC<{x: number; y: number; s?: number; p?: number}> = ({x, y, s = 1, p = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinejoin="round" strokeLinecap="round">
    <rect x={30} y={0} width={240} height={150} rx={10} stroke={C.white} strokeWidth={5} fill="rgba(12,23,38,0.85)" {...draw(p)} />
    <rect x={46} y={16} width={208} height={118} rx={4} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 0.8)} />
    <path d="M0 162 L300 162 L285 180 L15 180 Z" stroke={C.white} strokeWidth={5} {...draw(p)} />
  </g>
);

// Generic ink cartridge (side view) with a gold fill level 0..1
const Cartridge: React.FC<{x: number; y: number; s?: number; p?: number; fill?: number; id: string; glow?: boolean}> = ({x, y, s = 1, p = 1, fill = 0, id, glow}) => {
  const body = 'M0 0 L160 0 L160 190 L120 230 L40 230 L0 190 Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinejoin="round" style={glow ? {filter: GLOW} : undefined}>
      <defs><clipPath id={`cart-${id}`}><path d={body} /></clipPath></defs>
      <g clipPath={`url(#cart-${id})`}>
        <rect x={0} y={230 - 230 * fill} width={160} height={230 * fill + 2} fill={C.gold} opacity={0.55} />
        <path d={`M0 ${230 - 230 * fill} Q40 ${222 - 230 * fill} 80 ${230 - 230 * fill} T160 ${230 - 230 * fill}`} stroke={C.goldHi} strokeWidth={3} opacity={fill > 0.02 && fill < 0.98 ? 1 : 0} />
      </g>
      <path d={body} stroke={C.gold} strokeWidth={5} {...draw(p)} />
      <rect x={22} y={30} width={116} height={60} rx={6} stroke={C.goldLo} strokeWidth={3} opacity={cl(p * 2 - 0.9)} />
      <rect x={62} y={230} width={36} height={16} rx={3} stroke={C.gold} strokeWidth={3} opacity={cl(p * 2 - 1)} />
    </g>
  );
};

// Small coin
const Coin: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 18, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill="rgba(212,175,106,0.35)" stroke={C.goldHi} strokeWidth={3} />
    <circle cx={x} cy={y} r={r * 0.6} fill="none" stroke={C.gold} strokeWidth={2} />
  </g>
);

// ---------- scenes ----------
// S1 — hook: sales bars (PCs >> printing) already on screen at frame 0; profit bars flip the order
const S1: React.FC<{tTimes: number; tProfit: number}> = ({tTimes, tProfit}) => {
  const f = useCurrentFrame();
  const pr = prog(f, tProfit - 6, 26);
  const times = prog(f, tTimes - 4, 12);
  const B0 = 250, K = 15.4, KP = 190, BH = 96;
  const R1 = 470, R2 = 610, R3 = 820, R4 = 960;
  const shimmer = (f % 90) / 90;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: COL.left, top: 330, fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: C.gold, display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{width: 70, height: 2, background: C.gold}} />HP INC. · FISCAL 2026
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs><linearGradient id="shim" x1="0" x2="1"><stop offset="0" stopColor="rgba(244,241,234,0)" /><stop offset="0.5" stopColor="rgba(244,241,234,0.22)" /><stop offset="1" stopColor="rgba(244,241,234,0)" /></linearGradient></defs>
        <text x={B0} y={R1 - 18} fontFamily={MONO} fontSize={24} letterSpacing={5} fill={C.dim}>SALES</text>
        <Laptop x={COL.left} y={R1 + 10} s={0.52} />
        <rect x={B0} y={R1} width={44 * K} height={BH} rx={8} fill="rgba(244,241,234,0.10)" stroke={C.white} strokeWidth={3} />
        <rect x={B0 + 44 * K * shimmer - 60} y={R1 + 3} width={120} height={BH - 6} fill="url(#shim)" opacity={shimmer < 0.9 ? 1 : 0} />
        <Printer x={COL.left + 4} y={R2 + 34} s={0.36} paper={0.35 + 0.35 * prog(f, 0, 120)} />
        <rect x={B0} y={R2} width={16.5 * K} height={BH} rx={8} fill="rgba(244,241,234,0.10)" stroke={C.white} strokeWidth={3} />
        <line x1={COL.left} y1={750} x2={COL.right} y2={750} stroke={C.line} strokeWidth={2} />
        <text x={B0} y={R3 - 18} fontFamily={MONO} fontSize={24} letterSpacing={5} fill={pr > 0.05 ? C.gold : C.dim}>OPERATING PROFIT</text>
        <Laptop x={COL.left} y={R3 + 10} s={0.52} />
        <rect x={B0} y={R3} width={1.93 * KP} height={BH} rx={8} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="10 8" opacity={1 - pr} />
        <rect x={B0} y={R3} width={1.93 * KP * pr} height={BH} rx={8} fill="rgba(244,241,234,0.14)" stroke={C.white} strokeWidth={3} opacity={pr > 0.01 ? 1 : 0} />
        <Printer x={COL.left + 4} y={R4 + 34} s={0.36} />
        <rect x={B0} y={R4} width={3.08 * KP} height={BH} rx={8} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="10 8" opacity={1 - pr} />
        <rect x={B0} y={R4} width={3.08 * KP * pr} height={BH} rx={8} fill="rgba(212,175,106,0.45)" stroke={C.goldHi} strokeWidth={4} opacity={pr > 0.01 ? 1 : 0} style={{filter: pr > 0.9 ? GLOW : undefined}} />
        <text x={B0 + 30} y={R3 + 62} fontFamily={MONO} fontSize={30} letterSpacing={4} fill={C.line} opacity={1 - pr}>?</text>
        <text x={B0 + 30} y={R4 + 62} fontFamily={MONO} fontSize={30} letterSpacing={4} fill={C.line} opacity={1 - pr}>?</text>
      </svg>
      <Label x={B0 + 26} y={R1 + 24} w={500} align="left" font={SANS} weight={800} size={44} ls={0} color={C.white} text="$44.0B" o={1} />
      <Label x={B0 + 26} y={R2 + 24} w={240} align="left" font={SANS} weight={800} size={44} ls={0} color={C.white} text="$16.5B" o={1} />
      <Label x={B0 + 16.5 * K + 40} y={R2 + 4} w={330} align="left" font={SERIF} weight={400} size={84} ls={0} color={C.gold} text="2.7×" o={times} />
      <Label x={B0 + 16.5 * K + 44} y={R2 + 92} w={330} align="left" size={18} ls={3} color={C.dim} text="MORE PC SALES" o={times} />
      <Label x={COL.left - 10} y={R1 + BH + 4} w={170} size={18} ls={3} color={C.dim} text="PCs" o={1} />
      <Label x={COL.left - 10} y={R2 + BH + 4} w={170} size={18} ls={3} color={C.dim} text="PRINTING" o={1} />
      <Label x={B0 + 26} y={R3 + 24} w={330} align="left" font={SANS} weight={800} size={44} ls={0} color={C.white} text="$1.9B" o={pr} />
      <Label x={B0 + 26} y={R4 + 22} w={330} align="left" font={SANS} weight={800} size={48} ls={0} color={C.obsidian} text="$3.1B" o={pr} />
      <Source text="HP Inc. FY2026 results (year to 31 Oct 2026), 24 Nov 2026 · segment net revenue & earnings from operations" at={0} y={1110} />
    </AbsoluteFill>
  );
};

// S2 — two funnels: a big tank of PC sales drips a little profit; a small tank of printing pours more
const Funnel: React.FC<{cx: number; tankH: number; cupH: number; pIn: number; pFlow: number; f: number; rate: number; gold: boolean; seed: string}> = ({cx, tankH, cupH, pIn, pFlow, f, rate, gold, seed}) => {
  const TW = 300, TY = 700 - tankH, FY = 720, CY = 1020;
  const level = tankH * (1 - 0.12 * pFlow);
  const drops = Array.from({length: rate}, (_, i) => {
    const ph = ((f * 0.045 + rnd(`${seed}${i}`)) % 1);
    return {x: cx + (rnd(`${seed}x${i}`) - 0.5) * 14, y: FY + 120 + ph * 150, o: pFlow * (ph < 0.9 ? 1 : 0)};
  });
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      {/* tank */}
      <rect x={cx - TW / 2} y={TY + (tankH - level)} width={TW} height={level} fill={gold ? 'rgba(212,175,106,0.18)' : 'rgba(244,241,234,0.10)'} opacity={pIn} />
      <path d={`M${cx - TW / 2} ${TY} L${cx - TW / 2} 700 L${cx + TW / 2} 700 L${cx + TW / 2} ${TY}`} stroke={C.white} strokeWidth={4} {...draw(pIn)} />
      {/* funnel */}
      <path d={`M${cx - 170} ${FY} L${cx + 170} ${FY} L${cx + 14} ${FY + 110} L${cx + 14} ${FY + 130} M${cx - 14} ${FY + 130} L${cx - 14} ${FY + 110} L${cx - 170} ${FY}`} stroke={C.gold} strokeWidth={4} {...draw(pIn)} />
      {/* drops */}
      {drops.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={6} fill={C.goldHi} opacity={d.o} />)}
      {/* cup */}
      <path d={`M${cx - 90} ${CY - 130} L${cx - 80} ${CY} L${cx + 80} ${CY} L${cx + 90} ${CY - 130}`} stroke={C.gold} strokeWidth={4} {...draw(pIn)} />
      <rect x={cx - 80} y={CY - cupH * pFlow} width={160} height={cupH * pFlow} fill="rgba(212,175,106,0.5)" />
    </g>
  );
};
const S2: React.FC<{tPc: number; tPcProfit: number; tPr: number; tPrProfit: number}> = ({tPc, tPcProfit, tPr, tPrProfit}) => {
  const f = useCurrentFrame();
  const inL = prog(f, 0, 22), inR = prog(f, tPr - 16, 22);
  const flowL = prog(f, tPc + 6, tPcProfit - tPc + 10);
  const flowR = prog(f, tPr + 6, tPrProfit - tPr + 10);
  const LX = 290, RX = 720;
  return (
    <AbsoluteFill>
      <Kicker text="WHERE THE PROFIT COMES FROM" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Funnel cx={LX} tankH={260} cupH={1.93 * 40} pIn={inL} pFlow={flowL} f={f} rate={4} gold={false} seed="l" />
        <Funnel cx={RX} tankH={98} cupH={3.08 * 40} pIn={inR} pFlow={flowR} f={f} rate={12} gold seed="r" />
        <Laptop x={LX - 70} y={470} s={0.46} p={inL} />
        <Printer x={RX - 80} y={548} s={0.38} p={inR} />
      </svg>
      <Label x={LX - 160} y={400} w={320} size={22} color={C.dim} text="PCs · SALES" o={inL} />
      <Label x={LX - 160} y={640} w={320} font={SANS} weight={800} size={40} ls={0} color={C.white} text="$44.0B" o={inL} />
      <Label x={RX - 160} y={400} w={320} size={22} color={C.dim} text="PRINTING · SALES" o={inR} />
      <Label x={RX - 160} y={640} w={320} font={SANS} weight={800} size={40} ls={0} color={C.white} text="$16.5B" o={inR} />
      <Label x={LX - 160} y={1030} w={320} font={SANS} weight={800} size={44} ls={0} color={C.white} text="$1.9B" o={prog(f, tPcProfit - 4, 10)} />
      <Label x={LX - 160} y={1086} w={320} size={20} color={C.dim} text="4.4% MARGIN" o={prog(f, tPcProfit + 6, 10)} />
      <Label x={RX - 160} y={1030} w={320} font={SANS} weight={800} size={48} ls={0} color={C.goldHi} text="$3.1B" o={prog(f, tPrProfit - 4, 10)} />
      <Label x={RX - 160} y={1086} w={320} size={20} color={C.gold} text="18.6% MARGIN" o={prog(f, tPrProfit + 6, 10)} />
      <Source text="Operating profit = segment earnings from operations, FY2026 · HP Inc., 24 Nov 2026" at={6} y={1150} />
    </AbsoluteFill>
  );
};

// S3 — the printer isn't the business: the hardware dims, the cartridge lifts out glowing
const S3: React.FC<{tPrinters: number; tBiz: number}> = ({tPrinters, tBiz}) => {
  const f = useCurrentFrame();
  const dim = prog(f, tPrinters + 4, 14);
  const lift = prog(f, tBiz - 14, 22);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g opacity={1 - 0.55 * dim}><Printer x={170} y={700} s={1.6} p={prog(f, 0, 14) * 0 + 1} dim={dim} slot={1} paper={0.25} /></g>
        <line x1={150} y1={800} x2={880} y2={1010} stroke={C.white} strokeWidth={6} opacity={dim * 0.8} {...draw(dim)} />
        <Cartridge x={440} y={740 - 300 * lift} s={0.9 + 0.2 * lift} p={1} fill={0.2 + 0.6 * lift} id="s3" glow={lift > 0.5} />
      </svg>
      <Label x={150} y={1060} w={300} align="left" size={24} color={C.dim} text="HARDWARE" o={dim} />
      <Label x={660} y={500} w={270} align="left" size={26} color={C.gold} text="← THE BUSINESS" o={lift} />
    </AbsoluteFill>
  );
};

// S4 — ink and toner: a cartridge fills while the printing column splits; 2 of 3 dollar bills turn gold
const S4: React.FC<{t108: number; tTwo: number}> = ({t108, tTwo}) => {
  const f = useCurrentFrame();
  const fill = prog(f, 0, t108 + 8);
  const n = 10.8 * fill;
  const col = prog(f, 6, 26);
  const two = prog(f, tTwo - 6, 16);
  const X = 450, W = 200, TOP = 450, KH = 33; // px per $1B
  const segs = [
    {k: 'CONSUMER', v: 1.137, gold: false},
    {k: 'COMMERCIAL', v: 4.603, gold: false},
    {k: 'INK & TONER', v: 10.806, gold: true},
  ];
  let y = TOP;
  return (
    <AbsoluteFill>
      <Kicker text="PRINTING · $16.5B, SPLIT" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Cartridge x={95} y={470} s={1.45} p={prog(f, 0, 16)} fill={fill * 0.92} id="s4" glow={fill > 0.95} />
        {segs.map((sg, i) => {
          const h = sg.v * KH * col;
          const el = <g key={i}>
            <rect x={X} y={y} width={W} height={h} fill={sg.gold ? 'rgba(212,175,106,0.42)' : 'rgba(244,241,234,0.08)'} stroke={sg.gold ? C.goldHi : C.white} strokeWidth={3} />
          </g>;
          y += sg.v * KH * col;
          return el;
        })}
        {/* three bills */}
        {[0, 1, 2].map((i) => {
          const g = i < 2 ? cl(two * 2 - i * 0.6) : 0;
          const bx = 100 + i * 130, by = 1010;
          return <g key={i} opacity={prog(f, tTwo - 16 + i * 3, 10)}>
            <rect x={bx} y={by} width={110} height={56} rx={6} fill={g > 0.5 ? 'rgba(212,175,106,0.45)' : 'rgba(244,241,234,0.06)'} stroke={g > 0.5 ? C.goldHi : C.white} strokeWidth={3} />
            <circle cx={bx + 55} cy={by + 28} r={14} stroke={g > 0.5 ? C.goldHi : C.line} strokeWidth={3} fill="none" />
          </g>;
        })}
      </svg>
      <Label x={95} y={820} w={232} font={SANS} weight={800} size={54} ls={0} color={C.goldHi} text={`$${n.toFixed(1)}B`} o={prog(f, 0, 10)} />
      <Label x={95} y={890} w={232} size={20} color={C.gold} text="INK & TONER" o={prog(f, 0, 10)} />
      <Label x={X + W + 20} y={TOP + 2} w={270} align="left" size={20} ls={2} color={C.dim} text="CONSUMER PRINTERS $1.1B" o={col} />
      <Label x={X + W + 20} y={TOP + 1.137 * KH + 4.6 * KH / 2 - 26} w={270} align="left" size={20} ls={2} color={C.dim} text={'COMMERCIAL\nPRINTING $4.6B'} o={col} />
      <Label x={X + W + 20} y={TOP + 5.74 * KH + 10.8 * KH / 2 - 40} w={270} align="left" size={24} ls={2} color={C.gold} text={'SUPPLIES\n(INK & TONER)\n$10.8B'} o={col} />
      <Label x={500} y={1000} w={420} align="left" font={SERIF} weight={400} size={58} ls={0} color={C.goldHi} text="≈ 65%" o={two} />
      <Source text="HP Inc. FY2026: Printing $16,546M = Supplies $10,806M + Commercial $4,603M + Consumer $1,137M" at={10} y={1150} />
    </AbsoluteFill>
  );
};

// S5 — razor and blades: one printer, then refills year after year; cumulative curve climbs
const S5: React.FC<{tMachine: number; tRefills: number}> = ({tMachine, tRefills}) => {
  const f = useCurrentFrame();
  const ax = prog(f, 0, 18);
  const pm = prog(f, 0, 12);
  const X0 = 150, X1 = 900, Y = 1010;
  const nC = 6;
  const run = interpolate(f, [8, tRefills + 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pts = Array.from({length: nC + 1}, (_, i) => [X0 + 40 + i * ((X1 - X0 - 60) / nC), Y - 40 - i * 72]);
  const shown = run * nC;
  const path = pts.slice(0, Math.floor(shown) + 1).map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  return (
    <AbsoluteFill>
      <Kicker text="THE RAZOR-AND-BLADES MODEL" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* tiny razor + blades emblem */}
        <g transform="translate(640 420)" fill="none" stroke={C.gold} strokeWidth={3} opacity={prog(f, 4, 14)}>
          <path d="M0 40 L70 40 M70 28 L70 52 L110 52 L110 28 Z" />
          {[0, 1, 2].map((i) => <rect key={i} x={130 + i * 26} y={30} width={18} height={20} rx={2} />)}
        </g>
        <line x1={X0} y1={Y} x2={X0 + (X1 - X0) * ax} y2={Y} stroke={C.line} strokeWidth={3} />
        <line x1={X0} y1={Y} x2={X0} y2={Y - 520 * ax} stroke={C.line} strokeWidth={3} />
        <g opacity={pm}><Printer x={X0 + 10} y={Y - 150} s={0.3} paper={0} /></g>
        {Array.from({length: nC}, (_, i) => {
          const a = cl(shown - i);
          const p = pts[i + 1];
          return <g key={i} opacity={a}>
            <Cartridge x={p[0] - 18} y={Y + 16} s={0.22} fill={1} id={`r${i}`} />
            <Coin x={p[0]} y={p[1] - 30 * (1 - a)} r={16} />
          </g>;
        })}
        <path d={path} stroke={C.goldHi} strokeWidth={5} fill="none" style={{filter: GLOW}} />
      </svg>
      <Label x={X0} y={Y + 80} w={140} align="left" size={18} ls={2} color={C.dim} text="BUY ONCE" o={pm} />
      <Label x={X1 - 380} y={Y + 80} w={380} align="right" size={18} ls={2} color={C.gold} text="REFILLS, YEAR AFTER YEAR →" o={prog(f, tRefills - 8, 12)} />
      <Label x={X0 + 30} y={420} w={420} align="left" size={18} ls={2} color={C.dim} text="CUMULATIVE SPEND (ILLUSTRATIVE)" o={ax} />
    </AbsoluteFill>
  );
};

// S6 — the CEO quote: an investment curve rises with each refill, then sags without them
const S6: React.FC<{tInv: number; tL8: number; tBad: number}> = ({tInv, tL8, tBad}) => {
  const f = useCurrentFrame();
  const q1 = prog(f, 0, 14) * (1 - prog(f, tL8 - 8, 8));
  const q2 = prog(f, tL8 - 2, 12);
  const rise = prog(f, 10, tInv);
  const sag = prog(f, tL8 + 8, tBad - tL8);
  const stamp = prog(f, tBad - 2, 8);
  const X0 = 170, X1 = 900, Y0 = 1060;
  const N = 40;
  const up = (t: number) => Y0 - 40 - t * 300;
  const pts = Array.from({length: N + 1}, (_, i) => {
    const t = i / N;
    const good = up(t * rise);
    const bad = Y0 - 40 + 60 * Math.sin(Math.min(t, rise) * 2.2) - 0; // flat-ish then sag
    return [X0 + t * (X1 - X0) * rise, good * (1 - sag) + (Y0 - 30 - t * 40 + 40 * t * t) * sag + 0 * bad];
  });
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  return (
    <AbsoluteFill>
      <Kicker text="IN HIS WORDS · CNBC, JAN 2024" at={0} />
      <Label x={COL.left} y={410} w={COL.right - COL.left} align="left" font={SERIF} weight={400} size={58} ls={0} color={C.white} text={'“Every time a customer buys a printer, it’s an investment for us.”'} o={q1} />
      <Label x={COL.left} y={410} w={COL.right - COL.left} align="left" font={SERIF} weight={400} size={52} ls={0} color={C.white} text={'“…if that customer doesn’t print enough or doesn’t use our supplies, it’s a bad investment.”'} o={q2} />
      <Label x={COL.left} y={q2 > 0.5 ? 610 : 560} w={COL.right - COL.left} align="left" size={22} color={C.gold} text="— ENRIQUE LORES, HP CEO" o={Math.max(q1, q2)} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke={C.line} strokeWidth={3} />
        <g opacity={prog(f, 0, 12)}><Printer x={X0 - 110} y={Y0 - 80} s={0.24} /></g>
        <path d={d} stroke={sag > 0.3 ? C.white : C.goldHi} strokeWidth={5} fill="none" style={{filter: sag > 0.3 ? undefined : GLOW}} />
        {Array.from({length: 5}, (_, i) => {
          const t = (i + 1) / 6;
          const a = cl(rise * 6 - (i + 1)) * (1 - sag);
          return <Coin key={i} x={X0 + t * (X1 - X0)} y={up(t) - 34} r={14} o={a} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 560, top: 820, width: 340, padding: '10px 0', textAlign: 'center', border: `4px solid ${C.white}`, borderRadius: 8, fontFamily: MONO, fontSize: 30, letterSpacing: 5, color: C.white, opacity: stamp, transform: `rotate(-6deg) scale(${1.4 - 0.4 * stamp})`}}>BAD INVESTMENT</div>
      <Source text="Quotes: Enrique Lores, CNBC interview, reported by The Register, 19 Jan 2024" at={6} y={1150} />
    </AbsoluteFill>
  );
};

// S7 — subscription: twelve months, a cartridge drops into each, a loop arrow circles the year
const S7: React.FC<{tSub: number}> = ({tSub}) => {
  const f = useCurrentFrame();
  const grid = prog(f, 0, 14);
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const X0 = 130, Y0 = 560, CW = 200, CH = 150;
  const fillN = interpolate(f, [6, tSub + 10], [0, 12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const loop = prog(f, tSub - 6, 24);
  return (
    <AbsoluteFill>
      <Kicker text="THE LONG-TERM GOAL" at={0} />
      <Label x={COL.left} y={400} w={COL.right - COL.left} align="left" font={SERIF} weight={400} size={50} ls={0} color={C.white} text={'“…to make printing a subscription.”'} o={prog(f, 2, 12)} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {months.map((m, i) => {
          const cx = X0 + (i % 4) * CW, cy = Y0 + Math.floor(i / 4) * CH;
          const a = cl(fillN - i);
          return <g key={m} opacity={grid}>
            <rect x={cx} y={cy} width={CW - 20} height={CH - 20} rx={8} fill="none" stroke={a > 0.5 ? C.gold : C.line} strokeWidth={3} />
            <text x={cx + 14} y={cy + 32} fontFamily={MONO} fontSize={20} letterSpacing={3} fill={C.dim}>{m}</text>
            <g opacity={a} transform={`translate(0 ${-30 * (1 - a)})`}><Cartridge x={cx + 104} y={cy + 30} s={0.32} fill={1} id={`m${i}`} /></g>
          </g>;
        })}
        <rect x={X0 - 26} y={Y0 - 22} width={4 * CW + 32} height={3 * CH + 24} rx={36} fill="none" stroke={C.goldHi} strokeWidth={4} opacity={0.85} {...draw(loop)} style={{filter: GLOW}} />
        <path d={`M${X0 + 4 * CW + 6} ${Y0 + 40} l-16 -22 l26 4`} stroke={C.goldHi} strokeWidth={4} fill="none" opacity={cl(loop * 3 - 2)} />
      </svg>
      <Label x={COL.left} y={1040} w={COL.right - COL.left} size={24} color={C.gold} text="EVERY MONTH. EVERY YEAR." o={loop} />
      <Source text="Lores quote via The Register, 19 Jan 2024 · calendar is illustrative" at={8} y={1150} />
    </AbsoluteFill>
  );
};

// S8 — payoff: the printer prints its own receipt; "1 printer" is struck, "1 customer" is written
const S8: React.FC<{tMachine: number; tCustomer: number; end: number}> = ({tMachine, tCustomer, end}) => {
  const f = useCurrentFrame();
  const paper = prog(f, 0, tMachine);
  const strike = prog(f, tMachine - 2, 10);
  const cust = prog(f, tCustomer - 8, 14);
  const out = prog(f, end - 32, 12);
  const RX = 300, RY = 700, RW = 420;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <Printer x={210} y={460} s={1.4} p={1} />
          <rect x={RX} y={RY} width={RW} height={440 * paper} fill="rgba(244,241,234,0.10)" stroke={C.white} strokeWidth={3} />
          <path d={`M${RX} ${RY + 440 * paper} ${Array.from({length: 14}, (_, i) => `L${RX + (i + 0.5) * RW / 14} ${RY + 440 * paper + (i % 2 ? 0 : 12)}`).join(' ')} L${RX + RW} ${RY + 440 * paper}`} stroke={C.white} strokeWidth={3} fill="none" opacity={paper > 0.05 ? 1 : 0} />
          <line x1={RX + 30} y1={RY + 128} x2={RX + RW - 30} y2={RY + 128} stroke={C.white} strokeWidth={5} {...draw(strike)} />
        </svg>
        <Label x={RX + 30} y={RY + 40} w={RW - 60} align="left" size={22} color={C.dim} text="RECEIPT" o={cl(paper * 4)} />
        <Label x={RX + 30} y={RY + 100} w={RW - 60} align="left" font={SANS} weight={700} size={40} ls={0} color={C.white} text="SOLD: 1 printer" o={cl(paper * 3 - 0.6)} />
        <Label x={RX + 30} y={RY + 190} w={RW - 60} align="left" font={SANS} weight={800} size={52} ls={0} color={C.goldHi} text="ACQUIRED: 1 customer" o={cust} />
        <Label x={RX + 30} y={RY + 360} w={RW - 60} align="left" size={20} color={C.gold} text="REFILLS: ONGOING" o={prog(f, tCustomer + 10, 12)} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <Cartridge x={430} y={560} s={1} fill={0.8} id="end" glow />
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

export const HpPrinterInk: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L4', 'L5', 'L6', 'L7', 'L9', 'L10'];
  const cut = [0, ...ids.map((id) => L[id].s - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tTimes={WT('L1', 'three')} tProfit={WT('L1', 'printing', 1)} />,
    <S2 tPc={r(1, WT('L2', '$44'))} tPcProfit={r(1, WT('L2', '$1.9'))} tPr={r(1, WT('L3', '$16.5'))} tPrProfit={r(1, WT('L3', '$3.1'))} />,
    <S3 tPrinters={r(2, WT('L4', 'printers'))} tBiz={r(2, WT('L4', 'business'))} />,
    <S4 t108={r(3, WT('L5', '$10.8'))} tTwo={r(3, WT('L5', 'two'))} />,
    <S5 tMachine={r(4, WT('L6', 'machine'))} tRefills={r(4, WT('L6', 'refills'))} />,
    <S6 tInv={r(5, WT('L7', 'investment'))} tL8={r(5, L.L8.s)} tBad={r(5, WT('L8', 'bad'))} />,
    <S7 tSub={r(6, WT('L9', 'subscription'))} />,
    <S8 tMachine={r(7, WT('L10', 'machine'))} tCustomer={r(7, WT('L10', 'customer'))} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [700, 760, 800, 720, 760, 700, 760, 700];
  const si = Math.max(0, cut.findIndex((c, i) => f >= c && f < cut[i + 1]));
  const speech = (fr: number) => vo.lines.reduce((m, l) => Math.max(m, interpolate(fr, [l.start * FPS - 8, l.start * FPS, l.end * FPS, l.end * FPS + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})), 0);
  const music = (fr: number) => interpolate(fr, [0, 8, durationInFrames - 40, durationInFrames], [0, 1, 1, 0.2], {extrapolateRight: 'clamp'}) * (0.11 - 0.03 * speech(fr));
  return (
    <AbsoluteFill style={{background: C.obsidian}}>
      <Backdrop glow={[505, glowY[si]]} />
      {scenes.map((sc, i) => (
        <Sequence key={i} from={cut[i]} durationInFrames={cut[i + 1] - cut[i] + 10}>
          <AbsoluteFill style={{opacity: i === 0 ? fade(f, -10, cut[1] + 10, 1, 10) : fade(f - cut[i], 0, cut[i + 1] - cut[i] + 10, 10, 10), transform: `translateY(${interpolate(f - cut[i], [0, 12], [i === 0 ? 0 : 24, 0], {extrapolateRight: 'clamp'}) - (f - cut[i]) * 0.12}px) scale(${1 + (f - cut[i]) * 0.0002})`, transformOrigin: '50% 45%'}}>{sc}</AbsoluteFill>
        </Sequence>
      ))}
      <Captions words={words} />
      <Finish />
      <Audio src={staticFile('cb/hp-printer-ink/vo.wav')} />
      <Audio src={staticFile('sfx/px_suspense-short.mp3')} volume={music} />
      {cut.slice(1, 8).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={WT('L1', 'printing', 1)} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L3', '$3.1')} file="shimmer.wav" vol={0.18} />
      <SFX at={WT('L5', '$10.8')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L8', 'bad')} file="stamp.wav" vol={0.2} />
      <SFX at={WT('L10', 'customer')} file="shimmer.wav" vol={0.18} />
    </AbsoluteFill>
  );
};
