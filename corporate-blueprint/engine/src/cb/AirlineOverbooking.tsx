// Corporate Blueprint #009 — Airlines overbook, yet the gate is an auction: Delta 49,231 volunteers / 0 bumped (Q3 2026)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import vo from './airline-overbooking.vo.json';
import {Backdrop, C, COL, Captions, Finish, Kicker, MONO, SANS, SERIF, Source, draw, fade, loadCbFonts, prog} from './kit';

const FPS = 30;
const L = Object.fromEntries(vo.lines.map((l) => [l.id, {s: Math.round(l.start * FPS), e: Math.round(l.end * FPS)}]));
export const OVERBOOK_FRAMES = Math.round(vo.total * FPS) + 15;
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
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

const Label: React.FC<{x: number; y: number; w?: number; text: string; o: number; color?: string; size?: number; align?: 'left' | 'center' | 'right'; font?: string; weight?: number; ls?: number}> = ({x, y, w = 300, text, o, color = C.gold, size = 24, align = 'center', font = MONO, weight = 500, ls = 4}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: size, letterSpacing: ls, color, opacity: o, lineHeight: 1.3, whiteSpace: 'pre-line'}}>{text}</div>
);

// ---------- drawings (original, generic; no airline liveries or logos) ----------
// Passenger: head + shoulders; optional raised arm (0..1)
const Pax: React.FC<{x: number; y: number; s?: number; o?: number; col?: string; hand?: number; cross?: number}> = ({x, y, s = 1, o = 1, col = C.white, hand = 0, cross = 0}) => (
  <g opacity={o} strokeLinecap="round">
    <circle cx={x} cy={y - 14 * s} r={11 * s} fill={col} />
    <path d={`M${x - 19 * s} ${y + 22 * s} Q${x} ${y - 6 * s} ${x + 19 * s} ${y + 22 * s}`} stroke={col} strokeWidth={5 * s} fill="none" />
    {hand > 0 && <path d={`M${x + 12 * s} ${y + 4 * s} L${x + 12 * s + 10 * s * hand} ${y + 4 * s - 40 * s * hand}`} stroke={C.goldHi} strokeWidth={5 * s} fill="none" />}
    {hand > 0.6 && <circle cx={x + 22 * s} cy={y - 38 * s} r={5 * s * hand} fill={C.goldHi} />}
    {cross > 0 && <g stroke={C.white} strokeWidth={4 * s} opacity={cross}><line x1={x - 16 * s} y1={y - 30 * s} x2={x + 16 * s} y2={y + 2 * s} /><line x1={x + 16 * s} y1={y - 30 * s} x2={x - 16 * s} y2={y + 2 * s} /></g>}
  </g>
);

// Aircraft, side view: fuselage, tail, wing, windows, door outline (door 0 = open, 1 = shut)
const Jet: React.FC<{x: number; y: number; w: number; p?: number; door?: number; lit?: number}> = ({x, y, w, p = 1, door = 1, lit = 0.5}) => {
  const h = w * 0.15;
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${x + w * 0.06} ${y} L${x + w * 0.84} ${y} Q${x + w} ${y} ${x + w} ${y + h * 0.55} Q${x + w} ${y + h} ${x + w * 0.86} ${y + h} L${x + w * 0.1} ${y + h} Q${x} ${y + h} ${x} ${y + h * 0.5} L${x - w * 0.02} ${y - h * 1.1} L${x + w * 0.08} ${y - h * 1.1} Z`} stroke={C.white} strokeWidth={4} fill="rgba(12,23,38,0.92)" {...draw(p)} />
      <path d={`M${x + w * 0.42} ${y + h * 0.75} L${x + w * 0.3} ${y + h * 1.7} L${x + w * 0.38} ${y + h * 1.7} L${x + w * 0.58} ${y + h * 0.75}`} stroke={C.line} strokeWidth={3} opacity={cl(p * 2 - 1)} />
      {Array.from({length: 16}, (_, i) => <rect key={i} x={x + w * 0.16 + i * w * 0.038} y={y + h * 0.28} width={w * 0.016} height={h * 0.2} rx={3} fill={`rgba(243,223,169,${0.15 + lit * 0.5 * ((i * 7) % 5 > 1 ? 1 : 0.3)})`} opacity={cl(p * 2 - 1)} />)}
      <rect x={x + w * 0.78} y={y + h * 0.12} width={w * 0.05} height={h * 0.78} rx={4} stroke={C.gold} strokeWidth={3} fill={door < 1 ? `rgba(243,223,169,${0.35 * (1 - door)})` : 'none'} opacity={cl(p * 2 - 0.8)} />
    </g>
  );
};

// Gate podium with a small screen
const Podium: React.FC<{x: number; y: number; s?: number; p?: number}> = ({x, y, s = 1, p = 1}) => (
  <g fill="none" strokeLinejoin="round">
    <path d={`M${x} ${y} L${x + 150 * s} ${y} L${x + 135 * s} ${y + 130 * s} L${x + 15 * s} ${y + 130 * s} Z`} stroke={C.white} strokeWidth={4} fill="rgba(12,23,38,0.95)" {...draw(p)} />
    <rect x={x + 30 * s} y={y - 50 * s} width={90 * s} height={50 * s} rx={5} stroke={C.gold} strokeWidth={3} fill="rgba(212,175,106,0.12)" opacity={cl(p * 2 - 1)} />
  </g>
);

// Seat, top-down (filled = sold)
const SeatTop: React.FC<{x: number; y: number; s: number; fill: number; ghost?: number}> = ({x, y, s, fill, ghost = 0}) => (
  <g>
    <rect x={x} y={y} width={s} height={s * 0.9} rx={s * 0.18} fill={`rgba(212,175,106,${0.75 * fill * (1 - ghost)})`} stroke={ghost > 0 ? C.white : C.gold} strokeWidth={2.5} strokeDasharray={ghost > 0.5 ? '5 5' : undefined} />
    <rect x={x} y={y} width={s * 0.22} height={s * 0.9} rx={s * 0.1} fill="none" stroke={ghost > 0 ? C.white : C.gold} strokeWidth={2} opacity={0.7} />
  </g>
);

// Seat, side view
const SeatSide: React.FC<{x: number; y: number; s?: number; p?: number}> = ({x, y, s = 1, p = 1}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={`M${x + 20 * s} ${y} Q${x} ${y} ${x + 6 * s} ${y + 40 * s} L${x + 26 * s} ${y + 190 * s} L${x + 150 * s} ${y + 190 * s} Q${x + 170 * s} ${y + 190 * s} ${x + 170 * s} ${y + 210 * s} L${x + 170 * s} ${y + 230 * s} L${x + 30 * s} ${y + 230 * s}`} stroke={C.white} strokeWidth={5} {...draw(p)} />
    <path d={`M${x + 60 * s} ${y + 230 * s} L${x + 50 * s} ${y + 300 * s} M${x + 140 * s} ${y + 230 * s} L${x + 150 * s} ${y + 300 * s} M${x + 30 * s} ${y + 300 * s} L${x + 175 * s} ${y + 300 * s}`} stroke={C.line} strokeWidth={4} opacity={cl(p * 2 - 1)} />
    <path d={`M${x + 70 * s} ${y + 150 * s} L${x + 150 * s} ${y + 150 * s}`} stroke={C.line} strokeWidth={4} opacity={cl(p * 2 - 1)} />
  </g>
);

// Bidding paddle
const Paddle: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number}> = ({x, y, s = 1, rot = 0, o = 1}) => (
  <g transform={`rotate(${rot} ${x} ${y + 120 * s})`} opacity={o}>
    <line x1={x} y1={y + 40 * s} x2={x} y2={y + 130 * s} stroke={C.gold} strokeWidth={8 * s} strokeLinecap="round" />
    <circle cx={x} cy={y} r={46 * s} fill="rgba(212,175,106,0.25)" stroke={C.goldHi} strokeWidth={5 * s} />
    <text x={x} y={y + 13 * s} textAnchor="middle" fontFamily={MONO} fontSize={34 * s} fill={C.goldHi}>BID</text>
  </g>
);

// Donut ring share
const Ring: React.FC<{cx: number; cy: number; r: number; share: number; col: string; o?: number}> = ({cx, cy, r, share, col, o = 1}) => {
  const a = Math.max(0.0001, share) * 2 * Math.PI;
  const x2 = cx + r * Math.sin(a), y2 = cy - r * Math.cos(a);
  return (
    <g opacity={o} fill="none">
      <circle cx={cx} cy={cy} r={r} stroke={C.line} strokeWidth={30} />
      <path d={`M${cx} ${cy - r} A${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${x2} ${y2}`} stroke={col} strokeWidth={30} strokeLinecap="butt" />
    </g>
  );
};

// ---------- scenes ----------
// S1 · hook: gate + jet; 49,231 volunteers vs 0 bumped already on screen at frame 0
const S1: React.FC<{tVol: number; tNo: number}> = ({tVol, tNo}) => {
  const f = useCurrentFrame();
  const pz = prog(f, tNo - 4, 12);
  const pulse = 0.5 + 0.5 * Math.sin(f / 7);
  return (
    <AbsoluteFill>
      <Kicker text="OVERSOLD FLIGHTS · Q3 2026" at={-20} />
      <Label x={70} y={392} w={420} align="left" size={22} color={C.white} text="DELTA · JUL–SEP 2026" o={1} />
      <div style={{position: 'absolute', left: 70, top: 425, fontFamily: SERIF, fontSize: 150, lineHeight: 1, color: C.goldHi, filter: GLOW}}>{fmt(49231)}</div>
      <Label x={70} y={585} w={420} align="left" size={24} color={C.gold} text={'VOLUNTEERS\nGAVE UP THEIR SEAT'} o={1} />
      <div style={{position: 'absolute', left: 640, top: 425, width: 300, textAlign: 'right', fontFamily: SERIF, fontSize: 150, lineHeight: 1, color: C.white}}>0</div>
      <Label x={560} y={585} w={380} align="right" size={24} color={C.white} text={'BUMPED AGAINST\nTHEIR WILL'} o={1} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={882} cy={500} r={70 + 10 * pz} fill="none" stroke={C.goldHi} strokeWidth={4} opacity={0.15 + 0.75 * pz} />
        <g style={{filter: GLOW}} transform={`translate(${-30 + 0.25 * f} ${2 * Math.sin(f / 12)})`}><Jet x={230} y={770} w={640} door={0} lit={0.5 + 0.3 * pulse} /></g>
        {/* boarding passes flowing from the queue to the podium */}
        {[0, 1, 2].map((i) => { const q = ((f + i * 20) % 60) / 60; return <rect key={`bp${i}`} x={250 - 90 * q} y={955 - 20 * Math.sin(q * Math.PI)} width={40} height={20} rx={4} fill="none" stroke={C.goldHi} strokeWidth={2} opacity={Math.sin(q * Math.PI) * 0.8} />; })}
        {/* jet bridge to the open door */}
        <path d="M745 800 L745 905 L640 905" stroke={C.line} strokeWidth={4} fill="none" strokeDasharray="8 8" />
        <Podium x={90} y={930} s={0.8} />
        {/* queue: hands go up one after another */}
        {Array.from({length: 9}, (_, i) => {
          const h = prog(f, 6 + i * ((tNo - 20) / 9), 10);
          return <Pax key={i} x={270 + i * 72} y={1010} s={0.95} col={h > 0.5 ? C.goldHi : C.white} hand={h} />;
        })}
      </svg>
      <Label x={70} y={1068} w={870} size={20} color={DIM} text="FIGURES: DELTA, JULY–SEPTEMBER 2026 · DRAWING ILLUSTRATIVE" o={1} />
      <Source text="US DOT oversales data, Q3 2026 (Air Travel Consumer Report, 19 Nov 2026) · View from the Wing, 21 Nov 2026" at={-20} y={1150} />
    </AbsoluteFill>
  );
};

// S2 · seat map from above: every seat sold, plus extra tickets; some ticket holders never show
const S2: React.FC<{tOver: number; tNever: number; tShow: number}> = ({tOver, tNever, tShow}) => {
  const f = useCurrentFrame();
  const cols = 11, rows = 6, s = 48, gx = 60, gy = 60, x0 = 140, y0 = 520;
  const sold = prog(f, 0, 30);
  const extra = prog(f, tOver - 4, 14);
  const ghosts = [5, 16, 29, 41, 52, 63];
  return (
    <AbsoluteFill>
      <Kicker text="WHY OVERBOOK" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* cabin outline from above */}
        <path d={`M${x0 - 60} ${y0 - 40} L${x0 + cols * gx + 10} ${y0 - 40} Q${x0 + cols * gx + 90} ${y0 - 40} ${x0 + cols * gx + 110} ${y0 + 3 * gy + 10} Q${x0 + cols * gx + 90} ${y0 + rows * gy + 50} ${x0 + cols * gx + 10} ${y0 + rows * gy + 60} L${x0 - 60} ${y0 + rows * gy + 60}`} fill="rgba(12,23,38,0.85)" stroke={C.white} strokeWidth={4} {...draw(prog(f, 0, 20))} />
        {Array.from({length: cols * rows}, (_, i) => {
          const c = i % cols, r = Math.floor(i / cols);
          const yy = y0 + r * gy + (r >= 3 ? 30 : 0) - 10;
          const gi = ghosts.indexOf(i);
          const g = gi >= 0 ? prog(f, tNever - 6 + gi * 4, 10) : 0;
          return <SeatTop key={i} x={x0 + c * gx} y={yy} s={s} fill={cl(sold * 1.4 - (c / cols) * 0.4)} ghost={g} />;
        })}
        {/* extra tickets stacking beyond capacity */}
        {[0, 1, 2, 3].map((i) => (
          <g key={i} opacity={cl(extra * 4 - i)} transform={`translate(${170 + i * 26} ${960 + i * 8}) rotate(${-6 + i * 4})`}>
            <rect width={190} height={80} rx={10} fill="rgba(19,35,58,0.97)" stroke={C.goldHi} strokeWidth={3} />
            <line x1={140} y1={8} x2={140} y2={72} stroke={C.gold} strokeWidth={2} strokeDasharray="4 5" />
            <rect x={18} y={20} width={90} height={10} rx={4} fill={C.gold} opacity={0.7} />
            <rect x={18} y={44} width={60} height={10} rx={4} fill={C.line} />
          </g>
        ))}
      </svg>
      <Label x={70} y={392} w={600} align="left" size={22} color={C.white} text="EVERY SEAT SOLD" o={prog(f, 4, 10)} />
      <Label x={480} y={975} w={460} align="left" font={SANS} weight={800} size={44} ls={0} color={C.goldHi} text="+ EXTRA TICKETS" o={extra} />
      <Label x={560} y={392} w={380} align="right" size={22} color={C.white} text="- - NO-SHOW" o={prog(f, tNever, 10)} />
      <Label x={70} y={1085} w={870} size={20} color={DIM} text="ILLUSTRATIVE CABIN · NOT A REAL FLIGHT" o={prog(f, tShow, 10)} />
      <Source text="US DOT, 'Bumping & Oversales': airlines overbook to compensate for no-shows · GAO-20-191" at={6} y={1150} />
    </AbsoluteFill>
  );
};

// S3 · the door closes; the empty seat's tag drops to $0
const S3: React.FC<{tDoor: number; tCloses: number; tEmpty: number; tNothing: number}> = ({tDoor, tCloses, tEmpty, tNothing}) => {
  const f = useCurrentFrame();
  const shut = prog(f, tCloses - 4, 14);
  const pz = prog(f, tNothing - 2, 10);
  const swing = Math.sin(f / 9) * 8 * (1 - 0.6 * pz);
  return (
    <AbsoluteFill>
      <Kicker text="AFTER THE DOOR CLOSES" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* door frame + sliding door */}
        <rect x={110} y={470} width={300} height={560} rx={70} fill="rgba(243,223,169,0.10)" stroke={C.white} strokeWidth={5} {...draw(prog(f, 0, 14))} />
        <g transform={`translate(${-260 * (1 - shut)} 0)`} opacity={0.35 + 0.65 * shut}>
          <rect x={122} y={482} width={276} height={536} rx={62} fill="rgba(19,35,58,0.98)" stroke={C.gold} strokeWidth={4} />
          <circle cx={260} cy={640} r={46} fill="rgba(243,223,169,0.18)" stroke={C.gold} strokeWidth={3} />
          <rect x={340} y={760} width={34} height={90} rx={8} fill="none" stroke={C.gold} strokeWidth={3} />
        </g>
        {shut > 0.95 && <path d="M100 1050 L420 1050" stroke={C.goldHi} strokeWidth={4} opacity={1 - prog(f, tCloses + 14, 20)} />}
        {/* empty seat */}
        <g style={{filter: GLOW}}><SeatSide x={590} y={640} s={1.25} p={prog(f, 2, 16)} /></g>
        {/* price tag on a string */}
        <g transform={`rotate(${swing} 760 560)`}>
          <line x1={760} y1={560} x2={760} y2={640} stroke={C.gold} strokeWidth={3} />
          <path d="M700 640 L820 640 L820 730 L700 730 Z" fill="rgba(19,35,58,0.97)" stroke={C.goldHi} strokeWidth={4} />
          <text x={760} y={700} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={46} fill={pz > 0.5 ? C.goldHi : C.white}>{pz > 0.5 ? '$0' : 'SEAT'}</text>
        </g>
      </svg>
      <Label x={540} y={1060} w={400} align="right" size={22} color={C.white} text="EMPTY AT DEPARTURE" o={prog(f, tEmpty, 10)} />
      <Label x={70} y={1060} w={400} align="left" size={22} color={C.gold} text={shut > 0.5 ? 'DOOR CLOSED' : 'DOOR OPEN'} o={prog(f, tDoor - 6, 10)} />
    </AbsoluteFill>
  );
};

// S4 · the gate becomes an auction: offer board steps up until a hand goes up
const S4: React.FC<{tEveryone: number; tGate: number; tAuction: number; tOffer: number; tRises: number; tYes: number}> = ({tEveryone, tGate, tAuction, tOffer, tRises, tYes}) => {
  const f = useCurrentFrame();
  const crowd = prog(f, tEveryone - 6, 16);
  const steps = [200, 400, 600, 800];
  const k = Math.min(3, Math.max(0, Math.floor((f - tAuction) / ((tYes - tAuction) / 4))));
  const yes = prog(f, tYes - 2, 10);
  const pa = prog(f, tAuction - 4, 10);
  return (
    <AbsoluteFill>
      <Kicker text="THE GATE AUCTION" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* offer board */}
        <rect x={250} y={420} width={580} height={250} rx={18} fill="rgba(12,23,38,0.95)" stroke={C.white} strokeWidth={4} {...draw(prog(f, 0, 14))} />
        <rect x={270} y={440} width={540} height={210} rx={10} fill="none" stroke={C.line} strokeWidth={2} />
        {/* stepped offer bars along the bottom of the board */}
        {steps.map((_, i) => <rect key={i} x={330 + i * 110} y={640 - (i + 1) * 7} width={90} height={(i + 1) * 7} rx={2} fill={i <= k && f >= tAuction ? C.gold : C.line} opacity={0.8} />)}
        <Podium x={110} y={760} s={0.9} />
        {/* the crowd at the gate */}
        {Array.from({length: 12}, (_, i) => {
          const row = Math.floor(i / 6), c = i % 6;
          const isVol = i === 4;
          const h = isVol ? yes : 0;
          return <Pax key={i} x={340 + c * 95 + row * 40} y={860 + row * 95} s={1} o={cl(crowd * 2.2 - i * 0.12)} col={isVol && yes > 0.5 ? C.goldHi : C.white} hand={h} />;
        })}
        <Paddle x={180} y={590} s={0.9} rot={-12 + 10 * Math.sin(f / 6) * pa} o={pa} />
      </svg>
      <Label x={290} y={455} w={500} size={24} color={C.gold} text="GATE OFFER TO VOLUNTEER" o={prog(f, tGate - 6, 10)} />
      <Label x={290} y={500} w={500} font={SANS} weight={800} size={96} ls={0} color={C.goldHi} text={f >= tAuction ? `$${steps[k]}` : '$ —'} o={1} />
      {yes > 0 && <Label x={560} y={760} w={380} align="right" font={SANS} weight={800} size={40} ls={0} color={C.goldHi} text="✓ VOLUNTEER" o={yes} />}
      <Label x={70} y={1085} w={870} size={20} color={DIM} text="OFFER AMOUNTS ILLUSTRATIVE · OFTEN PAID AS TRAVEL CREDIT" o={prog(f, tRises - 6, 10)} />
    </AbsoluteFill>
  );
};

// S5 · Frontier: 841 volunteers vs 2,514 bumped, one dot = 10 passengers
const S5: React.FC<{t841: number; t2500: number; tBumped: number}> = ({t841, t2500, tBumped}) => {
  const f = useCurrentFrame();
  const a = prog(f, t841 - 8, 18), b = prog(f, t2500 - 6, 30);
  const nA = 84, nB = 251, d = 24;
  return (
    <AbsoluteFill>
      <Kicker text="FRONTIER · SAME QUARTER" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: nA}, (_, i) => <circle key={`pa${i}`} cx={84 + (i % 14) * d} cy={600 + Math.floor(i / 14) * d} r={8} fill="none" stroke={C.line} strokeWidth={2} />)}
        {Array.from({length: nB}, (_, i) => <circle key={`pb${i}`} cx={532 + (i % 17) * d} cy={600 + Math.floor(i / 17) * d} r={8} fill="none" stroke={C.line} strokeWidth={2} opacity={prog(f, 0, 20)} />)}
        {Array.from({length: nA}, (_, i) => <circle key={`a${i}`} cx={84 + (i % 14) * d} cy={600 + Math.floor(i / 14) * d} r={8} fill={C.goldHi} opacity={cl(a * nA - i) } />)}
        {Array.from({length: nB}, (_, i) => {
          const o = cl(b * nB - i);
          const cx = 532 + (i % 17) * d, cy = 600 + Math.floor(i / 17) * d;
          return <g key={`b${i}`} opacity={o}><circle cx={cx} cy={cy} r={8} fill="none" stroke={C.white} strokeWidth={2.5} />{f > tBumped && <line x1={cx - 6} y1={cy - 6} x2={cx + 6} y2={cy + 6} stroke={C.white} strokeWidth={2} />}</g>;
        })}
        <line x1={505} y1={470} x2={505} y2={1000} stroke={C.line} strokeWidth={2} strokeDasharray="6 10" />
      </svg>
      <Label x={70} y={395} w={420} align="left" size={22} color={C.gold} text="VOLUNTEERS" o={1} />
      <div style={{position: 'absolute', left: 70, top: 430, fontFamily: SERIF, fontSize: 120, lineHeight: 1, color: C.goldHi, opacity: 0.25 + 0.75 * a}}>841</div>
      <Label x={520} y={395} w={420} align="right" size={22} color={C.white} text="BUMPED INVOLUNTARILY" o={1} />
      <div style={{position: 'absolute', left: 520, top: 430, width: 420, textAlign: 'right', fontFamily: SERIF, fontSize: 120, lineHeight: 1, color: C.white, opacity: 0.25 + 0.75 * b}}>{fmt(2514)}</div>
      <Label x={70} y={1030} w={870} font={SANS} weight={700} size={34} ls={0} color={C.white} text="≈ 3 BUMPED FOR EVERY VOLUNTEER" o={prog(f, tBumped, 12)} />
      <Label x={70} y={1090} w={870} size={20} color={DIM} text="1 DOT = 10 PASSENGERS · JUL–SEP 2026" o={1} />
      <Source text="US DOT Q3 2026 oversales data via View from the Wing, 21 Nov 2026 (Frontier: 841 volunteers, 2,514 involuntary)" at={6} y={1150} />
    </AbsoluteFill>
  );
};

// S6 · share of passengers vs share of bumps
const S6: React.FC<{t4: number; t69: number}> = ({t4, t69}) => {
  const f = useCurrentFrame();
  const a = prog(f, t4 - 4, 16), b = prog(f, t69 - 4, 24);
  return (
    <AbsoluteFill>
      <Kicker text="FRONTIER'S SHARE · Q3 2026" at={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Ring cx={280} cy={720} r={160} share={0.04 * a} col={C.white} />
        <g style={{filter: GLOW}}><Ring cx={730} cy={720} r={160} share={0.69 * b} col={C.goldHi} /></g>
      </svg>
      <div style={{position: 'absolute', left: 120, width: 320, top: 670, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 90, lineHeight: 1, color: C.white}}>{Math.round(4 * a)}%</div>
      <div style={{position: 'absolute', left: 570, width: 320, top: 670, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 90, lineHeight: 1, color: C.goldHi, opacity: 0.3 + 0.7 * prog(f, t69 - 6, 8)}}>{f >= t69 - 6 ? `${Math.round(69 * b)}%` : '—'}</div>
      <Label x={100} y={920} w={360} size={24} color={C.white} text={'OF PASSENGERS\n(ABOUT)'} o={1} />
      <Label x={550} y={920} w={360} size={24} color={C.gold} text={'OF ALL INVOLUNTARY\nBUMPS'} o={1} />
      <Label x={70} y={1085} w={870} size={20} color={DIM} text="CARRIERS IN DOT'S Q3 2026 OVERSALES TABLE" o={1} />
      <Source text="View from the Wing, 21 Nov 2026, from US DOT Q3 2026 oversales data" at={6} y={1150} />
    </AbsoluteFill>
  );
};

// S7 · American: 60% of 2025 bumps → memo: don't close the door until volunteers say yes
const S7: React.FC<{t60: number; tNow: number; tClose: number; tYes: number}> = ({t60, tNow, tClose, tYes}) => {
  const f = useCurrentFrame();
  const bar = prog(f, 0, 16), seg = prog(f, t60 - 4, 16);
  const memo = prog(f, tNow - 6, 14);
  const hold = prog(f, tClose - 4, 12);
  const yes = prog(f, tYes - 2, 10);
  return (
    <AbsoluteFill>
      <Kicker text="AMERICAN AIRLINES" at={0} />
      <Label x={70} y={396} w={870} align="left" size={20} ls={3} color={C.white} text={`ALL INVOLUNTARY BUMPS · US AIRLINES · 2025 · ${fmt(24596)}`} o={bar} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <rect x={70} y={440} width={870 * bar} height={70} rx={8} fill="rgba(244,241,234,0.10)" stroke={C.white} strokeWidth={3} />
        <rect x={70} y={440} width={870 * 0.6 * seg} height={70} rx={8} fill={C.gold} opacity={0.9} />
        {/* memo sheet */}
        <g opacity={memo} transform={`translate(0 ${30 * (1 - memo)})`}>
          <rect x={70} y={600} width={560} height={470} rx={12} fill="rgba(244,241,234,0.06)" stroke={C.white} strokeWidth={3} />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={110} y={890 + i * 26} width={i % 2 ? 380 : 470} height={8} rx={4} fill={C.line} />)}
        </g>
        {/* aircraft door held open with a gold stop */}
        <g opacity={memo}>
          <rect x={690} y={600} width={230} height={430} rx={56} fill="rgba(243,223,169,0.14)" stroke={C.white} strokeWidth={4} />
          <g transform={`translate(${910 * (0.7 * hold)} 0) scale(${1 - 0.7 * hold} 1)`}>
            <rect x={700} y={610} width={210} height={410} rx={50} fill="rgba(19,35,58,0.98)" stroke={C.gold} strokeWidth={3} />
          </g>
          <path d={`M690 ${1030} l40 -40 l40 40 z`} fill={C.goldHi} opacity={hold} />
          {Array.from({length: 3}, (_, i) => <Pax key={i} x={760 + i * 55} y={980} s={0.75} col={C.goldHi} hand={yes} o={yes} />)}
        </g>
      </svg>
      <Label x={70} y={525} w={560} align="left" font={SANS} weight={800} size={40} ls={0} color={C.goldHi} text={`AMERICAN: 60% · ${fmt(14758)}`} o={seg} />
      <div style={{position: 'absolute', left: 100, top: 625, width: 500, opacity: memo}}>
        <div style={{fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: C.gold}}>INTERNAL MEMO (AS REPORTED) · IN FORCE SINCE 30 SEP 2026</div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, color: C.white, marginTop: 14, lineHeight: 1.2}}>MANDATE: ZERO INVOLUNTARY DENIED BOARDINGS</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 34, color: C.goldHi, marginTop: 14, lineHeight: 1.15, opacity: 0.4 + 0.6 * hold}}>“Do not close the aircraft door until all volunteers have been secured…”</div>
      </div>
      <Source text="DOT full-year 2025 data via View from the Wing, 4 Oct 2026 (memo text) · One Mile at a Time, 5 Oct 2026" at={6} y={1150} />
    </AbsoluteFill>
  );
};

// S8 · payoff: "bad luck" struck → an airline that stopped bidding; wordmark
const S8: React.FC<{tBad: number; tStopped: number; tBidding: number; end: number}> = ({tBad, tStopped, tBidding, end}) => {
  const f = useCurrentFrame();
  const strike = prog(f, tBad + 14, 12);
  const stop = prog(f, tStopped - 4, 14);
  const out = prog(f, end - 34, 14);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
        <Kicker text="THE REAL MECHANISM" at={0} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <Paddle x={505} y={620 + 160 * stop} s={1.6} rot={-25 * stop} o={1 - 0.5 * stop} />
          {/* offer line rising, then flat-lining */}
          <path d={`M120 1000 L300 960 L420 900 L505 880 L${505 + 330 * stop} 880`} stroke={C.gold} strokeWidth={5} fill="none" {...draw(prog(f, 0, 24))} />
          {stop > 0.4 && <text x={850} y={860} textAnchor="end" fontFamily={MONO} fontSize={22} fill={C.white} opacity={stop}>OFFER STOPS RISING</text>}
        </svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 410, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 52, color: C.white, opacity: prog(f, tBad - 8, 10) * (1 - 0.5 * strike)}}>BUMPED = BAD LUCK?</div>
        <div style={{position: 'absolute', left: 230, top: 442, width: 550 * strike, height: 5, background: C.gold}} />
        <Label x={COL.left} y={500} w={COL.right - COL.left} font={SANS} weight={800} size={42} ls={0} color={C.goldHi} text="AN AIRLINE THAT STOPPED BIDDING" o={prog(f, tBidding - 10, 10)} />
        <Label x={COL.left} y={1060} w={COL.right - COL.left} size={18} color={DIM} text="INTERPRETATION OF DOT OVERSALES DATA" o={prog(f, tBad, 10)} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 0, height: 1920, opacity: out}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <g style={{filter: GLOW}}><Jet x={250} y={700} w={510} lit={0.8} /></g>
        </svg>
        <div style={{position: 'absolute', left: COL.left, width: COL.right - COL.left, top: 900, textAlign: 'center', fontFamily: MONO, fontSize: 26, letterSpacing: 10, color: C.gold}}>CORPORATE BLUEPRINT</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; file: string; vol: number}> = ({at, file, vol}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);

export const AirlineOverbooking: React.FC = () => {
  loadCbFonts();
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const ids = ['L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  const cut = [0, ...ids.map((id) => L[id].s - 6), durationInFrames];
  const r = (i: number, abs: number) => abs - cut[i];
  const scenes = [
    <S1 tVol={WT('L1', 'volunteers')} tNo={WT('L1', 'no')} />,
    <S2 tOver={r(1, WT('L2', 'overbook'))} tNever={r(1, WT('L2', 'never'))} tShow={r(1, WT('L2', 'show'))} />,
    <S3 tDoor={r(2, WT('L3', 'door'))} tCloses={r(2, WT('L3', 'closes'))} tEmpty={r(2, WT('L3', 'empty'))} tNothing={r(2, WT('L3', 'nothing'))} />,
    <S4 tEveryone={r(3, WT('L4', 'everyone'))} tGate={r(3, WT('L4', 'gate'))} tAuction={r(3, WT('L4', 'auction'))} tOffer={r(3, WT('L4', 'offer'))} tRises={r(3, WT('L4', 'rises'))} tYes={r(3, WT('L4', 'yes'))} />,
    <S5 t841={r(4, WT('L5', '841'))} t2500={r(4, WT('L5', '2,500'))} tBumped={r(4, WT('L5', 'bumped'))} />,
    <S6 t4={r(5, WT('L6', '4%'))} t69={r(5, WT('L6', '69%'))} />,
    <S7 t60={r(6, WT('L7', '60%'))} tNow={r(6, WT('L7', 'bumping'))} tClose={r(6, WT('L7', 'close'))} tYes={r(6, WT('L7', 'yes'))} />,
    <S8 tBad={r(7, WT('L8', 'bad'))} tStopped={r(7, WT('L8', 'stopped'))} tBidding={r(7, WT('L8', 'bidding'))} end={durationInFrames - cut[7]} />,
  ];
  const glowY = [700, 760, 760, 700, 760, 720, 760, 760];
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
      <Audio src={staticFile('cb/airline-overbooking/vo.wav')} />
      <Audio src={staticFile('sfx/px_ambient-electronic-background-explainer.mp3')} volume={music} />
      {cut.slice(1, 8).map((c, i) => <SFX key={i} at={c - 4} file="whoosh.wav" vol={0.12} />)}
      <SFX at={WT('L1', 'no')} file="stamp.wav" vol={0.14} />
      <SFX at={WT('L3', 'closes')} file="stamp.wav" vol={0.14} />
      <SFX at={WT('L4', 'yes')} file="shimmer.wav" vol={0.16} />
      <SFX at={WT('L6', '69%')} file="cb_tick.wav" vol={0.16} />
      <SFX at={WT('L8', 'stopped')} file="stamp.wav" vol={0.12} />
    </AbsoluteFill>
  );
};
